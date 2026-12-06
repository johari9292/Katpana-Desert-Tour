const fs = require("node:fs");

function localSetting(name) {
  if (process.env[name]) return process.env[name];
  for (const file of [".env.local", ".env"]) {
    if (!fs.existsSync(file)) continue;
    const entry = fs.readFileSync(file, "utf8").split(/\r?\n/).find((line) => line.startsWith(name + "="));
    if (entry) return entry.slice(name.length + 1).trim().replace(/^(['"])(.*)\1$/, "$2");
  }
}

function createMakeClient({ token = localSetting("MAKE_API_TOKEN") || localSetting("MAKE_MCP_API_KEY"),
  endpoint = localSetting("MAKE_MCP_URL") || "https://eu1.make.com/mcp/v2", fetcher = fetch } = {}) {
  const url = new URL(endpoint);
  if (url.protocol !== "https:" || !/^(eu\d+|us\d+)\.make\.com$/.test(url.hostname) ||
      url.port || url.username || url.password) throw new Error("Use a standard HTTPS Make regional endpoint.");
  if (!token) throw new Error("Missing Make API token (MAKE_API_TOKEN or MAKE_MCP_API_KEY).");
  const base = url.origin + "/api/v2/scenarios/8551535";
  async function request(suffix = "", body) {
    const response = await fetcher(base + suffix, {
      method: body ? "PATCH" : "GET",
      redirect: "error",
      headers: { Authorization: "Token " + token, Accept: "application/json", ...(body ? {"Content-Type":"application/json"} : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}),
      signal: AbortSignal.timeout(60000),
    });
    if (response.status === 401 || response.status === 403)
      throw new Error("Make REST rejected the API token (HTTP " + response.status + "). Check the GitHub secret and Make scenarios:read and scenarios:write scopes.");
    if (response.status === 409)
      throw new Error("Make scenario changed during preparation. Retry with the current blueprint.");
    if (!response.ok) throw new Error("Make REST request failed (HTTP " + response.status + ").");
    return response.json();
  }
  return {
    async read() {
      const { response } = await request("/blueprint?draft=false");
      if (!response || !Number.isInteger(response.version) || !Array.isArray(response.blueprint?.flow))
        throw new Error("Make did not return a versioned live blueprint.");
      return { blueprint: response.blueprint, version: response.version };
    },
    async save({ blueprint, version }) {
      const { scenario, scenarioVersion } = await request("", { blueprint: JSON.stringify(blueprint), baseVersion: version });
      if (scenario?.id !== 8551535 || scenarioVersion?.draft)
        throw new Error("Make did not confirm a live save; inspect the scenario before retrying.");
    },
  };
}

function dailyModules(blueprint) {
  const found = new Map();
  function walk(flow) {
    for (const node of flow || []) {
      if (!node || !Number.isInteger(node.id) || found.has(node.id)) throw new Error("Unexpected Make module layout.");
      if (node.filter?.name === "Single live Reel test") throw new Error("A live publishing test is in progress.");
      found.set(node.id, node);
      for (const route of node.routes || []) walk(route.flow);
      walk(node.onerror);
    }
  }
  walk(blueprint.flow);
  const module = (id, expected) => {
    const node = found.get(id);
    if (node?.module !== expected || !node.mapper) throw new Error("Make scenario module " + id + " no longer matches the daily workflow.");
    return node;
  };
  const config = module(1, "util:SetVariables");
  const photo = module(3, "facebook-pages:CreatePostWithPhotos");
  const reel = module(5, "facebook-pages:uploadAReel");
  const instagram = module(8, "instagram-business:CreateAReelPost");
  if (photo.filter?.name !== "Only fresh content for today in Pakistan" ||
      reel.filter?.name !== "Only fresh content for today in Pakistan" ||
      instagram.mapper.video_url !== "{{1.instagram_video_url}}" || !Array.isArray(config.mapper.variables))
    throw new Error("The existing Make publishing safeguards or media mappings changed; no update was made.");
  if ((reel.mapper.uploadMethod !== "data") || !Array.isArray(reel.filter?.conditions))
    throw new Error("Make Reel upload no longer uses the expected binary mapping.");
  return { config, reel, instagram };
}

function updateDailyMedia(blueprint, { variables, data, title, description }) {
  const updated = structuredClone(blueprint);
  const { config, reel } = dailyModules(updated);
  config.mapper.variables = variables;
  Object.assign(reel.mapper, { data, title, description });
  return updated;
}

module.exports = { createMakeClient, dailyModules, updateDailyMedia };
