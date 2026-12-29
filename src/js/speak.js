// Reads Japanese aloud with the voice built into the visitor's device, if it has one.
const synth = window.speechSynthesis; let voice = null;
const pick = () => { voice = synth?.getVoices().find(v => /^ja/i.test(v.lang)) || null; document.documentElement.classList.toggle("voice", !!voice); };
pick(); synth?.addEventListener?.("voiceschanged", pick);
export const say = text => { if (!voice) return; synth.cancel(); const u = new SpeechSynthesisUtterance(text); u.voice = voice; u.lang = "ja-JP"; u.rate = 0.9; synth.speak(u); };
export const sayButton = (text, label = "Listen") => {
  const b = document.createElement("button"); b.type = "button"; b.className = "more listen"; b.textContent = label; b.onclick = () => say(text); return b;
};
export const el = (tag, text, cls, lang) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; if (lang) e.lang = lang; return e; };
