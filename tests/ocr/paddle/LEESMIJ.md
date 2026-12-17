# PaddleOCR voor Foto vertalen

- Bundel maken: `npm i ppu-paddle-ocr onnxruntime-web esbuild` en dan
  `npx esbuild entry.js --bundle --minify --format=iife --platform=browser --alias:onnxruntime-web=./shim.mjs --alias:ort-wasm-shim=./shim.mjs --outfile=dist/paddle.min.js`
- Modellen (PP-OCRv5 mobile det + latin rec + woordenlijst) komen van de Hugging Face-spiegel van ppu-paddle-ocr-models en staan in `ocr/paddle/`.
- Meting in Node: `node meet-paddle.mjs v5-latin-mobile kader` (met `npm i onnxruntime-node sharp`).
- Meting in de browser en de app: `python3 tests/test-camera.py`.
