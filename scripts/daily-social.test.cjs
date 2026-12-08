const { test } = require("node:test");
const assert = require("node:assert/strict");
const { parseFeed, freshCandidates, nextDate, captionFor, validateCopy } = require("./daily-social-content.cjs");
const { photoFromPage, creditsFor, selectPhotos, destinationFor } = require("./social-photos.cjs");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { selectMedia } = require("./social-media.cjs");
const { recordedMusic } = require("./social-recorded-music.cjs");
const { hostOriginalVideo } = require("./social-hosting.cjs");
const { REQUEST_LIMIT, requestBytes, fitDailyMedia } = require("./social-request-budget.cjs");

test("Make request budget includes the complete scenario and compresses only when necessary", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "katpana-budget-"));
  try {
    const file = path.join(directory, "reel.mp4");
    const gate = { name: "Only fresh content for today in Pakistan", conditions: [[]] };
    const blueprint = { name: "Scenario with existing metadata", metadata: { description: "x".repeat(100000) }, flow: [
      { id: 1, module: "util:SetVariables", mapper: { variables: [] } },
      { id: 3, module: "facebook-pages:CreatePostWithPhotos", mapper: {}, filter: gate },
      { id: 5, module: "facebook-pages:uploadAReel", mapper: { uploadMethod: "data", data: "old" }, filter: gate },
      { id: 8, module: "instagram-business:CreateAReelPost", mapper: { video_url: "{{1.instagram_video_url}}" } },
    ] };
    const variables = [{ name: "photo_base64", value: "a".repeat(180000) }, { name: "caption", value: 'quotes " and \\ characters' }];
    const options = { blueprint, version: 12, variables, videoFile: file, seconds: 12, ffmpeg: "ffmpeg", title: "Test", description: "Credits" };
    fs.writeFileSync(file, Buffer.alloc(1000));
    const small = fitDailyMedia({ ...options, run: () => { throw new Error("unnecessary transcode"); } });
    assert.equal(small.compressed, false);
    assert.equal(small.requestBytes, requestBytes(small.blueprint, 12));

    fs.writeFileSync(file, Buffer.alloc(700000));
    let calls = 0;
    const fitted = fitDailyMedia({ ...options, run: (_command, args) => {
      calls++;
      fs.writeFileSync(args.at(-1), Buffer.alloc(calls === 1 ? 600000 : 350000));
      return { status: 0 };
    } });
    assert.equal(calls, 2);
    assert.equal(fitted.compressed, true);
    assert.equal(fitted.videoBytes, 350000);
    assert.ok(fitted.requestBytes <= REQUEST_LIMIT);
    assert.equal(fitted.requestBytes, requestBytes(fitted.blueprint, 12));
    assert.equal(fs.statSync(file).size, 700000);
    assert.equal(blueprint.flow[2].mapper.data, "old");
    assert.throws(() => fitDailyMedia({ ...options, variables: [{ name: "photo_base64", value: "x".repeat(REQUEST_LIMIT) }] }), /scenario and photo/);
    assert.throws(() => fitDailyMedia({ ...options, run: () => ({ status: 1 }) }), /Could not compress/);
  } finally { fs.rmSync(directory, { recursive: true, force: true }); }
});

test("Instagram hosting uploads once and verifies the public video without credentials", async () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "katpana-host-"));
  try {
    const file = path.join(directory, "reel.mp4"); fs.writeFileSync(file, "test video");
    let asset, uploads = 0, publicChecks = 0;
    const fetcher = async (url, options) => {
      const text = String(url);
      if (text.includes("/releases/tags/")) return new Response(JSON.stringify({ id: 42, assets: asset ? [asset] : [] }), { status: 200 });
      if (text.startsWith("https://uploads.github.com/")) {
        uploads++;
        const name = new URL(text).searchParams.get("name");
        assert.equal(options.headers["Content-Type"], "video/mp4");
        asset = { name, size: 10, state: "uploaded", browser_download_url: `https://github.com/johari9292/Katpana-Desert-Tour/releases/download/instagram-reels/${name}` };
        return new Response(JSON.stringify(asset), { status: 201 });
      }
      assert.equal(options.headers.Authorization, undefined); publicChecks++;
      return new Response("x", { status: 206 });
    };
    const first = await hostOriginalVideo({ file, date: "2026-11-24", token: "test", fetcher });
    const second = await hostOriginalVideo({ file, date: "2026-11-24", token: "test", fetcher });
    assert.equal(first.url, second.url); assert.equal(uploads, 1); assert.equal(publicChecks, 2);
    await assert.rejects(hostOriginalVideo({ file, date: "2026-11-24", token: "", fetcher }), /GITHUB_TOKEN/);
  } finally { fs.rmSync(directory, { recursive: true, force: true }); }
});

test("recorded music rotates and retains licence and source credit", async () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "katpana-track-"));
  try {
    const fetcher = async (url) => String(url).includes("api.php")
      ? { ok: true, json: async () => ({ query: { pages: { 1: { imageinfo: [{ url: "https://upload.wikimedia.org/test.mp3", descriptionurl: "https://commons.wikimedia.org/wiki/File:Test.mp3", size: 3, extmetadata: { LicenseShortName: { value: "CC BY 4.0" }, LicenseUrl: { value: "https://creativecommons.org/licenses/by/4.0/" } } }] } } } }) }
      : new Response(Buffer.from("abc"), { headers: { "content-type": "audio/mpeg" } });
    const track = await recordedMusic({ directory, history: [{ media: { music: "sascha-big-adventure" } }], fetcher });
    assert.equal(track.id, "sascha-tropical-house");
    assert.equal(fs.readFileSync(track.path, "utf8"), "abc");
    assert.match(track.credit, /Sascha Ende.*CC BY 4.0.*excerpt.*commons\.wikimedia/);
    await assert.rejects(recordedMusic({ directory, fetcher: async () => ({ ok: false, status: 503 }) }), /Could not obtain/);
  } finally { fs.rmSync(directory, { recursive: true, force: true }); }
});

test("supplied media rotates by history and matches footage to its destination", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "katpana-media-"));
  try {
    for (const name of ["hunza.mp4", "skardu.mp4", "one.mp3", "two.mp3"]) fs.writeFileSync(path.join(directory, name), "media");
    const manifest = path.join(directory, "manifest.json");
    const entry = (id, file, destinations) => ({ id, file, destinations, credit: id, permission: "cleared for both platforms" });
    fs.writeFileSync(manifest, JSON.stringify({ videos: [entry("h", "hunza.mp4", ["Hunza"]), entry("s", "skardu.mp4", ["Skardu"])], music: [entry("one", "one.mp3"), entry("two", "two.mp3")] }));
    const selected = selectMedia({ destination: "Hunza", history: [{ media: { music: "one" } }], manifest });
    assert.equal(selected.video.id, "h");
    assert.equal(selected.music.id, "two");
    assert.equal(selectMedia({ destination: "Katpana", manifest }).video, undefined);
    fs.writeFileSync(manifest, JSON.stringify({ music: [{ id: "bad", file: "../outside.mp3", credit: "x", permission: "x" }] }));
    assert.throws(() => selectMedia({ destination: "Hunza", manifest }), /outside/);
  } finally { fs.rmSync(directory, { recursive: true, force: true }); }
});

test("daily preparation falls back to a credited local photo during a Commons outage", async () => {
  const { selectDailyPhotos } = require("./social-photos.cjs");
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "katpana-daily-outage-"));
  try {
    const options = { topic: "Pakistan travel planning", date: "2026-11-20", directory,
      fetcher: async () => { throw new Error("Commons unavailable"); } };
    const [photo] = await selectDailyPhotos(options);
    assert.equal(photo.license, "CC0 1.0");
    assert.equal(photo.author, "Abdullah Shakoor");
    assert.ok(fs.existsSync(photo.path));
    assert.match(photo.fallbackReason, /Commons unavailable/);
    await assert.rejects(selectDailyPhotos({ ...options, history: [{ photos: [photo] }] }), /Commons unavailable/);
    await assert.rejects(selectDailyPhotos({ ...options, topic: "Hunza travel" }), /Commons unavailable/);
  } finally { fs.rmSync(directory, { recursive: true, force: true }); }
});

test("evergreen topics generate unused copy without claiming a live trend", () => {
  const { evergreenCandidates } = require("./daily-social-content.cjs");
  const { generateCopy } = require("./social-copy.cjs");
  const candidates = evergreenCandidates("2026-11-20");
  const history = [];
  for (const candidate of candidates) {
    assert.equal(candidate.kind, "evergreen-travel");
    assert.equal(candidate.publishedAt, "");
    const copy = generateCopy(candidate, history, "2026-11-20");
    history.push(copy);
    assert.ok(["Katpana", "Hunza", "Skardu", "Deosai", "Kachura", "Shigar", "Khaplu", "Astore", "K2"].includes(copy.destination));
    assert.doesNotMatch(copy.caption, /trending now|live footage/i);
  }
  assert.equal(new Set(history.map((entry) => entry.topic)).size, candidates.length);
  assert.ok(new Set(history.map((entry) => entry.destination)).size >= 8);
});

function photoPage(id, overrides = {}) {
  return { pageid: id, title: `File:Hunza valley ${id}.jpg`, imageinfo: [{ mime: "image/jpeg", width: 2000, height: 1400,
    sha1: `original-${id}`, url: `https://upload.wikimedia.org/test-${id}.jpg`, descriptionurl: `https://commons.wikimedia.org/wiki/File:Hunza_${id}.jpg`,
    extmetadata: { LicenseShortName: { value: "CC BY 4.0" }, LicenseUrl: { value: "https://creativecommons.org/licenses/by/4.0/" }, Artist: { value: "<a>Test Photographer</a>" } }, ...overrides }] };
}

test("photo selection requires destination, usable dimensions and known commercial licence", () => {
  assert.equal(destinationFor("Hunza: travel planning"), "Hunza");
  assert.throws(() => destinationFor("Unrelated travel"), /destination/);
  assert.equal(photoFromPage(photoPage(1), "Hunza").author, "Test Photographer");
  assert.ok(photoFromPage(photoPage(1, { thumburl: "https://thumb.wikimedia.org/wikipedia/commons/example.jpg" }), "Hunza"));
  assert.equal(photoFromPage(photoPage(1, { thumburl: "https://thumb.wikimedia.org.attacker.example/image.jpg" }), "Hunza"), null);
  assert.equal(photoFromPage(photoPage(1), "Skardu"), null);
  assert.equal(photoFromPage(photoPage(1, { width: 200 }), "Hunza"), null);
  assert.equal(photoFromPage(photoPage(1, { extmetadata: { LicenseShortName: { value: "All rights reserved" } } }), "Hunza"), null);
  assert.equal(photoFromPage({ ...photoPage(1), title: "File:Hunza AI-generated.jpg" }, "Hunza"), null);
  assert.match(creditsFor([photoFromPage(photoPage(1), "Hunza")]), /Test Photographer; CC BY 4.0.*creativecommons.*commons\.wikimedia/);
});

test("ambiguous K2 names never admit planet illustrations or military photographs", () => {
  const mountain = { ...photoPage(10), title: "File:K2 2006.jpg" };
  mountain.imageinfo[0].extmetadata.ImageDescription = { value: "K2 mountain in the Karakoram" };
  assert.ok(photoFromPage(mountain, "K2"));
  assert.equal(photoFromPage({ ...mountain, title: "File:Surface of K2-18 B.jpg" }, "K2"), null);
  assert.equal(photoFromPage({ ...mountain, title: "File:K2 Black Panther 20161106.jpg" }, "K2"), null);
  assert.equal(photoFromPage({ ...photoPage(11), title: "File:K2 unknown.jpg" }, "K2"), null);
  assert.equal(photoFromPage({ ...photoPage(12), title: "File:Martyrs of Karakoram Highway.jpg" }, "Karakoram"), null);
  assert.equal(photoFromPage({ ...photoPage(13), title: "File:Hunza memorial plaque.jpg" }, "Hunza"), null);
});

test("political images and nonscenic place-name matches are rejected", () => {
  assert.equal(photoFromPage({ ...photoPage(1), title: "File:2020 Gilgit-Baltistan Assembly election women.jpg" }, "Baltistan"), null);
  assert.equal(photoFromPage({ ...photoPage(1), title: "File:Hunza conference.jpg" }, "Hunza"), null);
  assert.ok(photoFromPage({ ...photoPage(1), title: "File:Baltistan mountain landscape.jpg" }, "Baltistan"));
});

test("downloads distinct photos and excludes previously used originals", async () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "katpana-photos-"));
  try {
    const fetcher = async (url) => {
      if (String(url).includes("api.php")) return { ok: true, json: async () => ({ query: { pages: Object.fromEntries([1, 2, 3, 4, 5, 6].map((id) => [id, photoPage(id)])) } }) };
      const id = Number(String(url).match(/test-(\d+)/)[1]);
      return new Response(Buffer.from([0xff, 0xd8, id, 0xff, 0xd9]), { headers: { "content-type": "image/jpeg" } });
    };
    const photos = await selectPhotos({ topic: "Hunza travel", date: "2026-11-15", directory, history: [{ photos: [{ originalSha1: "original-1" }] }], fetcher });
    assert.equal(photos.length, 4);
    assert.equal(new Set(photos.map((photo) => photo.contentHash)).size, 4);
    assert.ok(photos.every((photo) => photo.originalSha1 !== "original-1" && fs.existsSync(photo.path)));
    await assert.rejects(selectPhotos({ topic: "Hunza travel", date: "2026-11-16", directory, history: [{ photos }], fetcher }), /unused licensed/);
  } finally { fs.rmSync(directory, { recursive: true, force: true }); }
});

test("RSS titles are data, not executable markup", () => {
  const result = parseFeed('<rss><item><title><![CDATA[Skardu travel &amp; mountain views]]></title><link>https://example.com/item</link><pubDate>Fri, 13 Nov 2026 04:00:00 GMT</pubDate></item></rss>', "recent-travel-news");
  assert.equal(result[0].title, "Skardu travel & mountain views");
});

test("daily content can use one new relevant photo while strict requests still fail", async () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "katpana-photo-fallback-"));
  try {
    const fetcher = async (url) => String(url).includes("api.php")
      ? { ok: true, json: async () => ({ query: { pages: { 1: photoPage(1) } } }) }
      : new Response(Buffer.from([0xff, 0xd8, 1, 0xff, 0xd9]), { headers: { "content-type": "image/jpeg" } });
    await assert.rejects(selectPhotos({ topic: "Hunza travel", date: "2026-11-16", directory, fetcher }), /unused licensed/);
    const photos = await selectPhotos({ topic: "Hunza travel", date: "2026-11-16", directory, minCount: 1, fetcher });
    assert.equal(photos.length, 1);
    await assert.rejects(selectPhotos({ topic: "Hunza travel", date: "2026-11-17", directory, minCount: 1, history: [{ photos }], fetcher }), /unused licensed/);
  } finally { fs.rmSync(directory, { recursive: true, force: true }); }
});

test("photo search continues when the first page contains no reusable photographs", async () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "katpana-photo-pages-"));
  const searches = [];
  try {
    const fetcher = async (url) => {
      const request = new URL(url);
      if (request.pathname.includes("api.php")) {
        searches.push(request.searchParams.get("gsroffset"));
        return { ok: true, json: async () => request.searchParams.has("gsroffset")
          ? { query: { pages: Object.fromEntries([2, 3, 4, 5].map((id) => [id, photoPage(id)])) } }
          : { continue: { gsroffset: 50, continue: "gsroffset||" }, query: { pages: { 1: photoPage(1, { width: 200 }) } } } };
      }
      const id = Number(request.pathname.match(/test-(\d+)/)[1]);
      return new Response(Buffer.from([0xff, 0xd8, id, 0xff, 0xd9]), { headers: { "content-type": "image/jpeg" } });
    };
    const photos = await selectPhotos({ topic: "Hunza travel", date: "2026-11-16", directory, fetcher });
    assert.equal(photos.length, 4);
    assert.deepEqual(searches, [null, "50"]);
  } finally { fs.rmSync(directory, { recursive: true, force: true }); }
});

test("only fresh, unused, travel-related topics qualify", () => {
  const base = { url: "https://example.com/a", publishedAt: "2026-11-13T04:00:00Z", kind: "recent-travel-news" };
  const items = [
    { ...base, title: "Hunza valley travel" },
    { ...base, url: "https://example.com/b", title: "Pakistan cricket travel" },
    { ...base, url: "https://example.com/c", title: "Skardu travel", publishedAt: "2026-09-01" },
  ];
  assert.equal(freshCandidates(items, [], new Date("2026-11-13T12:00:00Z")).length, 1);
  assert.equal(freshCandidates(items, [{ sourceUrl: base.url }], new Date("2026-11-13T12:00:00Z")).length, 0);
});

test("preparation targets the next Pakistan 9 AM slot", () => {
  assert.equal(nextDate(new Date("2026-11-13T02:37:00Z")), "2026-11-13");
  assert.equal(nextDate(new Date("2026-11-13T04:00:00Z")), "2026-11-14");
});

test("public captions allow attribution and reject repeated copy and invented conditions", () => {
  const valid = { topic: "Hunza travel ideas", caption: "Which Hunza view is on your wish list? Message Katpana Desert to plan your journey. #Hunza" };
  assert.deepEqual(validateCopy(valid), valid);
  assert.ok(validateCopy({ ...valid, caption: valid.caption + " Photo: Someone; CC BY 4.0" }));
  assert.throws(() => validateCopy(valid, [valid]), /repeats/);
  assert.throws(() => validateCopy({ ...valid, caption: "The road is open and guaranteed safe for today's mountain adventure!" }), /unsupported/);
});

test("clean captions keep only the travel hook, invitation and hashtags", () => {
  for (let seed = 0; seed < 8; seed++) {
    const caption = captionFor("Askole winter trip ideas", seed);
    assert.ok(caption.includes("Askole"));
    assert.doesNotMatch(caption, /photo:|music:|source:|visuals:|pexels|creativecommons/i);
    validateCopy({ topic: "Askole winter trip ideas", caption });
  }
});

test("Make REST updates only the daily media in the live blueprint and uses a version guard", async () => {
  const { createMakeClient, dailyModules, updateDailyMedia } = require("./make-rest.cjs");
  const gate = { name: "Only fresh content for today in Pakistan", conditions: [[{ a: "{{1.content_date}}" }]] };
  const blueprint = { name: "Katpana", flow: [
    { id: 1, module: "util:SetVariables", mapper: { variables: [{ name: "content_date", value: "2026-11-28" }], scope: "roundtrip" } },
    { id: 2, module: "builtin:BasicRouter", routes: [
      { flow: [{ id: 3, module: "facebook-pages:CreatePostWithPhotos", mapper: { message: "{{1.caption}}" }, filter: gate }] },
      { flow: [{ id: 4, module: "facebook-pages:uploadAReel", disabled: true }] },
      { flow: [
        { id: 5, module: "facebook-pages:uploadAReel", parameters: { __IMTCONN__: 123 }, mapper: { uploadMethod: "data", data: "old" }, filter: gate },
        { id: 8, module: "instagram-business:CreateAReelPost", mapper: { video_url: "{{1.instagram_video_url}}" } },
      ] },
    ] },
  ], metadata: { version: 1 } };
  const calls = [];
  const make = createMakeClient({ token: "mock-secret", endpoint: "https://eu1.make.com/mcp/v2",
    fetcher: async (url, options) => {
      calls.push([url, options]);
      return Response.json(options.method === "GET" ? { response: { blueprint, version: 9 } } : { scenario: { id: 8551535 }, scenarioVersion: { version: 10, draft: false } });
    },
  });
  const snapshot = await make.read();
  const variables = [{ name: "content_date", value: "2026-12-06" }];
  const updated = updateDailyMedia(snapshot.blueprint, { variables, data: "new", title: "Today", description: "Credited video" });
  await make.save({ blueprint: updated, version: snapshot.version });
  assert.equal(calls[0][0], "https://eu1.make.com/api/v2/scenarios/8551535/blueprint?draft=false");
  assert.equal(calls[0][1].headers.Authorization, "Token mock-secret");
  assert.equal(calls[1][1].method, "PATCH");
  const body = JSON.parse(calls[1][1].body);
  assert.equal(body.baseVersion, 9);
  assert.equal(body.scheduling, undefined);
  const result = JSON.parse(body.blueprint);
  assert.deepEqual(dailyModules(result).config.mapper, { variables, scope: "roundtrip" });
  assert.equal(dailyModules(result).reel.mapper.data, "new");
  assert.equal(dailyModules(blueprint).reel.mapper.data, "old");
  assert.deepEqual(result.flow[1].routes.slice(0, 2), blueprint.flow[1].routes.slice(0, 2));
  assert.deepEqual(dailyModules(result).reel.parameters, dailyModules(blueprint).reel.parameters);
  assert.deepEqual(dailyModules(result).instagram, dailyModules(blueprint).instagram);
  assert.throws(() => createMakeClient({ token: "mock-secret", endpoint: "https://eu1.make.com.evil.example" }), /regional/);
  const stale = createMakeClient({ token: "mock-secret", fetcher: async () => new Response("mock-secret", { status: 409 }) });
  await assert.rejects(stale.save({ blueprint: updated, version: 9 }), /changed during preparation/);
  const unauthorized = createMakeClient({ token: "mock-secret", fetcher: async () => new Response("mock-secret", { status: 401 }) });
  await assert.rejects(unauthorized.read(), (error) => /scenarios:read/.test(error.message) && !error.message.includes("mock-secret"));
});
