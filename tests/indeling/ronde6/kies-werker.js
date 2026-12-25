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
        const inp = kop.concat(ids.slice(0, -1)), r = await pipe.model({ encoder_outputs: eo, decoder_input_ids: new lib6.Tensor("int64", BigInt64Array.from(inp.map(BigInt)), [1, inp.length]) });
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
