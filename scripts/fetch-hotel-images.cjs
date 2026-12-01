// Download only these manually verified, openly licensed property photographs.
const fs = require("node:fs/promises");
const files = [
  { name: "eagles-nest-hunza.jpg", url: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b5/Eagles_Nest_Hotel%2C_Hunza_Gilgit-Baltistan.jpg/1280px-Eagles_Nest_Hotel%2C_Hunza_Gilgit-Baltistan.jpg" },
  { name: "shangrila-skardu.jpg", url: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Shangrilaa.jpg/1280px-Shangrilaa.jpg" },
];
async function main() {
  await fs.mkdir("public/images/hotels", { recursive: true });
  for (const item of files) {
    const response = await fetch(item.url, { headers: { "User-Agent": "KatpanaDesertTour/1.0 (hotel directory; contact via katpanadesert.com)" }, signal: AbortSignal.timeout(60000) });
    if (!response.ok || !response.headers.get("content-type")?.startsWith("image/")) throw new Error(`${item.name}: HTTP ${response.status}`);
    await fs.writeFile(`public/images/hotels/${item.name}`, Buffer.from(await response.arrayBuffer()));
    console.log(`${item.name}: downloaded`);
  }
}
main().catch((error) => { console.error(error.message); process.exitCode = 1; });
