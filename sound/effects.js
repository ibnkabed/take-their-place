// Small sounds made by Snap's own synthesis tool (Apache-2.0): node effects.js <build-sfx/tools folder>
const path = require("path"), audio = require(path.resolve(process.argv[2]));
const out = path.join(__dirname, "..", "take-their-place", "Assets", "Sounds"), p = audio.sfx_presets;
const save = (name, buf, gain) => {
  audio.mix_bus.masterChain(buf, { normalize: "peak" });
  for (const c of buf.left ? [buf.left, buf.right] : [buf]) for (let i = 0; i < c.length; i++) c[i] *= gain;
  audio.WavBuilder.write(buf, path.join(out, name + ".wav"));
};
save("Bite", p.impact({ material: "glass", size: 0.3, seed: 7 }), 0.35);
save("Enter", p.whoosh({ duration: 0.8, size: 0.6, direction: "up", seed: 7 }), 0.35);
save("Leave", p.whoosh({ duration: 0.8, size: 0.6, direction: "down", seed: 9 }), 0.35);
