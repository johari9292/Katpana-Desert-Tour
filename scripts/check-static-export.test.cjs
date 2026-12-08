const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const check = path.join(__dirname, "check-static-export.cjs");
const origin = "https://www.katpanadesert.com";

test("sitemap validation rejects nonexistent, noindex and redirected entries", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "seo-export-"));
  try {
    const out = path.join(dir, "out");
    fs.mkdirSync(path.join(out, "old"), { recursive: true });
    const html = (url, noindex = false) => `<html><head><title>Test</title><meta name="description" content="Test"><link rel="canonical" href="${origin}${url}">${noindex ? '<meta name="robots" content="noindex,follow">' : ""}</head><body><h1>Test</h1></body></html>`;
    fs.writeFileSync(path.join(out, "index.html"), html("/"));
    fs.writeFileSync(path.join(out, "old", "index.html"), html("/old/"));
    const sitemap = (extra = "") => fs.writeFileSync(path.join(out, "sitemap.xml"), `<urlset><url><loc>${origin}/</loc></url><url><loc>${origin}/old/</loc></url>${extra}</urlset>`);
    const config = (redirects) => fs.writeFileSync(path.join(dir, "vercel.json"), JSON.stringify({ redirects }));
    const run = () => spawnSync(process.execPath, [check], { cwd: dir, encoding: "utf8" });
    config([]); sitemap();
    assert.equal(run().status, 0);
    sitemap(`<url><loc>${origin}/missing/</loc></url>`);
    assert.match(run().stderr, /does not have exactly one indexable canonical page/);
    sitemap();
    fs.writeFileSync(path.join(out, "old", "index.html"), html("/old/", true));
    assert.match(run().stderr, /noindex canonical is listed/);
    fs.writeFileSync(path.join(out, "old", "index.html"), html("/old/"));
    config([{ source: "/:slug(old)/", destination: "/", permanent: true }]);
    assert.match(run().stderr, /matches a configured redirect/);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
