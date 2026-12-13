import {
  TICKS_PER_CLOCK,
  TICKS_PER_HOUR,
  angleBetweenHands,
  findMatchingTimes,
  formatTime,
  isWholeSecond,
  toTicks
} from './angles';
import { CLOCK_FONT, drawClockFace } from './clock-face';

(function() {

  interface clock {
    ctx: CanvasRenderingContext2D,
    // the time it's showing, which is in between two times while the hands move
    ticks: number,
    animation: number
  }

  const SWEEP_MILLISECONDS: number = 450;
  const reducedMotion: MediaQueryList = window.matchMedia('(prefers-reduced-motion: reduce)');

  // clock on the left that is controlled by the time inputs
  const leftClock: clock = getClock('.left-clock .canvas');

  // clock on the right that shows the other times with the same angle
  const rightClock: clock = getClock('.right-clock .canvas');

  // the hour, minute, and second number inputs
  const hour: HTMLInputElement = find('#hour');
  const minute: HTMLInputElement = find('#minute');
  const second: HTMLInputElement = find('#second');

  // the angle that both clocks share
  const angleText: HTMLElement = find('.angle');
  const longWayText: HTMLElement = find('.long-way-angle');

  // shows the matching times, and steps through them
  const matchTime: HTMLElement = find('.match-time');
  const matchStatus: HTMLElement = find('.match-status');
  const timeline: HTMLElement = find('.timeline');
  const track: HTMLElement = find('.track');
  const earlier: HTMLButtonElement = find('.earlier');
  const later: HTMLButtonElement = find('.later');
  const showAll: HTMLButtonElement = find('.show-all');

  // the time from the inputs, the times that form the
  // same angle, and which of them we are showing
  let yourTime: number = 0;
  let matches: number[] = [];
  let currentMatch: number = 0;

  // only one matching time is shown until someone asks for the rest
  let showingAll: boolean = false;

  // the last valid number from each input, so the clocks
  // keep their time while someone clears a box to type
  const validValues: Map<HTMLInputElement, number> = new Map();

  for (const input of [hour, minute, second]) {
    readInput(input);
    showValue(input);

    // redraw the clocks whenever one of the inputs changes
    input.addEventListener("input", function(evt) {
      readInput(input);
      draw();

      // the arrows drop the leading zero, so put it back right away. Leave
      // the number alone while they are typing, as they may not be finished
      const isTyping: boolean = evt instanceof InputEvent && evt.inputType !== 'insertReplacementText';
      if (!isTyping) {
        tidyInput(input);
      }
    });

    // once they finish typing, show the number we actually used
    input.addEventListener("change", function() {
      tidyInput(input);
    });

    // select the old number when they click into an input, so typing replaces it
    // ( browsers already do this when tabbing into an input )
    input.addEventListener("pointerdown", function() {
      if (document.activeElement === input) {
        return;
      }

      // an input remembers its selection from last time, and clicking on selected
      // text clears the selection. Setting the value again makes it forget
      const value: string = input.value;
      input.value = '';
      input.value = value;

      input.addEventListener("click", function() {
        input.select();
      }, { once: true });
    });
  }

  earlier.addEventListener("click", function() {
    showMatch(currentMatch - 1);
  });
  later.addEventListener("click", function() {
    showMatch(currentMatch + 1);
  });
  showAll.addEventListener("click", function() {
    showingAll = !showingAll;
    showMatch(0);
  });

  // render the initial clocks, and again once the font for the numbers is ready
  draw();
  document.fonts.load(CLOCK_FONT).then(function() {
    drawClockFace(leftClock.ctx, leftClock.ticks);
    drawClockFace(rightClock.ctx, rightClock.ticks);
  });

  function find<T extends HTMLElement>(selector: string): T {
    return <T>document.querySelector(selector);
  }

  function getClock(selector: string): clock {
    const canvas: HTMLCanvasElement = find(selector);
    const ctx: CanvasRenderingContext2D = canvas.getContext("2d")!;

    // moves the circle origin to the center of the
    // canvas, so we get to see the whole clock
    ctx.translate(canvas.width / 2, canvas.height / 2);

    return { ctx: ctx, ticks: NaN, animation: 0 };
  }

  function readInput(input: HTMLInputElement): void {
    // empty, or not a number
    if (input.value === '') {
      return;
    }

    // use the nearest whole number that is allowed
    const value: number = Math.trunc(Number(input.value));
    validValues.set(input, Math.min(Math.max(value, Number(input.min)), Number(input.max)));
  }

  function tidyInput(input: HTMLInputElement): void {
    showValue(input);

    // still using it, e.g. clicking the arrows, so
    // keep it selected for typing to replace it
    if (document.activeElement === input) {
      input.select();
    }
  }

  // minutes and seconds always have two digits, like on a digital clock
  function showValue(input: HTMLInputElement): void {
    input.value = String(validValues.get(input)).padStart(input === hour ? 1 : 2, '0');
  }

  function draw(): void {
    yourTime = toTicks(validValues.get(hour)!, validValues.get(minute)!, validValues.get(second)!);
    setClock(leftClock, yourTime);

    const angle: number = angleBetweenHands(yourTime);
    angleText.textContent = formatAngle(Math.min(angle, 360 - angle));
    longWayText.textContent = formatAngle(Math.max(angle, 360 - angle));

    matches = findMatchingTimes(yourTime);

    // start with the only match that falls on a whole second. Zero and 180
    // degrees don't have one, so start with the next time the angle occurs
    let firstMatch: number = matches.findIndex(isWholeSecond);
    if (firstMatch === -1) {
      firstMatch = matches.findIndex(function(match) {
        return match > yourTime;
      });
    }
    matches = matches.slice(firstMatch).concat(matches.slice(0, firstMatch));

    drawTrack();
    showMatch(0);
  }

  // a 12 hour timeline, with a mark for every time that forms this angle
  function drawTrack(): void {
    track.replaceChildren();

    for (let i: number = 0; i <= 12; i++) {
      addToTrack('span', 'track-hour', i * TICKS_PER_HOUR).textContent = String(i || 12);
    }

    addToTrack('span', 'track-you', yourTime).title = 'Your time, ' + formatTime(yourTime);

    matches.forEach(function(match, index) {
      const button: HTMLElement = addToTrack('button', 'track-match', match);
      button.setAttribute('type', 'button');
      button.setAttribute('aria-label', formatTime(match));
      button.title = formatTime(match);
      button.addEventListener("click", function() {
        showMatch(index);
      });
    });
  }

  function addToTrack(tag: string, className: string, ticks: number): HTMLElement {
    const element: HTMLElement = document.createElement(tag);
    element.className = className;
    element.style.setProperty('--position', ticks / TICKS_PER_CLOCK * 100 + '%');
    track.appendChild(element);
    return element;
  }

  // shows a matching time on the clock on the right
  function showMatch(index: number): void {
    // wrap around at either end
    currentMatch = (index + matches.length) % matches.length;

    const match: number = matches[currentMatch];
    setClock(rightClock, match);
    matchTime.textContent = formatTime(match);

    track.querySelectorAll('.track-match').forEach(function(button, i) {
      button.setAttribute('aria-current', String(i === currentMatch));
    });

    matchStatus.textContent = isWholeSecond(match) ?
      'It’s the mirror image of your time, and the only other match on a whole second.' :
      'No other whole second makes this angle, so this is the next time it happens.';

    matchStatus.hidden = showingAll;
    timeline.hidden = !showingAll;
    showAll.textContent = showingAll ? 'Show one' : 'Show all ' + matches.length + ' matches';
    showAll.setAttribute('aria-expanded', String(showingAll));
  }

  // sweeps the hands around to a new time
  function setClock(clock: clock, ticks: number): void {
    cancelAnimationFrame(clock.animation);

    // nothing to sweep from when the page loads
    if (Number.isNaN(clock.ticks) || reducedMotion.matches) {
      clock.ticks = ticks;
      drawClockFace(clock.ctx, ticks);
      return;
    }

    const from: number = clock.ticks;
    const started: number = performance.now();

    // whichever way around the clock is shorter
    let distance: number = ticks - from;
    if (Math.abs(distance) > TICKS_PER_CLOCK / 2) {
      distance -= Math.sign(distance) * TICKS_PER_CLOCK;
    }

    function step(now: number): void {
      const progress: number = Math.min(Math.max((now - started) / SWEEP_MILLISECONDS, 0), 1);
      const eased: number = 1 - Math.pow(1 - progress, 3);

      // finish on the exact time
      clock.ticks = (progress === 1) ? ticks : (from + distance * eased + TICKS_PER_CLOCK) % TICKS_PER_CLOCK;
      drawClockFace(clock.ctx, clock.ticks);

      if (progress < 1) {
        clock.animation = requestAnimationFrame(step);
      }
    }

    clock.animation = requestAnimationFrame(step);
  }

  // e.g. 7.5° or 82.4917°
  function formatAngle(degrees: number): string {
    return Number(degrees.toFixed(4)) + '°';
  }
})();
