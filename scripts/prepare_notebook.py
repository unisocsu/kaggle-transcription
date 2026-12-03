import json, os, pathlib, re

source = os.environ["AUDIO_SOURCE"].strip()
language = os.environ["LANGUAGE"]
run_id = os.environ["RUN_ID"]
repo = os.environ["GITHUB_REPOSITORY"]
owner, name = repo.split("/", 1)

if source.startswith("uploads/"):
    audio_url = f"https://raw.githubusercontent.com/{owner}/{name}/main/{source}"
else:
    if not source.startswith("https://"):
        raise SystemExit("Audio URL must use HTTPS")
    audio_url = source

slug = f"transcribe-{run_id}"
pathlib.Path("kaggle_kernel").mkdir(exist_ok=True)
code = pathlib.Path("kaggle_kernel/transcribe.py")
code.write_text(pathlib.Path("notebooks/transcribe.py").read_text(encoding="utf-8"), encoding="utf-8")
metadata = {
    "id": f"{owner}/{slug}",
    "title": f"Transcription {run_id}",
    "code_file": "transcribe.py",
    "language": "python",
    "kernel_type": "notebook",
    "is_private": True,
    "enable_gpu": True,
    "enable_internet": True,
    "dataset_sources": [],
    "competition_sources": [],
    "kernel_sources": []
}
pathlib.Path("kaggle_kernel/kernel-metadata.json").write_text(json.dumps(metadata, ensure_ascii=False, indent=2), encoding="utf-8")
os.environ["AUDIO_URL"] = audio_url
os.environ["TRANSCRIPTION_LANGUAGE"] = language
# Inject per-run parameters into the notebook script without exposing credentials.
text = code.read_text(encoding="utf-8")
text = text.replace("__AUDIO_URL__", json.dumps(audio_url)).replace("__LANGUAGE__", json.dumps(language))
code.write_text(text, encoding="utf-8")
