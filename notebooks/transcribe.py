import json, os, pathlib, subprocess, sys, urllib.request

AUDIO_URL = __AUDIO_URL__
LANGUAGE = __LANGUAGE__
work = pathlib.Path("/kaggle/working")
audio = work / "input_audio"
print("Downloading audio…")
urllib.request.urlretrieve(AUDIO_URL, audio)
print("Building whisper.cpp…")
subprocess.run(["bash", "-lc", "git clone --depth 1 https://github.com/ggerganov/whisper.cpp.git /kaggle/working/whisper.cpp && cd /kaggle/working/whisper.cpp && cmake -B build -DGGML_CUDA=1 && cmake --build build --config Release -j"], check=True)
model = work / "ggml-large-v3.bin"
if not model.exists():
    print("Downloading large-v3 model…")
    urllib.request.urlretrieve("https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-large-v3.bin", model)
# Convert supported media to mono 16 kHz WAV.
wav = work / "input.wav"
subprocess.run(["ffmpeg", "-y", "-i", str(audio), "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", str(wav)], check=True)
binary = work / "whisper.cpp" / "build" / "bin" / "whisper-cli"
cmd = [str(binary), "-m", str(model), "-f", str(wav), "-l", LANGUAGE, "-otxt", "-of", str(work / "transcript"), "-ng"]
# Prefer GPU acceleration; remove -ng to allow GPU layers. Use all available GPU layers.
cmd = [x for x in cmd if x != "-ng"]
subprocess.run(cmd, check=True)
transcript_path = work / "transcript.txt"
if not transcript_path.exists():
    raise RuntimeError("whisper.cpp did not create transcript.txt")
(work / "metadata.json").write_text(json.dumps({"language": LANGUAGE, "model": "large-v3"}, ensure_ascii=False), encoding="utf-8")
print(transcript_path.read_text(encoding="utf-8"))
