# G0305 — Element Fighter

Single-screen 2D HTML5 Canvas action game where you precisely switch between **Fire**, **Water**, and **Wind** attacks across two playable levels.

## Elemental Matchups (2x Super Effective)
- **Fire (`1`)** beats **Wind**
- **Water (`2`)** beats **Fire**
- **Wind (`3`)** beats **Water**

## Controls
- **Move:** `WASD` or Arrow Keys
- **Switch Element:** `1` (Fire), `2` (Water), `3` (Wind) or `Q` / `E`
- **Attack:** `Space`, `J`, or Left Click
- **Pause:** `P` or `Esc`
- **Restart:** `R` or the HUD **Restart** button

## Levels
1. **Level 1 (Tutorial Challenge):** 3 guided waves teaching Fire, Water, and Wind element switching.
2. **Level 2 (Arena Hazard Patterns):** Orbiting elemental hazards layered over the arena—switch to the countering element to neutralize hazards and defeat adaptive waves.

## Running Locally
Serve the project with any static HTTP server (required for ES modules), for example:
```bash
npx serve .
```
or
```bash
python -m http.server 8080
```
Then open `http://localhost:8080` in your browser.
