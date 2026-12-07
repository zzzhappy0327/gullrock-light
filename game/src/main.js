// main.js — boot and input wiring: find the page's pieces, build
// the engine, translate mouse and touch into canvas coordinates,
// run the render loop, and stage the screenshot scenes the "shot"
// query parameter asks for.

import { Engine } from './engine.js';
import { state, resetState, setFlag, give } from './state.js';
import { TALKS } from './story.js';

const view = document.getElementById('view');
const bar = document.getElementById('bar');
const invEl = document.getElementById('inv');
const tipEl = document.getElementById('tip');
const endEl = document.getElementById('end');

const engine = new Engine(view, bar, invEl, tipEl, endEl);
engine.renderInventory();

// Pointer positions arrive in screen pixels; the painting lives
// in a fixed 1280x800 world, so scale by the canvas's true size.
function toWorld(ev) {
  const rect = view.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * 1280,
    y: ((ev.clientY - rect.top) / rect.height) * 800,
  };
}

view.addEventListener('pointermove', (ev) => {
  const p = toWorld(ev);
  engine.pointerMove(p.x, p.y, view);
});
view.addEventListener('click', (ev) => {
  const p = toWorld(ev);
  engine.click(p.x, p.y);
});
bar.addEventListener('click', () => {
  if (engine.dialogue.busy) engine.dialogue.advance();
});
document.getElementById('again').addEventListener('click', () => engine.restart());

// Screenshot staging: ?shot=cover|cottage|lamp|end sets up a real
// scene of the game, deterministically, for stills. No parameter
// means the game simply starts.
function stage(shot) {
  resetState();
  if (shot === 'cover') {
    // The shore, mid-introduction: the gull is holding forth and
    // Wren already carries the feather and the brass key.
    setFlag('tookFeather');
    setFlag('gullFed');
    setFlag('tookKey');
    give('feather');
    give('key');
    state.solved = 1;
    engine.setScene('shore', { x: 700, y: 665 });
    engine.wren.face = 1;
    engine.say(TALKS.gullFirst.slice(0, 3));
  } else if (shot === 'cottage') {
    // Inside, mid-conversation with Marta, oil can in hand.
    setFlag('tookFeather');
    setFlag('gullFed');
    setFlag('tookKey');
    setFlag('doorOpen');
    setFlag('metGull');
    setFlag('tookOil');
    give('feather');
    give('oilcan');
    state.solved = 2;
    engine.setScene('cottage', { x: 620, y: 690 });
    engine.wren.face = 1;
    engine.say([
      { who: 'Marta', text: 'And fed the Captain, I hear — he has been singing about it through the window this past hour.' },
      { who: 'Wren', text: 'He guards your key like a dragon, Marta.' },
    ]);
  } else if (shot === 'lamp') {
    // The lamp room a breath after the match: beam sweeping.
    setFlag('tookFeather');
    setFlag('gullFed');
    setFlag('tookKey');
    setFlag('doorOpen');
    setFlag('tookOil');
    setFlag('matchesGiven');
    setFlag('lampFilled');
    give('feather');
    give('oilcan');
    give('matches');
    state.solved = 4;
    state.lampLit = true;
    engine.setScene('lamp', { x: 470, y: 700 });
    engine.wren.face = 1;
    engine.say([{ who: 'Gullrock', text: 'The lamp catches. Light pours out over the water like the evening has been forgiven.' }]);
  } else if (shot === 'end') {
    // The evening as a real playthrough leaves it: every puzzle
    // done, and the satchel still holding the four keepsakes of
    // the route — feather, key, oil can and matches (the fish,
    // alone, was spent along the way).
    setFlag('tookFeather');
    setFlag('gullFed');
    setFlag('tookKey');
    setFlag('doorOpen');
    setFlag('tookOil');
    setFlag('matchesGiven');
    setFlag('lampFilled');
    give('feather');
    give('key');
    give('oilcan');
    give('matches');
    state.solved = 4;
    state.lampLit = true;
    engine.setScene('lamp', { x: 470, y: 700 });
    engine.ending();
  } else {
    engine.setScene('shore');
    engine.intro();
    return;
  }
  engine.renderInventory();
}

const shot = new URLSearchParams(location.search).get('shot');
stage(shot);

// The render loop: advance walking, then paint. `last` is kept so
// walking speed is in world units per second, not per frame.
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  engine.tick(dt);
  engine.draw(now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
