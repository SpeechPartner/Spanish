// Spraakherkenning in een aparte werker, zodat de app zelf niet vastloopt tijdens laden en verwerken.
let pipe = null, lib6 = null;
const files = {};
// Kansen per teken voor een hele zin, zonder de rest van wat de decoder kan teruggeven
async function kansen(eo, inp) {
  const ses = pipe.model.sessions.decoder_model_merged, invoer = { input_ids: new lib6.Tensor("int64", BigInt64Array.from(inp.map(BigInt)), [1, inp.length]), encoder_hidden_states: eo };
  if (ses.inputNames.includes("use_cache_branch")) invoer.use_cache_branch = new lib6.Tensor("bool", [false], [1]);
  pipe.model.addPastKeyValues(invoer, null);
  const f = {}; for (const n of ses.inputNames) f[n] = invoer[n].ort_tensor || invoer[n];
  return ses.run(f, ["logits"]);
}
self.onmessage = async (ev) => {
  const d = ev.data || {};
  try {
    if (d.type === "load") {
      // De software (transformers.js en onnxruntime) staat in de app zelf (js/vendor/whisper), niet op een CDN.
      // Alleen het spraakmodel (gegevens, geen code) komt eenmalig van Hugging Face.
      const base = new URL("./vendor/whisper/", self.location.href).href;
      const lib = await import(base + "transformers.min.js");
      lib6 = lib;
      lib.env.allowLocalModels = false;
      // De uitvoering zonder de onderdelen voor videokaarten (die de app niet gebruikt): zelfde uitkomst, minder geheugen.
      lib.env.backends.onnx.wasm.wasmPaths = { mjs: base + "ort-wasm-simd-threaded.mjs", wasm: base + "ort-wasm-simd-threaded.wasm" };
      pipe = await lib.pipeline("automatic-speech-recognition", d.model, {
        dtype: "q8",
        device: "wasm",
        progress_callback: (p) => {
          if (!p || p.status !== "progress" || !p.total) return;
          files[p.file] = [p.loaded || 0, p.total];
          let l = 0, t = 0;
          for (const k in files) { l += files[k][0]; t += files[k][1]; }
          self.postMessage({ type: "progress", loaded: l, total: t });
        }
      });
      self.postMessage({ type: "ready" });
    } else if (d.type === "run") {
      const opts = { language: d.language || "spanish", task: "transcribe" };
      if (d.audio.length > 30 * 16000) opts.chunk_length_s = 30;
      const out = await pipe(d.audio, opts);
      self.postMessage({ type: "result", id: d.id, text: out && out.text ? String(out.text) : "" });
    } else if (d.type === "kies") {
      // Welke van deze zinnen past het best bij het geluid? Zelfde model, geen extra download. Uitkomst per zin:
      // s = som van de logkansen, g = gemiddelde per teken, w = zwakste woord (gemiddelde per teken)
      const inv = await pipe.processor(d.audio), enc = await pipe.model.sessions.model.run({ input_features: inv.input_features.ort_tensor });
      const eo = new lib6.Tensor(enc.last_hidden_state), tk = pipe.tokenizer, id = (t) => tk.model.convert_tokens_to_ids([t])[0];
      const kop = ["<|startoftranscript|>", "<|" + d.code + "|>", "<|transcribe|>", "<|notimestamps|>"].map(id), eind = id("<|endoftext|>"), uit = [];
      for (const zin of d.zinnen) {
        const ids = [], bij = [];
        zin.split(/\s+/).forEach((w, k) => tk.encode(" " + w, { add_special_tokens: false }).forEach((n) => { ids.push(n); bij.push(k); }));
        ids.push(eind);
        const inp = kop.concat(ids.slice(0, -1)), r = await kansen(eo, inp);
        const V = r.logits.dims[2], L = r.logits.data, per = {}; let s = 0;
        ids.forEach((n, i) => {
          const o = (kop.length - 1 + i) * V; let m = -Infinity, q = 0;
          for (let j = 0; j < V; j++) if (L[o + j] > m) m = L[o + j];
          for (let j = 0; j < V; j++) q += Math.exp(L[o + j] - m);
          const p = L[o + n] - m - Math.log(q); s += p;
          if (i < bij.length) (per[bij[i]] = per[bij[i]] || []).push(p);
        });
        uit.push({ s: s, g: s / ids.length, w: Math.min(...Object.values(per).map((x) => x.reduce((a, b) => a + b, 0) / x.length)) });
      }
      self.postMessage({ type: "keus", id: d.id, uit: uit });
    }
  } catch (e) {
    self.postMessage({ type: "error", id: d.id, phase: d.type, message: String((e && (e.message || e.name)) || e) });
  }
};
