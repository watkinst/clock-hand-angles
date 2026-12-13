import {
  TICKS_PER_CLOCK,
  TICKS_PER_HOUR,
  TICKS_PER_MINUTE,
  angleBetweenHands,
  findMatchingTimes,
  formatTime,
  isWholeSecond,
  toTicks
} from './angles';

(function() {

  interface clockPanel {
    ctx: CanvasRenderingContext2D,
    angle: HTMLElement,
    clockwise: HTMLElement,
    counterclockwise: HTMLElement,
    time: HTMLElement
  }

  // clock on the left that is controlled by the time inputs
  const leftClock: clockPanel = getClockPanel('.left-clock');

  // clock on the right that shows the other times with the same angle
  const rightClock: clockPanel = getClockPanel('.right-clock');

  // the hour, minute, and second number inputs
  const hour: HTMLInputElement = <HTMLInputElement>document.querySelector('#hour');
  const minute: HTMLInputElement = <HTMLInputElement>document.querySelector('#minute');
  const second: HTMLInputElement = <HTMLInputElement>document.querySelector('#second');

  // steps through the matching times
  const matchStatus: HTMLElement = <HTMLElement>document.querySelector('.match-status');
  const earlier: HTMLButtonElement = <HTMLButtonElement>document.querySelector('.earlier');
  const later: HTMLButtonElement = <HTMLButtonElement>document.querySelector('.later');
  const showAll: HTMLButtonElement = <HTMLButtonElement>document.querySelector('.show-all');

  // slightly shrink the radius to allow for some
  // padding between the clock and the canvas edge
  const radius: number = leftClock.ctx.canvas.height / 2 * 0.90;

  // times that form the same angle as the clock on
  // the left, and which of them we are showing
  let matches: number[] = [];
  let currentMatch: number = 0;

  // only one matching time is shown until someone asks for the rest
  let showingAll: boolean = false;

  // the last valid number from each input, so the clocks
  // keep their time while someone clears a box to type
  const validValues: Map<HTMLInputElement, number> = new Map();

  for (const input of [hour, minute, second]) {
    readInput(input);

    // redraw the clocks whenever one of the inputs changes
    input.addEventListener("input", function() {
      readInput(input);
      draw();
    });

    // once they finish typing, show the number we actually used
    input.addEventListener("change", function() {
      input.value = String(validValues.get(input));
    });

    // so typing replaces the old number
    // ( browsers already do this when tabbing into an input )
    input.addEventListener("click", function() {
      input.select();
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

  // render the initial clocks
  draw();

  function getClockPanel(selector: string): clockPanel {
    const panel: HTMLElement = <HTMLElement>document.querySelector(selector);
    const canvas: HTMLCanvasElement = <HTMLCanvasElement>panel.querySelector('.canvas');
    const ctx: CanvasRenderingContext2D = canvas.getContext("2d")!;

    // moves the circle origin to the center of the
    // canvas, so we get to see the whole clock
    ctx.translate(canvas.width / 2, canvas.height / 2);

    return {
      ctx: ctx,
      angle: <HTMLElement>panel.querySelector('.angle'),
      clockwise: <HTMLElement>panel.querySelector('.clockwise'),
      counterclockwise: <HTMLElement>panel.querySelector('.counterclockwise'),
      time: <HTMLElement>panel.querySelector('.time')
    };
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

  function draw(): void {
    const ticks: number = toTicks(validValues.get(hour)!, validValues.get(minute)!, validValues.get(second)!);

    drawClock(leftClock, ticks);
    matches = findMatchingTimes(ticks);

    // start with the only match that falls on a whole second. Zero and 180
    // degrees don't have one, so start with the next time the angle occurs
    let firstMatch: number = matches.findIndex(isWholeSecond);
    if (firstMatch === -1) {
      firstMatch = matches.findIndex(function(match) {
        return match > ticks;
      });
    }
    matches = matches.slice(firstMatch).concat(matches.slice(0, firstMatch));

    showMatch(0);
  }

  // draws a matching time on the clock on the right
  function showMatch(index: number): void {
    // wrap around at either end
    currentMatch = (index + matches.length) % matches.length;

    const match: number = matches[currentMatch];
    drawClock(rightClock, match);

    if (showingAll) {
      matchStatus.textContent = (currentMatch + 1) + ' of ' + matches.length;
    } else if (isWholeSecond(match)) {
      matchStatus.textContent = 'The only other time on a whole second';
    } else {
      matchStatus.textContent = 'The next time this angle happens';
    }

    earlier.hidden = !showingAll;
    later.hidden = !showingAll;
    showAll.textContent = showingAll ? 'Show one' : 'Show all ' + matches.length + ' times';
    showAll.setAttribute('aria-expanded', String(showingAll));
  }

  // e.g. 7.5° or 82.4917°
  function formatAngle(degrees: number): string {
    return Number(degrees.toFixed(4)) + '°';
  }

  function drawClock(clock: clockPanel, ticks: number): void {
    const ctx: CanvasRenderingContext2D = clock.ctx;
    const canvas: HTMLCanvasElement = ctx.canvas;
    const angle: number = angleBetweenHands(ticks);

    // remove the prior clock
    ctx.clearRect(-canvas.width / 2, -canvas.height / 2, canvas.width, canvas.height);

    // so line styles don't carry over into the next clock we draw
    ctx.save();

    drawFace(ctx, radius);
    drawDegreeNumbers(ctx, radius, false);
    drawDegreeNumbers(ctx, radius, true);
    drawDegreeMarkers(ctx, radius);
    drawTimeNumbers(ctx, radius);
    drawTime(ctx, radius, ticks);
    drawAngles(ctx, radius, ticks);

    ctx.restore();

    // from the hour hand to the minute hand, in either direction
    clock.clockwise.textContent = formatAngle(angle) + ' clockwise';
    clock.counterclockwise.textContent = formatAngle(360 - angle) + ' counterclockwise';
    clock.angle.textContent = formatAngle(Math.min(angle, 360 - angle));
    clock.time.textContent = formatTime(ticks);
  }

  function drawFace(ctx: CanvasRenderingContext2D, radius: number): void {
    ctx.beginPath();

    // Parameter          Description
    // x                  The x-coordinate of the center of the circle
    // y                  The y-coordinate of the center of the circle
    // r                  The radius of the circle
    // sAngle             The starting angle, in radians (0 is at the 3 o'clock
    //                    position of the arc's circle, just like on a unit circle)
    // eAngle             The ending angle, in radians
    // counterclockwise   Optional. Specifies whether the drawing should be
    //                    counterclockwise or clockwise. False is default, and
    //                    indicates clockwise, while true indicates counter-clockwise.
    ctx.arc(0, 0, radius, 0, 2*Math.PI);

    // clock face color
    ctx.fillStyle = 'white';

    // fills the clock face
    // with the above color
    ctx.fill();

    // draws the outside ring of the clock
    const grad: CanvasGradient = ctx.createRadialGradient(0,0,radius*0.95, 0,0,radius*1.05);
    grad.addColorStop(0, '#333');
    grad.addColorStop(0.5, 'white');
    grad.addColorStop(1, '#333');
    ctx.strokeStyle = grad;
    ctx.lineWidth = radius*0.1;
    ctx.stroke();
    ctx.beginPath();

    // draws the center dot on the clock
    ctx.arc(0, 0, radius*0.05, 0, 2*Math.PI);
    ctx.fillStyle = '#333';
    ctx.fill();
  }

  function drawDegreeNumbers(ctx: CanvasRenderingContext2D, radius: number, reverse: boolean): void {
    let ang: number = 0;

    ctx.font = radius*0.04 + "px arial";
    ctx.textBaseline="middle";
    ctx.textAlign="center";

    // so we start at 3 o'clock
    // and move clockwise
    ctx.rotate(Math.PI/2);

    if (reverse) {
      for(let num: number = 0; num < 36; num++){
        ang = num * Math.PI/18;
        ctx.fillStyle = 'red';
        ctx.rotate(ang);
        ctx.translate(0, -radius*0.58);
        ctx.fillText((num*10).toString(), 0, 0);
        ctx.translate(0, radius*0.58);
        ctx.rotate(-ang);
      }
    } else {
      for(let num: number = 36; num > 0; num--){
        ang = num * -Math.PI/18;
        ctx.fillStyle = 'blue';
        ctx.rotate(ang);
        ctx.translate(0, -radius*0.68);
        ctx.fillText((num*10).toString(), 0, 0);
        ctx.translate(0, radius*0.68);
        ctx.rotate(-ang);
      }
    }

    ctx.rotate(-Math.PI/2);
  }

  function drawDegreeMarkers(ctx: CanvasRenderingContext2D, radius: number): void {
    let ang: number = 0;

    // so we start at 3 o'clock
    ctx.rotate(Math.PI/2);

    for(let num = 0; num < 360; num++) {
      ang = num * Math.PI/180;
      ctx.lineWidth = 1;
      ctx.fillStyle = 'black';
      ctx.rotate(ang);

      ctx.beginPath();

      if (num === 0 || num % 5 === 0) {
        ctx.moveTo(0, -radius*0.71);
        ctx.lineTo(0, -radius*.76);
        ctx.stroke();
      } else {
        ctx.moveTo(0, -radius*0.73);
        ctx.lineTo(0, -radius*.76);
        ctx.stroke();
      }

      ctx.moveTo(0,0);
      ctx.rotate(-ang);
    }

    ctx.rotate(-Math.PI/2);
  }

  function drawTimeNumbers(ctx: CanvasRenderingContext2D, radius: number): void {
    let ang: number = 0;

    ctx.font = radius*0.13 + "px arial";
    ctx.textBaseline="middle";
    ctx.textAlign="center";
    for(let num: number = 1; num < 13; num++){
      ang = num * Math.PI / 6;
      ctx.fillStyle = 'black';
      ctx.rotate(ang);
      ctx.translate(0, -radius*0.85);       // we are rotating the canvas
      ctx.rotate(-ang);                     // here to make the clock
      ctx.fillText(num.toString(), 0, 0);   // numbers straight up and down
      ctx.rotate(ang);
      ctx.translate(0, radius*0.85);
      ctx.rotate(-ang);
    }
  }

  function drawTime(ctx: CanvasRenderingContext2D, radius: number, ticks: number): void {
    drawHand(ctx, handPosition(ticks, TICKS_PER_CLOCK), radius*0.71, radius*0.03);
    drawHand(ctx, handPosition(ticks, TICKS_PER_HOUR), radius*0.8, radius*0.03);
    drawHand(ctx, handPosition(ticks, TICKS_PER_MINUTE), radius*0.9, radius*0.01);
  }

  // radians, clockwise from 12 o'clock, for a hand
  // that goes around once every ticksPerTurn
  function handPosition(ticks: number, ticksPerTurn: number): number {
    return (ticks % ticksPerTurn) / ticksPerTurn * 2*Math.PI;
  }

  // draw each clock hand
  function drawHand(ctx: CanvasRenderingContext2D, pos: number, length: number, width: number): void {
    ctx.beginPath();
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(0,0,0,0.3)";
    ctx.moveTo(0,0);
    ctx.rotate(pos);
    ctx.lineTo(0, -length); // negative length because the context has been rotated
    ctx.stroke();
    ctx.rotate(-pos);
  }

  // draw the angle between the hour and minute hand
  function drawAngles(ctx: CanvasRenderingContext2D, radius: number, ticks: number): void {
    const hourPosition: number = handPosition(ticks, TICKS_PER_CLOCK);
    const minutePosition: number = handPosition(ticks, TICKS_PER_HOUR);
    const angle: number = angleBetweenHands(ticks) * Math.PI/180;

    // so we start at 12 o'clock
    ctx.rotate(-Math.PI/2);

    // inner angle
    ctx.beginPath();
    ctx.arc(0, 0, radius*0.55, minutePosition, minutePosition + 2*Math.PI - angle);
    ctx.strokeStyle = 'red';
    ctx.stroke();

    // outer angle, as a full circle when the hands overlap
    // so there are still angle lines to see on page load
    ctx.beginPath();
    ctx.arc(0, 0, radius*0.65, hourPosition, hourPosition + (angle || 2*Math.PI));
    ctx.strokeStyle = 'blue';
    ctx.stroke();

    ctx.rotate(Math.PI/2);
  }
})();
