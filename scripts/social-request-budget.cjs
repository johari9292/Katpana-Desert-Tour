const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { updateDailyMedia } = require("./make-rest.cjs");

// This is the worker's conservative limit, including the JSON-encoded blueprint.
const REQUEST_LIMIT = 950000;

function requestBytes(blueprint, version) {
  return Buffer.byteLength(JSON.stringify({ blueprint: JSON.stringify(blueprint), baseVersion: version }));
}

function fitDailyMedia({ blueprint, version, variables, title, description, videoFile, seconds, ffmpeg, run = spawnSync }) {
  const makeBlueprint = (video) => updateDailyMedia(blueprint, {
    variables, title, description, data: `{{toBinary("${video.toString("base64")}"; "base64")}}`,
  });
  const emptyBytes = requestBytes(makeBlueprint(Buffer.alloc(0)), version);
  // Base64 is ASCII and adds exactly four characters per three video bytes.
  const videoBudget = Math.floor((REQUEST_LIMIT - emptyBytes) / 4) * 3;
  if (videoBudget <= 0) throw new Error(`Make scenario and photo already require ${emptyBytes} bytes of the ${REQUEST_LIMIT}-byte request budget. Reduce the scenario size before retrying.`);

  let video = fs.readFileSync(videoFile);
  if (video.length <= videoBudget) return { blueprint: makeBlueprint(video), requestBytes: requestBytes(makeBlueprint(video), version), videoBytes: video.length, compressed: false };
  if (!Number.isFinite(seconds) || seconds <= 0) throw new Error("Cannot compress the Reel without its duration.");
  const output = path.join(path.dirname(videoFile), "reel-facebook.mp4");
  // Reserve space for the AAC track and container, and retry if encoder output
  // still exceeds the exact limit. Never truncate the MP4 to fit.
  for (const factor of [0.94, 0.80, 0.65]) {
    const videoBitrate = Math.floor((videoBudget * 8 / seconds * factor - 48000) / 1000) * 1000;
    if (videoBitrate < 80000) break;
    const result = run(ffmpeg, ["-y", "-hide_banner", "-loglevel", "error", "-i", videoFile,
      "-map", "0:v:0", "-map", "0:a:0", "-c:v", "libx264", "-preset", "fast", "-b:v", String(videoBitrate),
      "-maxrate", String(videoBitrate), "-bufsize", String(videoBitrate * 2), "-c:a", "aac", "-b:a", "48k",
      "-use_editlist", "0", "-movflags", "+faststart", output], { stdio: "inherit" });
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error("Could not compress the Facebook Reel for Make.");
    video = fs.readFileSync(output);
    if (video.length <= videoBudget) {
      const updated = makeBlueprint(video);
      return { blueprint: updated, requestBytes: requestBytes(updated, version), videoBytes: video.length, compressed: true };
    }
  }
  throw new Error(`Make request has room for ${videoBudget} video bytes, which is too little for this Reel after compression. Reduce the scenario or photo size and retry.`);
}

module.exports = { REQUEST_LIMIT, requestBytes, fitDailyMedia };
