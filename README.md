# מערכת תמלול – Whisper על Kaggle GPU

תמלול הקלטות אודיו בעברית או באנגלית באמצעות `whisper.cpp` עם מודל `large-v3`, שרץ על GPU חינמי של Kaggle, בהפעלה מתוך GitHub Actions, עם אתר עזר בעברית.

## איך זה עובד

```
אתר (docs/, GitHub Pages)  →  workflow_dispatch  →  GitHub Actions  →  Kaggle GPU (whisper.cpp + large-v3)
                                                                        ↓
                                                              תמלול (טקסט/קובץ)
```

1. בדף האתר (`docs/index.html`) בוחרים קובץ שמע להעלאה או מדביקים קישור ישיר (HTTPS) לקובץ אודיו, ובוחרים שפה (`he` / `en`).
2. ה-workflow **Transcribe audio with Kaggle** (`.github/workflows/transcribe.yml`) מקבל את מקור האודיו (`uploads/...` או URL).
3. `scripts/prepare_notebook.py` בונה קרנל Kaggle פרטי עם `notebooks/transcribe.py` (GPU + אינטרנט פעילים) ודוחף אותו באמצעות Kaggle CLI.
4. הקרנל מריץ `notebooks/transcribe.py`:
   - מוריד את קובץ האודיו
   - בונה את `whisper.cpp` עם CUDA
   - מוריד את המודל `ggml-large-v3.bin` (מ-Hugging Face)
   - ממיר את הקובץ ל-WAV מונו 16kHz באמצעות `ffmpeg`
   - מריץ `whisper-cli` ומפיק את התמלול
5. ה-workflow ממתין לסיום, מוריד את הפלט ומפרסם אותו חזרה.

## דרישות

- סוד בריפו: `KAGGLE_API_TOKEN` (טוקן Kaggle API; ראו גם את שאר ה-workflow לגבי שם המשתמש)
- חשבון Kaggle מאומת טלפונית כדי לקבל GPU

## הרצה ידנית

`Actions → Transcribe audio with Kaggle → Run workflow`, כאשר `audio_source` הוא נתיב בריפו (`uploads/...`) או כתובת `https://` ישירה, ו-`language` הוא `he` או `en`.

## מבנה

| נתיב | תפקיד |
|---|---|
| `docs/` | אתר עזר בעברית (HTML/CSS/JS) |
| `.github/workflows/transcribe.yml` | תזמור התמלול מקצה לקצה |
| `notebooks/transcribe.py` | הקוד שרץ בקרנל Kaggle |
| `scripts/prepare_notebook.py` | בניית קרנל Kaggle והעלאתו |
