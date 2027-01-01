# Agentfolio

[Browse prompts](https://aakashpro50.github.io/agentfolio-lab/) · [Open-source tools](https://aakashpro50.github.io/agentfolio-lab/#open) · [Product updates](https://aakashpro50.github.io/agentfolio-lab/#updates)

Find an agent by the job you want to do. Fill the blanks, copy the resulting prompt or download a text file. Share a template link without sending your inputs. Bookmarks stay in the current browser.

Try [a weekend planner for Muse](https://aakashpro50.github.io/agentfolio-lab/#prompts/trip), [a product reel for Gemini](https://aakashpro50.github.io/agentfolio-lab/#prompts/reel) or [a working prototype with Codex](https://aakashpro50.github.io/agentfolio-lab/#prompts/app).

## Run locally

Run `python3 -m http.server 8000` and open http://localhost:8000. No build dependencies or model keys. Run `node check.mjs` and `node --check app.js` before publishing.

## Content

The main branch is served by GitHub Pages. An external scheduled task reviews public sources and edits catalog.json when there is verified news. Forks need their own scheduler.

- agents maps a stable slug to [name, HTTPS product page, capability summary, hex color, short symbol, GitHub owner/repo or empty string]. Only list tools with confirmed open-source code in the last field.
- prompts contains [stable ID, agent slug, category, title, summary, original template, optional trend evidence URL]. Put editable fields in square brackets. Never change an existing ID. A trend link documents the format and makes no claim about the template's reach.
- updates contains [ISO publication date, agent slug, headline, short original summary, official HTTPS source], newest first. Skip undated claims, rumors and private materials.

## Referral management

[Edit referrals.json](https://github.com/Aakashpro50/agentfolio-lab/edit/main/referrals.json) as the owner. Paste an approved, shareable HTTPS referral URL between the empty quotes next to the agent. Commit to main. Never include a password, API key, private invitation or session token. Empty entries show the official destination only. Active referrals are disclosed beside a direct alternative. Use only programs that allow public promotion.

## Scope

Independent guide by Akash Das. Product names belong to their owners. Agent capabilities, limits and pricing vary. Review prompts before granting access, especially for purchases and outbound messages. The app runs no agents. Hosting providers may process standard access logs.

## AI newsroom

The GitHub Actions workflow runs every six hours at minute 17 UTC. It uses Python 3 and curl to collect dated headlines and direct links from six publishers. No publisher article body is copied. A failed publisher keeps its previous items. A complete outage leaves the feed unchanged. GitHub Pages serves a bundled snapshot and checks the repository for a newer copy. Content edits for prompts and product updates are managed separately. Run `python3 fetch_news.py` to refresh manually. The Muse invite copy and offer text are in app.js and require a matching approved join URL in referrals.json.
