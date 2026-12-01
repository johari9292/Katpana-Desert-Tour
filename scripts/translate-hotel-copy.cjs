// Generates the hotel interface translations; property names and source data are not sent.
const fs = require("node:fs");
const { readLocaleExportConfig } = require("./locale-export-config.cjs");
const filename = "data/hotel-copy.json";
const copy = JSON.parse(fs.readFileSync(filename, "utf8"));
const entries = Object.entries(copy.en);
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function translate(text, locale) {
  const url = new URL("https://translate.googleapis.com/translate_a/single");
  url.search = new URLSearchParams({ client: "gtx", sl: "en", tl: locale === "zh" ? "zh-CN" : locale, dt: "t", q: text }).toString();
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(45000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      const output = data[0].map((part) => part[0] || "").join("").trim();
      if (!output) throw new Error("Empty translation");
      return output;
    } catch (error) { if (attempt === 3) throw error; await wait(1000 * (attempt + 1)); }
  }
}
async function language(code) {
  const missing = entries.filter(([key]) => !copy[code]?.[key]);
  if (!missing.length) return;
  const input = missing.map(([, text], i) => `[${String(i).padStart(4, "0")}]\n${text}`).join("\n\n");
  const output = await translate(input, code);
  const parsed = new Map([...output.matchAll(/\[\s*(\d{4})\s*\]\s*([\s\S]*?)(?=\[\s*\d{4}\s*\]|$)/g)].map((m) => [Number(m[1]), m[2].trim()]));
  const values = {};
  for (let i = 0; i < missing.length; i++) values[missing[i][0]] = parsed.get(i) || await translate(missing[i][1], code);
  copy[code] = { ...copy[code], ...values };
  fs.writeFileSync(filename, JSON.stringify(copy, null, 2) + "\n");
  console.log(`${code}: ${missing.length} interface strings`);
}
const queue = readLocaleExportConfig().locales.map(({ code }) => code).filter((code) => code !== "en");
Promise.all(Array.from({ length: 3 }, async () => { while (queue.length) await language(queue.shift()); })).catch((error) => { console.error(error.message); process.exitCode = 1; });
