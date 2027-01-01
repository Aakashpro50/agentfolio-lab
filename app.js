"use strict";
const $ = (id) => document.getElementById(id);
const icon = (name) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
  {
    save: '<path d="M5 4Q5 2 7 2H17Q19 2 19 4V22L12 17L5 22Z"/>',
    search: '<circle cx="10" cy="10" r="7"/><path d="M15 15L22 22"/>',
    copy: '<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15 5V4Q15 2 13 2H5Q2 2 2 5V13Q2 15 5 15"/>',
  }[name] +
  "</svg>";
document
  .querySelectorAll("[data-icon]")
  .forEach((n) => (n.innerHTML = icon(n.dataset.icon)));
// Parametric wire sculpture, drawn locally.
function sculpture() {
  let art =
    '<defs><radialGradient id="glow"><stop stop-color="#57428c" stop-opacity=".43"/><stop offset="1" stop-color="#342865" stop-opacity="0"/></radialGradient><linearGradient id="wire" x2="0.2" y2="1"><stop stop-color="#d9ff9e"/><stop offset=".42" stop-color="#95f6b5"/><stop offset=".74" stop-color="#7c9efe"/><stop offset="1" stop-color="#b889fa"/></linearGradient></defs><ellipse cx="307" cy="155" rx="260" ry="190" fill="url(#glow)"/>';
  for (let i = 1; i < 120; i++)
    art +=
      '<circle cx="' +
      (66 + ((i * 193) % 484)) +
      '" cy="' +
      ((i * i * 37) % 292) +
      '" r="' +
      ((i % 3) * 0.4 + 0.35) +
      '" fill="#b1b0e2" opacity=".5"/>';
  art +=
    '<g fill="none" stroke="#9d98cf" stroke-width=".65" opacity=".6"><ellipse cx="312" cy="148" rx="226" ry="68" transform="rotate(-19 312 148)"/><ellipse cx="312" cy="148" rx="194" ry="110" stroke-dasharray="3 7" transform="rotate(27 312 148)"/></g>';
  const pt = (t) => [
    309 + 54 * (Math.sin(t) + 2 * Math.sin(2 * t)),
    150 + 40 * (Math.cos(t) - 2 * Math.cos(2 * t)),
  ];
  let rings = [];
  for (let i = 0; i < 225; i++) {
    let t = (i * 2 * Math.PI) / 225,
      [x, y] = pt(t),
      [a, b] = pt(t + 0.005),
      z = Math.sin(3 * t),
      angle = (Math.atan2(b - y, a - x) * 180) / Math.PI;
    rings.push([
      z,
      '<ellipse transform="translate(' +
        x +
        " " +
        y +
        ") rotate(" +
        angle +
        ')" rx="' +
        (11 + 14 * Math.abs(Math.cos(3 * t))) +
        '" ry="' +
        (36 + 6 * z) +
        '" fill="#18172b" fill-opacity=".68" stroke="url(#wire)" stroke-width="1.65"/>',
    ]);
  }
  art += rings
    .sort((a, b) => a[0] - b[0])
    .map((r) => r[1])
    .join("");
  for (const [x, y, s] of [
    [122, 95, 1],
    [473, 52, 0.75],
    [492, 211, 1.2],
    [182, 245, 0.6],
  ])
    art +=
      '<path transform="translate(' +
      x +
      " " +
      y +
      ") scale(" +
      s +
      ')" fill="#caff85" d="M0 -14Q1 -1 12 0Q1 1 0 14Q-1 1 -12 0Q-1 -1 0 -14"/>';
  $("sky").innerHTML = art;
}
sculpture();
let agents,
  prompts,
  updates,
  refs = {},
  saved = new Set(),
  filter = "",
  cat = "",
  timer;
try {
  saved = new Set(JSON.parse(localStorage.agentfolio || "[]"));
} catch {}
const esc = (v) =>
  String(v).replace(/[&<>"']/g, (x) => "&#" + x.charCodeAt(0) + ";");
function safe(url) {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && !u.username && !u.password
      ? esc(u.href)
      : "";
  } catch {
    return "";
  }
}
const link = (url, title, ad = false) =>
  '<a href="' +
  safe(url) +
  '" target="_blank" rel="noopener noreferrer' +
  (ad ? " sponsored" : "") +
  '">' +
  esc(title) +
  " ↗</a>";
const meta = (id) =>
  '<div class="meta"><span class="logo" style="color:' +
  esc(agents[id][3]) +
  '">' +
  esc(agents[id][4]) +
  "</span>" +
  esc(agents[id][0]) +
  "</div>";
let news = { stories: [] },
  publisher = "",
  shown = 18;
function invite() {
  if (!safe(refs.muse)) return "";
  return (
    '<div class="offer"><div><strong>Meta Muse · Referral</strong><div>Join, then enter <b>MX2906</b> in Settings within 48 hours. Both of us may get 1 billion tokens each if eligible. Check the offer in Muse.</div></div><button class="btn code" data-code="MX2906">MX2906 ' +
    icon("copy") +
    "</button>" +
    link(refs.muse, "Join Muse", true) +
    "</div>"
  );
}
function cover(i) {
  let colors = [
      "#c3aaff",
      "#ff9777",
      "#87dbff",
      "#c4fa76",
      "#ffbcda",
      "#ffda83",
    ],
    ink = colors[i % 6],
    shape = "";
  for (let j = 0; j < 24; j++) {
    let x = 25 + j * 5,
      y = 55 + 23 * Math.sin(j / 5 + i),
      angle = j * 4 + i * 34;
    shape +=
      '<rect width="76" height="56" x="-38" y="-28" rx="' +
      [6, 27, 1][i % 3] +
      '" transform="translate(' +
      x +
      " " +
      y +
      ") rotate(" +
      angle +
      ')" stroke="#151623" stroke-width="1.25" fill="' +
      ink +
      '"/>';
  }
  return (
    '<svg aria-hidden="true" class="cover" viewBox="0 0 180 110" preserveAspectRatio="xMidYMid slice" style="background:' +
    ink +
    '">' +
    shape +
    "</svg>"
  );
}
function headline(s, i) {
  let [date, name, title, url] = s;
  return (
    '<a class="story" rel="noreferrer noopener" target="_blank" href="' +
    safe(url) +
    '">' +
    cover(i) +
    "<div><small>" +
    esc(name) +
    " · " +
    esc(date) +
    "</small><h3>" +
    esc(title) +
    " ↗</h3></div></a>"
  );
}
function highlights() {
  let seen = new Set(),
    recent = news.stories
      .filter((s) => !seen.has(s[1]) && seen.add(s[1]))
      .slice(0, 3);
  return (
    '<div class="picks"><a href="#prompts?agent=muse">∞ &nbsp; Meta Muse</a><a href="#prompts?category=Video">▷ &nbsp; Video studio</a><a href="#prompts?category=Apps">⌘ &nbsp; Build an app</a><a href="#prompts?category=Images">✦ &nbsp; Image studio</a><button data-random="yes">Shuffle ↗</button></div>' +
    (recent.length
      ? '<div class="line desk"><h2>AI news</h2><a href="#news">All ' +
        news.stories.length +
        ' stories →</a></div><div class="briefs">' +
        recent.map(headline).join("") +
        "</div>"
      : "") +
    invite()
  );
}
document.addEventListener("click", (e) => {
  if (e.target.closest("[data-code]")) copy("MX2906", "Muse code copied");
  if (e.target.closest("[data-random]"))
    edit(prompts[Math.floor(Math.random() * prompts.length)]);
  if (e.target.closest("[data-more]")) {
    shown += 18;
    render();
  }
});
function outbound(id) {
  if (id === "muse" && safe(refs.muse))
    return invite() + link(agents.muse[1], "Direct link");
  const ad = safe(refs[id]);
  return ad
    ? '<div class="notice">Referral · Akash may earn credits or commission if you use this link.</div><div class="actions">' +
        link(refs[id], "Open referral", true) +
        link(agents[id][1], "Direct link") +
        "</div>"
    : link(agents[id][1], "Open " + agents[id][0]);
}
const mode = () =>
  location.hash.slice(1).split("?")[0].split("/")[0] || "prompts";
function info(text) {
  clearTimeout(timer);
  $("toast").textContent = text;
  timer = setTimeout(() => ($("toast").textContent = ""), 2000);
}
function card([id, a, c, title, desc, body, src]) {
  return (
    '<article><div class="line">' +
    meta(a)
      .replace(
        '<div class="meta">',
        '<button title="Show agent prompts" data-agent="' +
          esc(a) +
          '" class="meta">',
      )
      .replace("</div>", "</button>") +
    '<button aria-label="Save ' +
    esc(title) +
    '" aria-pressed="' +
    saved.has(id) +
    '" class="mark ' +
    (saved.has(id) ? "active" : "") +
    '" data-save="' +
    esc(id) +
    '">' +
    icon("save") +
    "</button></div><h3>" +
    esc(title) +
    "</h3><p>" +
    esc(desc) +
    '</p><div class="row"><span class="tag">' +
    esc(c) +
    (src ? " · Trend" : "") +
    '</span><div class="actions"><button data-edit="' +
    esc(id) +
    '">Customize</button><button class="btn copy" data-copy="' +
    esc(id) +
    '"><i>' +
    icon("copy") +
    "</i>Copy</button></div></div></article>"
  );
}
function render() {
  const view = mode(),
    q = $("search").value.toLowerCase().trim(),
    matches = (s) => q.split(/\s+/).every((w) => s.toLowerCase().includes(w));
  $("num").textContent = saved.size;
  document
    .querySelectorAll("header a:not(.brand)")
    .forEach((a) => a.classList.toggle("active", a.hash === "#" + view));
  const opts = Object.keys(agents)
    .map(
      (k) =>
        '<option value="' +
        esc(k) +
        '" ' +
        (filter === k ? "selected" : "") +
        ">" +
        esc(agents[k][0]) +
        "</option>",
    )
    .join("");
  const select =
    '<select aria-label="Filter by agent" id="agent"><option value="">All agents</option>' +
    opts +
    "</select>";
  const head = (name, count, extra = "") =>
    '<div class="head"><h2>' +
    name +
    "<small>" +
    count +
    "</small></h2>" +
    extra +
    "</div>";
  let main = "",
    content = "",
    layout = "grid";
  document.body.dataset.view = view;
  $("search").placeholder =
    view === "news"
      ? "Search headlines and publishers…"
      : "Search prompts, agents or tasks…";
  if (view === "news") {
    let sources = [...new Set(news.stories.map((s) => s[1]))];
    let list = news.stories.filter(
      (s) => (!publisher || s[1] === publisher) && matches(s.join(" ")),
    );
    let dropdown =
      '<select id="publisher" aria-label="News source"><option value="">All publishers</option>' +
      sources
        .map(
          (n) =>
            "<option " +
            (n === publisher ? "selected" : "") +
            ">" +
            esc(n) +
            "</option>",
        )
        .join("") +
      "</select>";
    main =
      head("AI news", list.length, dropdown) +
      '<p class="sub">' +
      (news.checked
        ? "Feed check · " +
          esc(news.checked) +
          " UTC · " +
          news.sources.length +
          " sources refreshed. Read full stories at the publishers."
        : "News feed unavailable.") +
      "</p>";
    layout = "newspaper";
    content = list.map(headline).join("");
  } else if (view === "agents" || view === "open") {
    let open = view === "open",
      list = Object.entries(agents).filter(
        ([id, a]) => (!open || a[5]) && matches(a.join(" ")),
      );
    main =
      head(open ? "Open source" : "Agent directory", list.length) +
      '<p class="sub">' +
      (open
        ? "Explore the linked project and check its license. Hosted features and model access may cost extra."
        : "Choose a tool to see its prompts. Features depend on your account, country and connected tools.") +
      "</p>";
    content = list
      .map(
        ([id, a]) =>
          "<article>" +
          meta(id) +
          '<p style="margin-top:18px">' +
          esc(a[2]) +
          '</p><div class="row"><button class="btn primary" data-agent="' +
          esc(id) +
          '">' +
          prompts.filter((p) => p[1] === id).length +
          " prompts →</button>" +
          (open ? link("https://github.com/" + a[5], "GitHub") : outbound(id)) +
          "</div></article>",
      )
      .join("");
  } else if (view === "updates") {
    layout = "feed";
    let list = updates.filter(
      (u) =>
        (!filter || filter === u[1]) && matches(u.join(" ") + agents[u[1]][0]),
    );
    main =
      head("Product updates", list.length, select) +
      '<p class="sub">Dated announcements from original sources. Availability may have changed.</p>';
    content = list
      .map(
        ([date, id, title, desc, url]) =>
          '<article><div class="line">' +
          meta(id) +
          "<time>" +
          esc(date) +
          "</time></div><h3>" +
          esc(title) +
          "</h3><p>" +
          esc(desc) +
          "</p>" +
          link(url, "Read source") +
          "</article>",
      )
      .join("");
  } else {
    let list = prompts.filter(
      (p) =>
        (view !== "saved" || saved.has(p[0])) &&
        (!filter || p[1] === filter) &&
        (!cat || (cat === "Trends" ? p[6] : p[2] === cat)) &&
        matches(p.join(" ") + " " + agents[p[1]][0]),
    );
    main = head(
      view === "saved" ? "Saved prompts" : "Prompt library",
      list.length,
      select,
    );
    if (filter)
      main +=
        '<div class="sub">' +
        esc(agents[filter][2]) +
        " " +
        outbound(filter) +
        "</div>";
    main +=
      '<div class="tabs">' +
      ["", "Trends", ...new Set(prompts.map((p) => p[2]))]
        .map(
          (x) =>
            '<button data-cat="' +
            esc(x) +
            '" class="chip ' +
            (cat === x ? "on" : "") +
            '">' +
            esc(x || "All prompts") +
            "</button>",
        )
        .join("") +
      "</div>";
    if (cat === "Trends")
      main +=
        '<p class="sub">Original takes on documented trends. Open Customize for the source. These are not live popularity rankings.</p>';
    if (view === "prompts" && !q && !filter && !cat) main = highlights() + main;
    content =
      list.slice(0, shown).map(card).join("") +
      (list.length > shown
        ? '<button class="btn more" data-more="yes">Show more · ' +
          (list.length - shown) +
          " remaining</button>"
        : "");
  }
  $("page").innerHTML =
    main +
    (content
      ? '<div class="' + layout + '">' + content + "</div>"
      : '<div class="empty"><p>' +
        (view === "saved" && !saved.size
          ? "Bookmark a prompt to find it here."
          : "No matching results. Try another search or agent.") +
        '</p><br><button class="btn" data-reset="yes">Browse all prompts</button></div>');
  if ($("publisher"))
    $("publisher").onchange = (e) => {
      publisher = e.target.value;
      render();
    };
  if ($("agent"))
    $("agent").onchange = (e) => {
      filter = e.target.value;
      render();
    };
}
function edit(p) {
  const [id, a, c, title, desc, body, src] = p,
    fields = [...new Set(body.match(/\[[^\]]+\]/g) || [])];
  $("inside").innerHTML =
    meta(a) +
    "<h2>" +
    esc(title) +
    "</h2><p>" +
    esc(desc) +
    '</p><div class="fields">' +
    fields
      .map(
        (f) =>
          "<label>" +
          esc(f.slice(1, -1)) +
          '<input maxlength="400" autocomplete="off" placeholder="Fill in…"></label>',
      )
      .join("") +
    '</div><label>Prompt preview<textarea id="body" readonly></textarea></label><div class="actions"><button class="btn primary" id="copy">Copy prompt</button><button class="btn" id="share">Share template</button><button id="download">Save .txt</button></div><p id="status" role="status"></p>' +
    outbound(a) +
    (src
      ? '<p style="margin-top:16px">' + link(src, "Trend source") + "</p>"
      : "");
  let inputs = [...$("inside").querySelectorAll("input")];
  function update() {
    $("body").value = body.replace(
      /\[[^\]]+\]/g,
      (f) => inputs[fields.indexOf(f)].value.trim() || f,
    );
    $("status").textContent = "";
  }
  inputs.forEach((i) => (i.oninput = update));
  update();
  $("copy").onclick = () => copy($("body").value);
  $("share").onclick = () =>
    copy(
      location.href.split("#")[0] + "#prompts/" + id,
      "Template link copied",
    );
  $("download").onclick = () => {
    let l = document.createElement("a");
    l.href = URL.createObjectURL(
      new Blob([$("body").value], { type: "text/plain" }),
    );
    l.download = id + ".txt";
    l.click();
    setTimeout(() => URL.revokeObjectURL(l.href), 3000);
  };
  $("modal").showModal();
}
async function copy(text, msg = "Copied!") {
  try {
    await navigator.clipboard.writeText(text);
    if ($("modal").open) $("status").textContent = msg;
    else info(msg);
  } catch {
    window.prompt("Select and copy this text", text);
  }
}
function reset() {
  publisher = "";
  shown = 18;
  filter = cat = $("search").value = "";
}
function route() {
  reset();
  filter = new URLSearchParams(location.hash.split("?")[1]).get("agent") || "";
  cat = new URLSearchParams(location.hash.split("?")[1]).get("category") || "";
  if (!Object.hasOwn(agents, filter)) filter = "";
  render();
  window.scrollTo(0, 0);
  let p = prompts.find((x) => x[0] === location.hash.split("/")[1]);
  if (p) edit(p);
}
$("page").onclick = (e) => {
  let d = e.target.closest("button")?.dataset;
  if (!d) return;
  if (d.save) {
    saved.has(d.save) ? saved.delete(d.save) : saved.add(d.save);
    try {
      localStorage.agentfolio = JSON.stringify([...saved]);
    } catch {
      info("Saved for this tab only");
    }
    render();
  }
  if (d.edit) edit(prompts.find((p) => p[0] === d.edit));
  if (d.copy) copy(prompts.find((p) => p[0] === d.copy)[5]);
  if (d.cat !== undefined) {
    shown = 18;
    cat = d.cat;
    let x = document.querySelector(".tabs").scrollLeft;
    render();
    document.querySelector(".tabs").scrollLeft = x;
  }
  if (d.agent || d.reset) {
    reset();
    location.hash = d.agent ? "prompts?agent=" + d.agent : "prompts";
    route();
  }
};
$("about").onclick = () => {
  $("inside").innerHTML =
    "<h2>About Agentfolio</h2><p>These original templates run in the tool you choose. We do not run agents or collect your prompt inputs. Bookmarks stay in this browser. Shared links contain only a template ID.</p><p>Trend links document the inspiration, not the popularity of a specific prompt. Updates link to publishers. Tool access and pricing can change.</p><p>Referral links are labeled when active. The publisher may receive credits or commission. You can always choose the direct link. Inclusion does not imply endorsement.</p>";
  $("modal").showModal();
};
$("close").onclick = () => $("modal").close();
$("modal").onclose = () => {
  if (location.hash.includes("/")) history.replaceState(null, "", "#prompts");
};
document.addEventListener("keydown", (e) => {
  if (
    e.key === "/" &&
    !$("modal").open &&
    document.activeElement !== $("search")
  ) {
    e.preventDefault();
    $("search").focus();
  }
});
Promise.all(
  ["catalog", "referrals", "news"].map((n) =>
    fetch(n + ".json", { cache: "no-cache" })
      .then((r) => r.json())
      .catch((e) => {
        if (n === "news") return { stories: [] };
        if (n === "referrals") return {};
        throw e;
      }),
  ),
)
  .then(([data, r, seed]) => {
    news = seed;
    ({ agents, prompts, updates } = data);
    refs = r;
    // Pages builds can lag behind commits made with the Actions token.
    if (location.hostname === "aakashpro50.github.io")
      fetch(
        "https://raw.githubusercontent.com/Aakashpro50/agentfolio-lab/main/news.json",
        { cache: "no-cache" },
      )
        .then((r) => r.json())
        .then((fresh) => {
          if (
            Array.isArray(fresh.stories) &&
            fresh.checked >= news.checked &&
            JSON.stringify(fresh) !== JSON.stringify(news)
          ) {
            news = fresh;
            if (mode() === "news" || mode() === "prompts") render();
          }
        })
        .catch(() => {});
    window.onhashchange = route;
    $("search").oninput = render;
    route();
  })
  .catch(() => {
    $("page").innerHTML = 'Could not load the library. <a href="">Retry</a>';
  });
