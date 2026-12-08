import asyncio
import hashlib
import json
import sys
from pathlib import Path
from typing import Any

import edge_tts

TICKS_PER_MS = 10_000


def scene_cache_key(voice: str, rate: str, pitch: str | None, text: str) -> str:
    payload = f"{voice}|{rate}|{pitch or ''}|{text}"
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()[:16]


async def synthesize_scene(
    scene_id: str,
    text: str,
    voice: str,
    rate: str,
    pitch: str | None,
    output_path: Path,
) -> list[dict[str, Any]]:
    last_err: Exception | None = None
    max_attempts = 5
    for attempt in range(max_attempts):
        kwargs: dict[str, str] = {
            "voice": voice,
            "rate": rate,
            "boundary": "WordBoundary" if attempt < 3 else "SentenceBoundary",
        }
        if pitch:
            kwargs["pitch"] = pitch

        try:
            communicate = edge_tts.Communicate(text, **kwargs)
            audio_chunks: list[bytes] = []
            words: list[dict[str, Any]] = []

            async for chunk in communicate.stream():
                chunk_type = chunk.get("type")
                if chunk_type == "audio":
                    data = chunk.get("data")
                    if isinstance(data, (bytes, bytearray)):
                        audio_chunks.append(bytes(data))
                elif chunk_type == "WordBoundary":
                    offset_ticks = chunk.get("offset")
                    duration_ticks = chunk.get("duration")
                    word_text = str(chunk.get("text", "")).strip()
                    if (
                        isinstance(offset_ticks, (int, float))
                        and isinstance(duration_ticks, (int, float))
                        and word_text
                    ):
                        start_ms = round(offset_ticks / TICKS_PER_MS)
                        duration_ms = round(duration_ticks / TICKS_PER_MS)
                        words.append(
                            {
                                "word": word_text,
                                "startMs": start_ms,
                                "endMs": start_ms + max(duration_ms, 60),
                            }
                        )

            if not audio_chunks:
                raise RuntimeError(f'Edge TTS returned empty audio for: "{text[:40]}..."')

            output_path.parent.mkdir(parents=True, exist_ok=True)
            output_path.write_bytes(b"".join(audio_chunks))
            print(
                f"[edge-tts] {scene_id}: ok ({len(words)} word timings, attempt {attempt + 1})",
                file=sys.stderr,
                flush=True,
            )
            return words
        except Exception as err:
            last_err = err
            wait_sec = 2.0 * (attempt + 1)
            print(
                f"[edge-tts] {scene_id}: attempt {attempt + 1}/{max_attempts} failed ({type(err).__name__}), retrying in {wait_sec:.1f}s...",
                file=sys.stderr,
                flush=True,
            )
            await asyncio.sleep(wait_sec)

    assert last_err is not None
    raise last_err


async def main() -> None:
    if len(sys.argv) < 3:
        print("Usage: edge_tts_worker.py <storyboard_path> <public_dir>", file=sys.stderr)
        sys.exit(1)

    storyboard_path = Path(sys.argv[1])
    public_dir = Path(sys.argv[2])
    only_scene_id = sys.argv[3] if len(sys.argv) >= 4 and sys.argv[3] else None

    storyboard = json.loads(storyboard_path.read_text(encoding="utf-8"))
    slug = str(storyboard["slug"])
    voice = str(storyboard.get("voice") or "vi-VN-NamMinhNeural")
    rate = str(storyboard.get("rate") or "+14%")
    pitch_val = storyboard.get("pitch")
    pitch = str(pitch_val) if pitch_val else None

    cache_path = public_dir / f"projects/{slug}/audio/.tts-cache.json"
    cache: dict[str, dict[str, Any]] = {}
    if cache_path.exists():
        try:
            cache = json.loads(cache_path.read_text(encoding="utf-8"))
        except Exception:
            cache = {}

    results: list[dict[str, Any]] = []
    for scene in storyboard["scenes"]:
        scene_id = str(scene["id"])
        if only_scene_id and scene_id != only_scene_id:
            continue
        narration = str(scene["narration"])
        rel_audio_path = f"projects/{slug}/audio/{scene_id}.mp3"
        abs_audio_path = public_dir / rel_audio_path
        key = scene_cache_key(voice, rate, pitch, narration)

        cached = cache.get(scene_id)
        if (
            cached
            and cached.get("key") == key
            and abs_audio_path.exists()
            and abs_audio_path.stat().st_size > 1000
        ):
            words = list(cached.get("words") or [])
            print(
                f"[edge-tts] {scene_id}: cached ({len(words)} word timings)",
                file=sys.stderr,
                flush=True,
            )
        else:
            words = await synthesize_scene(
                scene_id, narration, voice, rate, pitch, abs_audio_path
            )
            cache[scene_id] = {"key": key, "words": words}
            cache_path.parent.mkdir(parents=True, exist_ok=True)
            cache_path.write_text(
                json.dumps(cache, ensure_ascii=False, indent=2), encoding="utf-8"
            )
            await asyncio.sleep(1.2)
        results.append(
            {
                "id": scene_id,
                "audioPath": rel_audio_path,
                "words": words,
            }
        )

    print(json.dumps(results, ensure_ascii=False))


if __name__ == "__main__":
    asyncio.run(main())
