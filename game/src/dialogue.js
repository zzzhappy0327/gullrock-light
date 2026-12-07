// dialogue.js — the conversation runner. It walks a list of story
// steps, shows one line at a time in the bar, pauses on choices,
// and reports flag effects to a hook the engine supplies. It
// knows nothing about puzzles; it only turns pages.

export class Dialogue {
  constructor(bar, hooks) {
    this.whoEl = bar.querySelector('#who');
    this.lineEl = bar.querySelector('#line');
    this.choicesEl = bar.querySelector('#choices');
    this.hintEl = bar.querySelector('#hint');
    this.hooks = hooks; // { onFx(name), onEnd() }
    this.stack = [];
    this.current = null;
    this.active = false;
    this.waitingChoice = false;
  }

  get busy() {
    return this.active;
  }

  start(steps, onEnd) {
    this.stack = steps.slice();
    this.onEnd = onEnd || null;
    this.active = true;
    this.advance();
  }

  // Show the next step: a line waits for a click, an fx fires and
  // steps aside, a choice waits for its button.
  advance() {
    if (!this.active || this.waitingChoice) return;
    for (;;) {
      const step = this.stack.shift();
      if (step === undefined) {
        this.finish();
        return;
      }
      if (step.fx) {
        this.hooks.onFx(step.fx);
        continue;
      }
      if (step.choice) {
        this.showChoice(step.choice);
        return;
      }
      this.current = step;
      this.whoEl.textContent = step.who || '';
      this.lineEl.textContent = step.text || '';
      this.hintEl.textContent = 'Click to continue';
      return;
    }
  }

  showChoice(options) {
    this.waitingChoice = true;
    this.current = null;
    this.whoEl.textContent = 'Wren';
    this.lineEl.textContent = 'What should she say?';
    this.hintEl.textContent = 'Choose a reply';
    this.choicesEl.innerHTML = '';
    this.choicesEl.style.display = 'flex';
    for (const option of options) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice';
      btn.textContent = option.label;
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        this.waitingChoice = false;
        this.choicesEl.style.display = 'none';
        this.choicesEl.innerHTML = '';
        this.stack = option.steps.concat(this.stack);
        this.advance();
      });
      this.choicesEl.appendChild(btn);
    }
  }

  // Park the bar in its resting state: no speaker, no line, no
  // choices, and a hint the caller chooses. Used when the game
  // ends, so no stale "Click to continue" is left haunting an
  // empty bar.
  settle(hintText) {
    this.active = false;
    this.waitingChoice = false;
    this.current = null;
    this.stack = [];
    this.onEnd = null;
    this.whoEl.textContent = '';
    this.lineEl.textContent = '';
    this.choicesEl.style.display = 'none';
    this.choicesEl.innerHTML = '';
    this.hintEl.textContent = hintText;
  }

  finish() {
    this.active = false;
    this.current = null;
    this.whoEl.textContent = '';
    this.lineEl.textContent = '';
    this.hintEl.textContent = 'Click the scene — glowing things can be used';
    const done = this.onEnd;
    this.onEnd = null;
    if (done) done();
  }
}
