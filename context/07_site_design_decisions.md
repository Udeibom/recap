# Site Design Decisions and Direction

## What this site is

**Title:** The Year I Failed (2026)  
**URL:** Deployed on Vercel  
**Stack:** Pure HTML/CSS/JS, single index.html, Vercel serverless function for Gemini API proxy  
**Gemini API:** Proxied via /api/gemini.js (Vercel function). Two built-in API keys (AQ. format, requires x-goog-api-key header not ?key= param). Failover on quota.

---

## The core design principle

The site is structured as a world-exploration game. You start at a 1 AM desk in Kano on December 31, 2026, and navigate into different "worlds" by clicking objects on the desk.

**Current worlds:**
- World 0: 1 AM Desk (entry point)
- World 1: Inside the 4 GB Laptop (projects)
- World 2: Empty Trophy Shelf (hackathon losses)
- World 3: The 25-Min Kano Walk (earpiece/music)
- World 4: NYSC Photo Reel (cinematic slideshow — rebuilt from grid)
- World 5: Quiet Night / Signal Pulse (the ending)

---

## What has been built and is working

- World navigation with full-screen background images and Ken Burns animation
- World 1: Project hotspots with full story overlays (Frank, Handrail, Village, PlaceGraph, Convointel, May Crash)
- World 2: Hackathon trophy shelf grid with slot overlays; Setback Tracer (Gemini)
- World 3: Soundtrack chips with Spotify embeds; "1 AM Room" Gemini Q&A with voice input and text-to-speech
- World 4: **Rebuilt as cinematic full-bleed slideshow** with Ken Burns animation, gradient overlays, serif captions, nav arrows, dot indicators, keyboard/swipe support, video slide with dedicated player
- World 5: Signal pulse chart (SVG, animated); closing sticky notes
- HUD: location indicator, world progress counter, back button, sound toggle, Gemini status
- Dialogue bar: contextual text + navigation buttons at the bottom
- Lightbox: still present in code (unused since World 4 rebuild)

---

## What needs to be built / improved

### High priority

1. **Music world (World 3) — full redesign**
   - Current: 7 manually written chips with Spotify embeds and hue-rotate CSS
   - Needed: Full 100+ song library, organised by month, showing the actual progression
   - The world should transform dramatically when a month/phase is active — not just hue-rotate
   - Stitch prompts written for 7 background mood illustrations (one per phase)
   - When Stitch images are ready: drop into assets/images/ with these exact names — walk_jan.png, walk_feb.png, walk_apr.png, walk_jun.png, walk_aug.png, walk_oct.png, walk_nov.png. The code probes for them and crossfades automatically; until then the CSS atmosphere (tint + filter) carries the transformation.
   - The transformation should include: background image swap, typography mood shift, color palette change

2. **Google AI — "Year Diagnosis" feature**
   - Use Gemini with structured outputs (tagged findings: PATTERN, CONTRADICTION, EVIDENCE)
   - Feed it real data: 619 commits (monthly breakdown), 8 hackathon losses, music arc, life events
   - Generate cross-stream analysis: "May-June: 4 total commits. Playlist moved to Lana Del Rey. Both signals say the same thing."
   - Render findings as individual cards, each citing evidence
   - This is the competitive Google AI angle — not a chatbot, genuine cross-stream pattern recognition on real personal data

3. **Site structure rethink**
   - The current structure treats development as the main story and personal life as atmosphere
   - The real year was a full human year. The relationships, the faith, the illness, the grief, the music — those are not atmosphere. They are the story.
   - Partially addressed: the earpiece world now carries the full human year per phase (life notes, music, commits, signal). Remaining: consider surfacing the relationship arc and the faith thread beyond World 5's signal chart.

### Also built (Dec 31 session)

- World 4 rebuilt as a cinematic full-bleed photo reel (Ken Burns, gradient captions, arrows/dots/swipe, dedicated video slide)
- World 3 rebuilt as a seven-phase earpiece year: full 100+ song library as YouTube search links (he never used Spotify), life-event notes per phase, commit + message stats per phase, atmosphere transformation per phase (tint + filter + optional Stitch background crossfade)
- World 2 gained the Year Diagnosis: Gemini receives real cross-stream data (commits by month, message proxy, hackathons, music arc, life timeline) and must return tagged findings — [EVIDENCE] / [PATTERN] / [CONTRADICTION] / [UNEXPLAINED] — rendered as colour-coded cards. It is explicitly instructed never to invent psychological causes and to mark what only Caleb can explain as UNEXPLAINED.
- Ambient sound button removed (HUD)

### Medium priority

4. Remove ambient sound button (agreed: not needed)
5. World 3 earpiece transformations once Stitch images arrive

---

## Visual identity

**Colors:**
- `--amber: #FFB972` (primary, warm)
- `--green: #BACCA9` (secondary)
- `--blue: #74D2FE` (tertiary/Gemini)
- `--red: #FFB4AB` (error/loss)
- `--bg: #0e0b08` (deep near-black warm)
- Full color vars defined in :root in index.html

**Typography:**
- Display/headlines: Instrument Serif
- Body/UI: Instrument Sans
- Code/HUD/metadata: Source Code Pro

**Aesthetic:** Dark, warm, cinematic. Feels like 1 AM. Not a dashboard. Not a portfolio. A place you go back to.

---

## The Google AI competition context

**Challenge:** DEV New Year Challenge  
**Category:** Best Use of Google AI  
**Deadline:** January 17, 2027  
**Judging:** Creativity, Technical Execution, Writing Quality, Use of Technology  

What wins this category is NOT:
- A chatbot that answers questions about your year
- A Gemini wrapper with a nice UI
- Generic AI-generated content

What wins is:
- Gemini doing something the experience fundamentally depends on
- Real data (not synthetic), real patterns, real cross-stream analysis
- Something personal enough that judges remember it after 50 other submissions
- Technical depth demonstrable in the DEV write-up (structured outputs, function calling, multimodal, etc.)

The agreed strategy: Gemini as an investigator of the real year data — finding patterns across commit graph + music arc + life events — generating tagged findings that render as interactive evidence cards.

---

## Key note for any future agent

All context documents are in /home/caleb/wrap/year_i_failed/context/
Read all of them before making changes. The site tells a real person's real year. Don't invent events, don't smooth over the failures, don't sanitize the personal parts. The honesty is the point.
