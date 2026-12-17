# Tekst lezen uit foto's (Foto vertalen)

Leesmotor voor de camera-optie van SpeechPartner™. Wordt alleen op verzoek gedownload naar de cache `sp-ocr-v2` op de telefoon en werkt daarna offline. De foto verlaat de telefoon niet.

- `paddle/paddle.min.js`: ppu-paddle-ocr (MIT) en ONNX Runtime Web (MIT), gebundeld met esbuild
- `paddle/ort-wasm-simd-threaded.*`: ONNX Runtime Web (MIT)
- `paddle/det.onnx`: PP-OCRv5 mobile tekstdetectie (PaddleOCR, Apache-2.0)
- `paddle/latin_rec.onnx`, `paddle/latin_dict.txt`: PP-OCRv5 mobile herkenning voor het Latijnse schrift (PaddleOCR, Apache-2.0); één model voor Spaans, Duits, Frans, Engels en Nederlands
