// engine.js — the game's hands: walking Wren around, deciding
// what a click means, running the puzzle chain, switching scenes
// and keeping the inventory strip honest. The story lives in
// story.js, the pictures in painter.js; this file is the referee
// between them.

import { state, ITEMS, flag, setFlag, has, give, take } from './state.js';
import { SCENES, hotspotAt } from './scenes.js';
import { INTRO, LINES, TALKS } from './story.js';
import { Dialogue } from './dialogue.js';
import { drawScene, drawIcon } from './painter.js';
import * as sfx from './audio.js';

export class Engine {
  constructor(view, bar, invEl, tipEl, endEl) {
    this.ctx = view.getContext('2d');
    this.invEl = invEl;
    this.tipEl = tipEl;
    this.endEl = endEl;
    this.endTextEl = endEl.querySelector('#endtext');
    this.wren = { x: 240, y: 690, face: 1, walking: false, tx: 240, ty: 690, after: null };
    this.hover = null;
    this.dialogue = new Dialogue(bar, { onFx: (name) => this.fx(name) });
    this.started = false;
  }

  say(steps, onEnd) {
    this.dialogue.start(steps, onEnd);
  }

  intro() {
    if (this.started) return;
    this.started = true;
    this.say(INTRO);
  }

  // Flag effects embedded in the script (see story.js).
  fx(name) {
    if (name === 'gullCry') sfx.gullCry();
    else if (name === 'markGullMet') setFlag('metGull');
    else if (name === 'markMartaMet') setFlag('metMarta');
    else if (name === 'markMatchesGiven') setFlag('matchesGiven');
    else if (name === 'feedGull') {
      take('fish');
      setFlag('gullFed');
      state.solved = Math.max(state.solved, 1);
    } else if (name === 'giveMatches') {
      // Marta's terms, in full: feather shown, matches over.
      this.stackAfterCurrent(TALKS.matchesGiven.slice());
    }
  }

  // Insert steps to run right after the current conversation ends
  // its present branch — used when a talk hands over an item
  // mid-script.
  stackAfterCurrent(steps) {
    this.dialogue.stack = steps.concat(this.dialogue.stack);
    give('matches');
    sfx.pickup();
    this.renderInventory();
  }

  renderInventory() {
    this.invEl.querySelectorAll('.slot').forEach((el) => el.remove());
    const empty = this.invEl.querySelector('#invempty');
    empty.style.display = state.inventory.length === 0 ? '' : 'none';
    for (const item of state.inventory) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'slot' + (state.held === item ? ' held' : '');
      const icon = document.createElement('canvas');
      icon.width = 48;
      icon.height = 48;
      drawIcon(icon, item);
      const label = document.createElement('span');
      label.textContent = ITEMS[item].name;
      btn.appendChild(icon);
      btn.appendChild(label);
      btn.addEventListener('click', () => {
        state.held = state.held === item ? null : item;
        this.renderInventory();
      });
      this.invEl.appendChild(btn);
    }
  }

  setScene(name, spot) {
    state.scene = name;
    const start = spot || SCENES[name].wrenStart;
    this.wren.x = start.x;
    this.wren.y = start.y;
    this.wren.tx = start.x;
    this.wren.ty = start.y;
    this.wren.walking = false;
    this.wren.after = null;
  }

  // Send Wren walking; when she arrives, `after` runs. Walking and
  // using are one gesture, as they should be.
  walkTo(x, y, after) {
    this.wren.tx = x;
    this.wren.ty = y;
    this.wren.after = after || null;
    this.wren.walking = true;
    if (x !== this.wren.x) this.wren.face = x > this.wren.x ? 1 : -1;
  }

  tick(dt) {
    const w = this.wren;
    if (w.walking) {
      const dx = w.tx - w.x;
      const dy = w.ty - w.y;
      const dist = Math.hypot(dx, dy);
      const stepLen = 260 * dt;
      if (dist <= stepLen || dist < 2) {
        w.x = w.tx;
        w.y = w.ty;
        w.walking = false;
        const after = w.after;
        w.after = null;
        if (after) after();
      } else {
        w.x += (dx / dist) * stepLen;
        w.y += (dy / dist) * stepLen;
      }
    }
  }

  draw(time) {
    drawScene(this.ctx, state.scene, state, this.wren, time);
  }

  // Hover: name the thing under the pointer and change the cursor.
  pointerMove(x, y, view) {
    if (this.dialogue.busy || state.ended) {
      this.tipEl.style.display = 'none';
      view.style.cursor = 'default';
      return;
    }
    const hot = hotspotAt(state.scene, state, x, y);
    this.hover = hot;
    if (hot) {
      view.style.cursor = 'pointer';
      this.tipEl.textContent = state.held ? `Use ${ITEMS[state.held].name} on: ${hot.label}` : hot.label;
      const rect = view.getBoundingClientRect();
      this.tipEl.style.left = `${(x / 1280) * rect.width}px`;
      this.tipEl.style.top = `${(y / 800) * rect.height}px`;
      this.tipEl.style.display = 'block';
    } else {
      view.style.cursor = 'default';
      this.tipEl.style.display = 'none';
    }
  }

  click(x, y) {
    sfx.wakeAudio();
    if (state.ended) return;
    if (this.dialogue.busy) {
      this.dialogue.advance();
      return;
    }
    const hot = hotspotAt(state.scene, state, x, y);
    if (hot) {
      this.walkTo(hot.walkTo.x, hot.walkTo.y, () => this.interact(hot.id));
    } else {
      const floorY = SCENES[state.scene].floorY;
      this.walkTo(x, Math.max(floorY - 60, Math.min(floorY + 30, y + 60)), null);
    }
  }

  useItemOn(item, id) {
    // The whole "hold a thing, click its home" grammar, in one
    // place: each pairing either works or earns a line.
    if (id === 'gull' && item === 'fish') {
      this.say(TALKS.gullFed, () => this.renderInventory());
      return true;
    }
    if (id === 'door' && item === 'key') {
      sfx.unlock();
      setFlag('doorOpen');
      state.solved = Math.max(state.solved, 2);
      this.say([{ who: 'Wren', text: 'The key turns like it was oiled yesterday. Marta maintains everything, including escape routes.' }], () => {
        this.setScene('cottage');
        this.martaGreeting();
      });
      return true;
    }
    if (id === 'marta' && item === 'feather') {
      this.talkMarta();
      return true;
    }
    if (id === 'lamp' && item === 'oilcan') {
      if (flag('lampFilled')) {
        this.say(LINES.lampAlreadyFull);
      } else {
        setFlag('lampFilled');
        state.solved = Math.max(state.solved, 3);
        sfx.pickup();
        this.say(LINES.lampFilled);
      }
      return true;
    }
    if (id === 'lamp' && item === 'matches') {
      if (!flag('lampFilled')) {
        this.say(LINES.lampNeedsOil);
      } else {
        this.lightTheLamp();
      }
      return true;
    }
    // Pairings that earn their own refusal.
    if (id === 'gull') this.say(TALKS.gullWrongFood);
    else if (id === 'door') this.say(LINES.doorWrongItem);
    else if (id === 'lamp') this.say(LINES.lampWrongItem);
    else this.say(LINES.genericWrong);
    return false;
  }

  interact(id) {
    if (this.dialogue.busy || state.ended) return;
    if (state.held) {
      const item = state.held;
      state.held = null;
      this.renderInventory();
      this.useItemOn(item, id);
      return;
    }
    switch (id) {
      case 'feather':
        setFlag('tookFeather');
        give('feather');
        sfx.pickup();
        this.renderInventory();
        this.say(LINES.featherPickup);
        break;
      case 'crate':
        if (!flag('tookFish')) {
          setFlag('tookFish');
          give('fish');
          sfx.pickup();
          this.renderInventory();
          this.say(LINES.fishPickup);
        } else {
          this.say(LINES.crateEmpty);
        }
        break;
      case 'gull':
        if (flag('gullFed')) this.say(TALKS.gullAfter);
        else if (flag('metGull')) this.say(TALKS.gullAgain);
        else this.say(TALKS.gullFirst);
        break;
      case 'key':
        setFlag('tookKey');
        give('key');
        sfx.pickup();
        this.renderInventory();
        this.say(LINES.keyPickup);
        break;
      case 'door':
        if (flag('doorOpen')) {
          this.setScene('cottage');
          this.martaGreeting();
        } else {
          this.say(LINES.doorLocked);
        }
        break;
      case 'sea':
        sfx.waves();
        this.say(LINES.sea);
        break;
      case 'boat':
        this.say(LINES.boatFar);
        break;
      case 'tower':
        this.say(LINES.tower);
        break;
      case 'marta':
        this.talkMarta();
        break;
      case 'oilcan':
        setFlag('tookOil');
        give('oilcan');
        sfx.pickup();
        this.renderInventory();
        this.say(LINES.oilPickup);
        break;
      case 'shelf':
        this.say(TALKS.shelf);
        break;
      case 'stove':
        this.say(TALKS.stove);
        break;
      case 'stairs':
        this.say(LINES.stairsFirst, () => this.setScene('lamp'));
        break;
      case 'exitDoor':
        this.setScene('shore', { x: 575, y: 660 });
        break;
      case 'lamp':
        if (state.lampLit) this.say([{ who: 'Wren', text: 'Lit, turning, and entirely pleased with itself. As it should be.' }]);
        else if (!flag('lampFilled')) this.say(has('oilcan') ? LINES.lampOilInHand : LINES.lampNoOilYet);
        else this.say([{ who: 'Wren', text: 'Full of oil and waiting. All she needs is a match, struck brave.' }]);
        break;
      case 'downstairs':
        this.setScene('cottage');
        break;
      case 'window':
        if (state.lampLit) this.say([{ who: 'Wren', text: 'The beam goes round like a slow lighthouse heartbeat, and the boat answers it.' }]);
        else this.say(LINES.boatFar);
        break;
      default:
        break;
    }
  }

  // Marta's side of the story, with her memory intact: she knows
  // whether the gull has eaten, and whether Wren carries luck.
  talkMarta() {
    if (flag('matchesGiven')) {
      this.say(TALKS.martaAgain);
      return;
    }
    if (has('feather') && flag('metMarta')) {
      // Back again, charm in pocket: she checks, then pays up.
      this.say(TALKS.martaHasFeather, () => this.renderInventory());
    } else if (has('feather')) {
      const steps = [];
      for (const step of TALKS.martaFeather) {
        if (step.id === 'gullRemark') {
          if (flag('gullFed')) steps.push(...TALKS.gullRemark);
        } else {
          steps.push(step);
        }
      }
      this.say(steps, () => this.renderInventory());
    } else if (flag('metMarta')) {
      this.say([{ who: 'Marta', text: 'No feather, no matches, love. The shore keeps one — white, pretty, lucky. Mind the Captain.' }]);
    } else {
      this.say(TALKS.martaNoFeather);
    }
  }

  martaGreeting() {
    if (!flag('metMarta') && !flag('matchesGiven')) {
      // A beat to arrive, then she starts.
      this.say([{ who: 'Marta', text: 'Come in out of the dusk, then — oh. It is you, and it is urgent. I can tell by the hat.' }], () => this.talkMarta());
    }
  }

  lightTheLamp() {
    sfx.matchStrike();
    setFlag('lampLitFlag');
    state.lampLit = true;
    state.solved = 4;
    this.say([
      { who: 'Wren', text: 'Steady… steady… catch, you beautiful old—' },
      { fx: 'gullCry' },
      { who: 'Gullrock', text: 'The lamp catches. Light pours out over the water like the evening has been forgiven.' },
    ], () => this.ending());
  }

  ending() {
    state.ended = true;
    this.dialogue.settle('The light is lit — nothing left to do but watch it turn.');
    sfx.successChord();
    sfx.boatHorn();
    this.endTextEl.textContent = 'The beam sweeps out, the mail boat sounds her horn, and Gullrock is a lighthouse again. Marta is already putting the kettle on.';
    this.endEl.style.display = 'flex';
  }

  restart() {
    location.reload();
  }
}
