# Inviting friends to test Eden Designer (private, from Benjy's Mac)

For a quick sample test on a Mac or phone, open [the public Eden Designer beta](https://designer.awakeningeden.org/).
You can send friends that same link and ask them to choose **Open a sample**. Each browser keeps its own projects.
Use the private testers setup below when you need an invited group or need to test the server-backed build.
Keep client maps, photos and names in the local review server.

For the latest beta source, update `claude/living-design` with `git pull --ff-only`. To check which version you are testing,
compare **Help & about** with `git rev-parse --short HEAD` for a local build. Use the draft PR's exact commit only when
reproducing that specific snapshot. Nothing needs to be sent to GPT. If you want a second opinion, use an illustrative sample
report or the project documentation.

For private testing, friends open a normal web address, type their email, receive a one-time code and are in. Only emails you list can
enter. They install nothing. It works only while the Mac, the testers server and the tunnel are running; it is not public
hosting and not a permanent app.

**Two servers, kept apart:**
| Server | Port | Who | Data |
| --- | --- | --- | --- |
| `review` | 8080 | Benjy and Sofia only (this Mac) | Real client projects. **Never connected to a tunnel.** |
| `testers` | 8090 | Invited friends through Cloudflare Access | Sample projects only. Kept in its own volume `eden_testers_db`. Shows a "test server" banner. |

## 1. Once: install on the Mac
- Docker Desktop, then in a terminal: `brew install cloudflared`.
- Check out the branch you want tested (the draft PR names the exact commit).

## 2. Start the testers server
```
scripts/review-container.sh testers
```
It prints the exact version (commit) that friends will see; the same commit shows in **Help & about**.

## 3. Once: create the Access gate in Cloudflare (before sharing anything)
In the Cloudflare dashboard → **Zero Trust** (free for up to 50 users):
1. **Settings → Authentication → Login methods**: make sure **One-time PIN** is enabled.
2. **Access → Applications → Add an application → Self-hosted**.
   - Name: `Eden Designer testers`. Domain: `review.awakeningeden.org` (or another subdomain you choose).
   - Session duration: 24 hours.
3. **Policy**: Action **Allow**, Include → **Emails** → add each friend's email (and yours).
4. Save. Anyone not on the list sees Cloudflare's sign-in page and cannot get in.

A subdomain does not change awakeningeden.org itself or its Worker.

## 4. Once: connect the tunnel
```
scripts/review-friends.sh setup review.awakeningeden.org
```
A browser opens once to log in to Cloudflare. The script creates the tunnel `eden-testers` and the DNS entry for that
subdomain only, pointing at port 8090 (the testers server). It never points at the review server.

## 5. Each testing session
```
scripts/review-container.sh testers      # if not already running
scripts/review-friends.sh run            # keep this terminal open; Ctrl-C closes access immediately
```

## 6. Message to send (edit names as you like)
**English:** Hi! Here is Eden Designer, our regenerative design app in testing: https://review.awakeningeden.org — enter your
email, then the code you receive. Start with "Try a sample project". Small tips will guide you (close them any time, or turn
them off). In Help & about you'll find a 5-minute checklist and a "Copy feedback" button. Thank you 🌱

**Português (Portugal):** Olá! Aqui está o Eden Designer, a nossa aplicação de desenho regenerativo em teste:
https://review.awakeningeden.org — introduza o seu email e depois o código que receber. Comece por "Experimentar um projeto de
exemplo". Pequenas dicas vão guiá-lo (pode fechá-las ou desligá-las). Em Ajuda e sobre há uma lista de 5 minutos e o botão
"Copiar comentários". Obrigado 🌱

**Português (Brasil):** Oi! Este é o Eden Designer, nosso app de projeto regenerativo em teste:
https://review.awakeningeden.org — digite seu email e depois o código que você receber. Comece por "Experimentar um projeto de
exemplo". Dicas curtas vão te guiar (você pode fechar ou desligar). Em Ajuda e sobre tem um roteiro de 5 minutos e o botão
"Copiar comentários". Valeu 🌱

## Rules
- Never upload client maps, photos or names to the testers server.
- Remove a friend: delete their email from the Access policy (takes effect at their next sign-in; lower the session time if needed).
- Stop everything: Ctrl-C in the tunnel terminal, then `scripts/review-container.sh testers stop` (tester projects are kept).
- Fallback for your own devices only: Tailscale.

## 7. Browser-only test link (no Mac needed)

A separate build keeps every project in the visitor's own browser (`frontend/src/lib/demoBackend.js`), so it needs no
server and can be shared as a private link.

```
cd frontend
PUBLIC_URL=. REACT_APP_DEMO=1 REACT_APP_BACKEND_URL="" CI=false BUILD_PATH=../demo-build GENERATE_SOURCEMAP=false yarn build
```

- Sample projects only. Nothing leaves the visitor's device, and nothing is shared between visitors.
- The Mentor, private links between devices, map tiles and anything that needs the server are not available.
- "Are you sure?" questions are shown inside the page, because the private link blocks the browser's own question boxes.
- The normal build is unchanged when `REACT_APP_DEMO` is not set.
