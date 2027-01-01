import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const read = (name) => JSON.parse(readFileSync(name, "utf8"));
const { agents, prompts, updates } = read("catalog.json");
const refs = read("referrals.json");
function url(x) {
  let u = new URL(x);
  assert(u.protocol === "https:" && !u.username && !u.password);
}
const ids = new Set();
for (let [k, [name, site, desc, color, symbol, repo]] of Object.entries(
  agents,
)) {
  assert(
    /^[a-z0-9-]+$/.test(k) &&
      name &&
      desc &&
      symbol &&
      /^#[\da-f]{6}$/i.test(color),
  );
  url(site);
  if (repo) assert(/^[\w.-]+\/[\w.-]+$/.test(repo));
  assert(prompts.some((p) => p[1] === k));
}
for (let [id, k, category, title, desc, prompt, source] of prompts) {
  assert(!ids.has(id) && /^[a-z0-9-]+$/.test(id));
  ids.add(id);
  assert(
    agents[k] &&
      category &&
      title &&
      desc &&
      prompt.length > 70 &&
      prompt.includes("["),
  );
  if (source) url(source);
}
for (let [date, k, title, desc, source] of updates) {
  assert(
    new Date(date).toISOString().startsWith(date) && agents[k] && title && desc,
  );
  url(source);
}
for (let [k, v] of Object.entries(refs)) {
  assert(Object.hasOwn(agents, k));
  if (v) url(v);
}
console.log(
  Object.keys(agents).length,
  "agents,",
  ids.size,
  "prompts,",
  updates.length,
  "updates. Checks passed.",
);
