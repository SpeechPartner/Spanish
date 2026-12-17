import * as ort from "ort-wasm-shim";
import { PaddleOcrService } from "ppu-paddle-ocr/web";
globalThis.SPPaddle = { ort, PaddleOcrService };
