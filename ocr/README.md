# Tekst lezen uit foto's (Foto vertalen)

Leesmotor voor de camera-optie van SpeechPartner™. Wordt alleen op verzoek gedownload naar de cache `sp-ocr-v1` op de telefoon en werkt daarna offline.

- `tesseract.min.js`, `worker.min.js`: Tesseract.js 7.0.0 (Apache-2.0)
- `core/`: tesseract.js-core, LSTM-varianten met en zonder SIMD (Apache-2.0)
- `lang/`: getrainde taalmodellen `4.0.0_best_int` uit @tesseract.js-data (spa, deu, fra, eng, nld)
