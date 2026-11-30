# STARFALL — Arcade Survival

**An arcade space-survival shooter. Dodge hostile fleets, upgrade your weapons, defeat capital ships, and see how long you can survive.**

## Play

Open the deployed game in a modern desktop or mobile browser. The game is built with plain HTML, CSS, and JavaScript and does not require a build step or external runtime dependencies.

## Features

- **Wave-based survival:** enemy pressure increases as you progress.
- **Capital ship encounters:** a distinct boss replaces regular formations every fifth wave, with progressively higher health, faster attack cycles, aimed bursts, expanding spread patterns, horizontal sweep movement, a health bar, and a telegraphed laser attack. Defeating it awards a wave-scaled score bonus and a guaranteed power-up drop.
- **Enemy archetypes:** standard fighters, fast kamikaze interceptors, shielded cruisers, and splitters that release smaller drones.
- **Weapon progression:** upgrade through Single Laser, Twin Blasters, Spread Shot, and Plasma Beam.
- **Overdrive:** consecutive kills charge a temporary rapid-fire and invulnerability boost.
- **Combo scoring:** consecutive eliminations build a decaying x2–x8 multiplier; the chain expires after 2.8 seconds or resets on hull damage.
- **Floating score popups:** enemy defeats show awarded points and the active multiplier.
- **Near-miss rewards:** narrowly evade incoming projectiles to earn bonus points.
- **Tactical Hangar:** choose one of three randomly offered perks at upgrade intervals.
- **Unlockable ships:** earn lifetime points to unlock the faster Interceptor and the four-hull Dreadnought.
- **Phase Dash:** use a cooldown-based dash to escape dangerous patterns.
- **Arcade feedback:** particles, thruster trails, impact hit-stop, subtle camera shake on hull damage, boss explosions, and EMP impacts, plus floating score callouts.
- **Daily Run:** play a date-seeded challenge with the same random sequence for that day.
- **Local leaderboard:** keep a top-five score list with wave and accuracy statistics in the current browser.

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Move | Arrow keys or WASD | On-screen directional buttons |
| Fire | Space | FIRE button |
| Phase Dash | Shift or X | DASH button |
| Pause / resume | P | Pause button |

On supported mobile browsers, launching a mission requests fullscreen and landscape orientation. Browser and device restrictions may prevent automatic rotation; rotate the device manually if prompted.

## Ships

| Ship | Unlock | Characteristics |
|---|---:|---|
| Ranger | Available immediately | Balanced starting ship |
| Interceptor | 1,500 lifetime points | Faster movement, 2 hull |
| Dreadnought | 5,000 lifetime points | Slower movement, 4 hull |

Lifetime points, unlocked ships, best score, and leaderboard entries are stored in browser `localStorage`. They are local to that browser and device; they are not synced to an account or shared leaderboard. Clearing browser storage may erase them.

## Project structure

```text
.
├── index.html   # Game markup and interface
├── style.css    # Layout, visuals, responsive styling
├── script.js    # Game loop, combat, progression, and local saves
└── README.md    # Project documentation
```

## Run locally

1. Clone or download this repository.
2. Open `index.html` in a modern browser.

For the most consistent local testing, serve the folder with a simple static web server.

## Technology

- HTML5 Canvas
- CSS
- Vanilla JavaScript
- Browser APIs: Fullscreen, Screen Orientation (where supported), and localStorage

No framework, package installation, or external asset library is required.

## Notes

- The Daily Run seed is based on the player's local calendar date. Runs are deterministic within the same game version and browser environment.
- Leaderboards and unlocks are local-only. They are not tamper-proof and should not be treated as a competitive global ranking.
- Automatic landscape locking depends on browser support and permission.

## Repository

[github.com/Nmickymichael/STARFALL-Arcade-Survival](https://github.com/Nmickymichael/STARFALL-Arcade-Survival)


## Bonus mini-game: Match the Pairs

A small memory game is included separately at [games/match-the-pairs](games/match-the-pairs/). It does not replace or alter the STARFALL arcade-survival experience.

To play it locally, open `games/match-the-pairs/index.html` in a browser. It uses its own standalone HTML, CSS, and JavaScript files and has no build step or dependencies.

## Full repository structure

```text
.
├── index.html
├── style.css
├── script.js
├── games/
│   └── match-the-pairs/
│       ├── index.html
│       ├── style.css
│       ├── script.js
│       └── README.md
└── README.md
```
