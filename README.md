[![Competition](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/zzzhappy0327/gullrock-light/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/zzzhappy0327/gullrock-light/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# Gullrock Light

A small hand-painted point-and-click adventure about one keeper, one
gull, and a lamp that must be lit before the mail boat comes in.

Dusk is falling on Gullrock, a speck of an island with one cottage,
one tower, and one very opinionated seagull. You are Wren, the young
keeper, and the lamp has gone out. The mail boat is already a smudge
on the horizon. Somewhere between the jetty and the lamp room there
is a fish, a feather, a brass key, a can of oil and a box of matches
with your name on it — and an old keeper's widow who does not hand
out fire to just anybody.

## How to play

Open `game/index.html` in a desktop browser. There is no build step
and nothing to install; the game runs entirely from its own files.

- Click anywhere on a scene and Wren walks there. Click a glowing
  object or person and Wren walks over and uses it.
- Sparkling things can be picked up, opened, fed or talked to. Hover
  to see what something is called.
- Read conversations in the bar at the bottom; click it to move on,
  and pick a reply when Wren is offered a choice.
- Things you collect live in the strip under the scene. Click one
  to hold it, then click where it belongs — a key on a door, a fish
  on a gull, and so on.
- Work it out in story order: charm the gull, borrow a little luck,
  fill the lamp, then strike the match. When the beam sweeps out
  over the water, you have won the evening.

## Layout

- `main.ts` — the hand-in program: copies `game/` and
  `screenshots/` to the output folder and writes `dossier.json`.
- `game/` — the whole game as static files: one page, plain
  JavaScript modules under `game/src/`, every picture painted in
  code on a canvas and every sound synthesized with WebAudio.
- `screenshots/` — stills of the game, the first one the cover.

## License

MIT — see `LICENSE`.
