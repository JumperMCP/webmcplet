// Splits a voice-over line at beat marks: " / " is a short pause, " // " a long
// one, and " /1.5/ " a pause of exactly that many seconds.
export function phrases(vo) {
  const out = [];
  const re = /\s*(\/\d+(?:\.\d+)?\/|\/\/|\/)\s*/g;
  let last = 0, m;
  while ((m = re.exec(vo))) {
    out.push({ text: vo.slice(last, m.index).trim(), pause: m[1] === "//" ? "long" : m[1] === "/" ? "short" : Number(m[1].slice(1, -1)) });
    last = re.lastIndex;
  }
  out.push({ text: vo.slice(last).trim(), pause: null });
  return out.filter((p) => p.text);
}

/** The line as written, without beat marks: for captions. */
export const written = (vo) => phrases(vo).map((p) => p.text).join(" ");

/** The text the voice speaks: pronunciation map applied, longest words first. */
export function spoken(text, pronounce = {}) {
  return Object.keys(pronounce).sort((a, b) => b.length - a.length)
    .reduce((t, word) => t.replace(new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "g"), pronounce[word]), text);
}
