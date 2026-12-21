# SimpleSky: roadmap

This file tracks the project from session to session. **Read it first when you pick the project up**,
then update it as part of every piece of work: tick what's done, add decisions, and note what's next.

> To continue in a new Claude session, say: *"Continue the SimpleSky project, check ROADMAP.md"*

## Vision (owner's brief, 17 Oct 2026)

An **all-round stargazing app**, mainly for the owner's personal use but friendly to beginners who've
just bought a telescope. It's for **viewing first** and astrophotography second, with a stargazing look
throughout. It has a **bottom tab bar** like a phone app.

| Tab | What it does |
|---|---|
| **Home** | A welcome and summary page: tonight at a glance (is it clear? what's up?), plus facts and tips that draw people into astronomy and astrophotography. |
| **Tonight** | What's visible tonight for *your* kit and location, updated live. Cloud and weather tracking. A **GoTo helper** for the NexStar SLT: alignment stars to use now, and exactly what to key into the hand controller. |
| **Sky map / Location** | Set your location. A live map showing where you are, light-pollution levels, and the variables a stargazer cares about (cloud, darkness, moon, dew, wind). |
| **Events** | A calendar and news feed: moon phases, meteor showers, planet highlights, conjunctions, eclipses, ISS passes, and astronomy news worth looking out for. |
| **My Kit** | Search for a telescope ("Celestron 127 SLT") and add it in one tap. Add a mount, eyepieces, Barlow, diagonal, camera and filters. A simple **telescope diagram** where you tap each part. A switch for **all-in-one** scopes (bought as a set) vs **modular** setups (swap parts in and out). |
| **Shop** | The original Camera Finder: best gear and live UK prices, but driven by *your* kit instead of being fixed to the 127 SLT. |

## Status

| | |
|---|---|
| Live site | https://maruf2959-ctrl.github.io/simplesky/ (repository renamed from Camera-finder- on 18 Oct 2026; Pages paths are case-sensitive) |
| Current version | v3 live on GitHub Pages (merged in PR #6, 1 Nov 2026) |
| Now working on | Owner trying v3; next ideas below |
| Last updated | 1 Nov 2026 |

## ✅ GitHub suspension resolved (30 Oct 2026)

GitHub Support (ticket #4871705) cleared the restrictions on 30 Oct 2026: it was a false positive from their automated abuse detection. In response, the scheduled data-collection Action was removed (`.github/workflows/deploy.yml` only deploys on merge or by hand), and pushes are batched and only made with the owner's OK. The history below is kept for reference.

### Suspension notes (18 Oct 2026)

- The owner's GitHub account `maruf2959-ctrl` was suspended on 18 Oct 2026 for an unstated Terms of Service reason, shortly after the repo renames and the first runs of the daily scraping Action. GitHub Pages and git access are down.
- **Appeal:** GitHub Support ticket **#4871705** (reinstatement request). Replies arrive by email.
- **Interim app:** a private claude.ai page, https://claude.ai/artifact/XjZUDqUBWex2VdXpmMLV1o, built with `window.SIMPLESKY_EMBED = true` (no live weather, map or GPS there, because the sandbox blocks outside requests; everything else works).
- **Work not yet on GitHub:** commits made on branch `claude/astrophotography-camera-research-i0qhy2` after PR #5 (embed mode, object photos and info sheets, this roadmap update). They're in the owner's backup zip (`simplesky-backup-*.zip`), which includes a git bundle (`simplesky.bundle`) holding the exact commits.
- **When access returns:**
  1. Reconnect GitHub in claude.ai connector settings.
  2. Restore the commits: unzip, then `git fetch /path/simplesky.bundle claude/astrophotography-camera-research-i0qhy2`, or copy the files over a fresh clone and commit.
  3. Push the branch, open a PR, merge, and check Pages redeploys at https://maruf2959-ctrl.github.io/simplesky/.
  4. **Before re-enabling the schedule, make the daily Action safer:** drop the retailer-page scraping (use the official eBay API only, plus links), refresh less often, and stop committing data every day (deploy it as a Pages artifact instead). This was the most likely trigger for the suspension.

## Decisions

- **Pushing to GitHub (owner's rule, 18 Oct 2026):** never push, open PRs, rename or trigger workflows without asking the owner first. Commit locally as work progresses, then do **one batched push** when the owner says so. Keep automated GitHub activity low to avoid being flagged again.

- **Personal use first:** no accounts. Kit and location are saved on the device (browser storage), and the whole app works offline where possible.
- **Hosting:** stays free, using GitHub Pages plus a daily GitHub Action for listings and news.
- **Stack:** plain HTML, CSS and JavaScript with no build step, kept simple so any future session can continue it. Small libraries from a CDN only where they earn their place (e.g. MapLibre GL for the 3D map).
- **Installable phone app (PWA):** yes. Add to Home Screen gives a full-screen app feel with the bottom tab bar.
- **Data sources (all free):**
  - Weather and cloud: Open-Meteo (cloud layers, humidity/dew, wind). Optionally 7Timer! for astro seeing and transparency.
  - Map: MapLibre GL with Esri World Imagery (satellite) and labels, 3D terrain from the open AWS/Mapzen terrain tiles (terrarium, virtual-hosted `elevation-tiles-prod.s3.amazonaws.com` URL, which sends CORS headers), and an Esri dark-grey option. NASA GIBS "Black Marble" night-lights layer as the light-pollution view. All keyless. The Bortle number is an estimate, so label it that way.
  - Sky positions: computed in the browser (already done for Messier targets, Jupiter and Saturn; extend to the Moon, all planets and bright stars).
  - Events: computed where possible (moon phases, planet events, meteor-shower table). News headlines are fetched by the daily Action from public RSS feeds (e.g. NASA, ESA).
  - Telescope search: a **curated database** (`data/telescopes.json`) of popular beginner and intermediate scopes, mounts and accessories. No free public telescope-spec API exists. Anything missing can be added as custom gear.
  - Listings: First Light Optics ✅ working. eBay UK ⏳ needs the `EBAY_CLIENT_ID` and `EBAY_CLIENT_SECRET` secrets. CeX ❌ blocks GitHub's servers. MPB: search links only.
- **GoTo helper:** uses the NexStar hand-controller catalogues (Messier, NGC, Caldwell, Named Star, Solar System), e.g. *"Menu → List → Messier → 42"*. It suggests alignment stars that are well placed right now for SkyAlign or two-star align.
- **Working style:** small steps, each tested, committed, pushed and merged, so the live site never breaks.

## Layout (decided 18 Oct 2026)

- **Bottom tab bar (5):** Home · Tonight · Events · My Kit · Shop
- **Top bar:** 📍 location pill (opens Location & sky with the map) and a 👁 red night-mode toggle
- Phone-first; desktop gets a centred floating tab bar. Desktop polish comes later.

## Code map (for future sessions)

| File | Purpose |
|---|---|
| `index.html` | App shell: top bar, `<section class="view">` per tab, bottom tab bar. The Shop markup lives here. |
| `assets/core.js` | `App`: helpers, `App.store` (localStorage), location, Open-Meteo weather, `App.night()` darkness window, hash router, red mode, shared UI (`scoreRing`, `sheet`). |
| `assets/astro.js` | `Astro`: Sun, Moon and planet positions, alt/az, separation, field rotation, Moon phase. |
| `assets/rating.js` | `Kit` model (setups saved on the device) and `Rating` engine: `derive`, `visual`, `imaging`, `plan`, `alignStars`. |
| `assets/views/*.js` | One file per tab; each calls `App.register(name, { render })`. |
| `assets/views/objinfo.js` | Object info sheet (photo, facts, ratings, eyepiece/camera simulation), used by every tab. |
| `assets/views/explore.js` | Explore tab: searchable photo gallery. |
| `archive/shop/` | The archived Shop tab and its listings scraper, with restore notes. |
| `data/objects.json`, `assets/img/` | Object descriptions, credits and photos from `scripts/build-object-info.py`. |
| `data/targets.json` | Moon, planets, 47 deep-sky and double-star targets (with NexStar hand-control paths), 34 alignment stars. |
| `data/telescopes.json`, `data/gear.json` | Telescope database (49) and mounts, eyepiece types, Barlows, reducers, diagonals, finders, filters, cameras. |
| `data/news.json` | NASA/ESA headlines, refreshed by hand with `scripts/update-news.mjs`. |
| `sw.js`, `manifest.webmanifest` | Installable PWA and offline cache. |
| `test/*.test.mjs` | `npm test`: RSS parsing and rating checks (telescopes, binoculars, naked eye, camera lenses). |

## Open questions for the owner

- [ ] ISS and satellite passes: worth adding later? (They need orbital data and a bit more maths.)
- [ ] Review the rating scores against real nights out. Anything that feels too generous or harsh?

## v3 (1 Nov 2026, owner's notes after buying a Nikon D5300)

- [x] **Shop archived** to `archive/shop/` (markup, script, listings scraper, data, tests, restore notes). Tabs are now Home · Tonight · Explore · Events · My Kit.
- [x] **Gear for anyone:** one search box for telescopes (49), smart scopes, camera lenses (10), binoculars (5), cameras (44 with lens mounts) and mounts. Part pickers are searchable. New users start with **Naked eye**. Camera picks offer "use with this telescope" or "new camera + lens setup".
- [x] **Ratings for every kind of kit:** binoculars and naked-eye viewing ratings; camera lenses (photo only); untracked tripod shots use the 500 rule; hand-held is flagged. The "how to connect your camera" advice comes from the camera's lens mount (e.g. Nikon F T-ring).
- [x] **Best setup per object:** Tonight rates every object with all your setups and shows "★ Better with…"; each object sheet lists every setup with a "Use" button.
- [x] **Pictures:** Explore tab (searchable photo gallery), Events thumbnails, and a simulated **eyepiece view and camera frame** at your kit's real field of view.
- [x] **Desktop layout:** left sidebar, two-column Tonight, Kit and Events, a card dashboard on Home, and centred dialogs. Phones keep the bottom tab bar.
- [x] **Stargazing rating and map** (owner request, 1 Nov 2026): `assets/conditions.js` rates each hour from cloud, transparency, steadiness (jet stream), wind and gusts, Moon and darkness, with a verdict. The Location screen has an hour slider, factor bars, a forecast grid map (9×9 points, Open-Meteo multi-location, light pollution sampled per square from NASA tiles, sea squares excluded) and "best spot nearby". It's fetched when opened, with no scheduled jobs.

## v4 (21 Dec 2026, owner's new accessories)

- [x] **0.5× 1.25″ focal reducer** (screws onto an eyepiece or camera nosepiece) and **1.25″ light-pollution filter** in the gear catalogue, searchable and addable to any setup. An SCT-thread reducer is refused on a Maksutov.
- [x] **Ratings use them.** Viewing: an extra, wider "eyepiece + reducer" view for big objects; the LP filter helps nebulae (more under brighter skies) and is flagged "Filter off" for galaxies and clusters. Photography: each object is rated with and without the reducer (≈900 mm f/7.1 on the 127 SLT, about 2.8× brighter), picking the better one; dark-corner warning when the sensor is bigger than the reducer's illuminated circle (D5300: crop to the centre); the LP filter lifts nebula photo scores, more so under brighter skies. Tonight shows chips such as "🔭 Reducer on" and "🟢 Use your light-pollution filter".
- [x] **3D satellite map** (MapLibre GL): satellite imagery with labels, 3D terrain, tilt/compass, fullscreen and scale controls, a dark-map option with hillshade, night lights and the forecast grid on top, a best-spot marker, and a message when WebGL isn't available. Two-finger drag on phones so the page still scrolls.
- [x] **Real night-sky photos** for the 12 objects that showed a constellation chart, an infrared space-telescope image, the wrong region or nothing (Albireo, Castor, Almach, Algieba, Cor Caroli, Double Double, Blue Snowball, Ring, Eskimo, M52, M38, M106). Picked by hand from Wikimedia Commons to look like a backyard telescope view, with credits. The picks live in `IMAGE_OVERRIDE` in `scripts/build-object-info.py` (`--only M57,M106` refreshes chosen ones).
- [x] Fixed: a quick double location change (pin, then the automatic Bortle estimate) could show the Location page twice.
- [ ] Next ideas: per-lens zoom setting (choose any focal length) and a session log.

## Build plan

### Phase 0: Housekeeping
- [x] v1 site live on GitHub Pages
- [x] Daily listings refresh
- [x] Roadmap created
- [ ] Add eBay API keys (owner action, see README)
- [ ] Hide CeX from the status bar while it's blocked

### Phase 1: App shell and Home ✅
- [x] Restructure into a tabbed app with a bottom tab bar (mobile-first, desktop friendly)
- [x] Move the current page content into the **Shop** tab (Listings · Rankings · Framing · Guide), with nothing lost
- [x] **Home**: tonight-at-a-glance card, top picks for your kit, coming-up events, "Did you know?" facts, beginner "start here"
- [x] PWA: manifest, icons, offline cache (`sw.js`), Add to Home Screen
- [x] Red night-mode toggle

### Phase 2: My Kit ✅
- [x] `data/telescopes.json` (49 scopes) and `data/gear.json` (18 mounts, eyepiece types, Barlows, reducers, diagonals, finders, filters, 20 cameras incl. smart-scope sensors)
- [x] Search box with one-tap add; custom entry for anything missing
- [x] All-in-one vs modular switch
- [x] Interactive SVG telescope diagram (shape changes with scope type): tap a part to change it
- [x] Derived numbers: magnification, true field, exit pupil per eyepiece (with and without Barlow), max useful power, limiting magnitude, resolution, camera field and scale
- [x] Several saved setups, stored on the device
- [ ] Next: a nicer, more realistic diagram per scope type; eyepiece brand presets; import/export kit

### Phase 3: Location and Map ✅
- [x] Set location by GPS, postcode/town search (postcodes.io, Open-Meteo geocoding) or tapping the map
- [x] Map (Leaflet at first, MapLibre 3D satellite since v4) with a NASA Black Marble night-lights layer and an automatic Bortle estimate read from it (manual override)
- [x] Panel of stargazer variables: sunset/sunrise, darkness window, Moon, cloud by layer, temperature and dew point, dew risk, wind, humidity
- [ ] Next: "find darker skies near me" (scan the night-lights layer for nearby dark spots)

### Phase 4: Tonight ✅
- [x] Hour-by-hour cloud timeline with a "go out / don't bother" verdict and score
- [x] **Rating engine** (`assets/rating.js`): every target scored 0–100 for the active kit, in **Viewing** and **Photography** modes, with reasons, eyepiece suggestion, sub length and total integration
- [x] Moon, all 7 planets, 47 deep-sky objects and doubles; filters (Up now, Planets, Nebulae, Galaxies, Clusters, Doubles)
- [x] **GoTo helper**: three well-spread alignment stars for right now, plus each target's hand-control path
- [ ] Next: 7Timer seeing/transparency (needs a server-side fetch, as there's no CORS); altitude-over-time chart per target; more targets (Caldwell list)

### Phase 4b: Object photos and info sheets (in progress, owner review notes 18 Oct 2026)
- [x] `scripts/build-object-info.py`: downloads a Wikipedia summary (CC BY-SA) and a Wikimedia Commons photo, with author and licence credits, for every target. Photos are resized to 640 px in `assets/img/`; text and credits go in `data/objects.json`. Both ship with the app, so they work offline and in sandboxed hosts.
- [x] **Object info sheet** (`assets/views/objinfo.js`): tap any object to see a big photo, "What is it?", distance, constellation, brightness and size, best time tonight, viewing and photography ratings with reasons, a "what you'll really see" note for beginners, the GoTo path, and credits.
- [x] Tonight list uses picture cards; Home has a swipeable "Tonight's highlights" photo row; an **Explore the sky** gallery shows every object grouped by type.
- [ ] Next: thumbnails on Events entries; more objects (Caldwell highlights); a "what it looks like in your eyepiece" simulated view (greyscale, scaled to your field of view).

### Phase 5: Events and news ✅
- [x] Calculated 12-month calendar: Moon phases, meteor-shower peaks (with Moon interference), oppositions, Mercury/Venus elongations, Moon–planet and planet–planet conjunctions, equinoxes and solstices, UK clock changes, plus the Aug 2027 eclipse
- [x] "This week" highlights
- [x] News feed (NASA and ESA RSS) via `scripts/update-news.mjs` in the daily Action
- [ ] Next: more eclipse data; event reminders; ISS and bright satellite passes

### Phase 6: Shop, driven by My Kit
- [ ] Rankings, framing simulator, exposure limits and adapter lists use the saved kit instead of fixed 127 SLT numbers
- [ ] Wider catalogue: lenses, trackers, mounts, filters, eyepieces
- [ ] (Later) price watch: highlight listings under your target price

### Phase 7: Later ideas
- [ ] Session log: what you observed or imaged, with notes and photos
- [ ] Results gallery
- [ ] Observing lists and Messier marathon tracker

## Changelog

- **21 Dec 2026:** v4 built locally: reducer and LP filter in ratings, 3D satellite map, replacement photos. 23 tests passing. Not pushed yet.

- **1 Nov 2026:** New Saturn app icon (`scripts/make-icon.py` draws every size: home screen, favicon, maskable).

- **1 Nov 2026:** v3 pushed in one batch and merged (PR #6); the new deploy-only workflow published it. The claude.ai copy is no longer needed.
- **1 Nov 2026:** Added the stargazing rating and forecast map. 18 tests passing.
- **1 Nov 2026:** v3 built locally (see the v3 section). 14 tests passing. Not pushed yet.

- **1 Nov 2026:** GitHub account reinstated (30 Oct). Merged the bot's last data commits, replaced the scheduled scrape-and-commit workflow with a deploy-only one, and prepared v2.1 for a single push.

- **18 Oct 2026:** GitHub account suspended (appeal #4871705). Interim claude.ai version published. Added embed mode (no outside requests), replaced browser alert/confirm dialogs, and started Phase 4b (object photos, info sheets, Explore gallery) from the owner's review notes.

- **18 Oct 2026:** App renamed **SimpleSky** (was Stargazer / Camera Finder). The repository name and URL are unchanged for now.
- **18 Oct 2026:** v2 built: tabbed phone app (Home, Tonight with ratings and GoTo helper, Events with news, My Kit with telescope search and diagram, Location map with light pollution, Shop), red mode, PWA. 11 tests passing.
- **17 Oct 2026:** v1 launched (Camera Finder for the 127 SLT). Roadmap created, then rewritten around the owner's all-round stargazing-app brief.
