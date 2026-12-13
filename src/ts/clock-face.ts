import {
  TICKS_PER_CLOCK,
  TICKS_PER_HOUR,
  TICKS_PER_MINUTE,
  angleBetweenHands
} from './angles';

const COLORS = {
  faceCenter: '#1a3158',
  faceEdge: '#10203a',
  numbers: '#f4f7fb',
  marks: '#a9b8ce',
  hands: '#f4f7fb',
  secondHand: '#a9b8ce',
  angle: '#fbbf24',
  angleCenter: '#3b2c1c',
  angleEdge: '#8a5a12',
  longWay: '#5eead4'
};

export const CLOCK_FONT: string = '500 16px Jost';

// Every size below is a fraction of the radius, so
// the clock looks the same whatever size it's drawn at.
// Expects the origin to be at the center of the canvas.
export function drawClockFace(ctx: CanvasRenderingContext2D, ticks: number): void {
  const canvas: HTMLCanvasElement = ctx.canvas;

  // slightly shrink the radius to allow for some
  // padding between the clock and the canvas edge
  const radius: number = canvas.height / 2 * 0.97;

  // remove the prior clock
  ctx.clearRect(-canvas.width / 2, -canvas.height / 2, canvas.width, canvas.height);

  // so line styles don't carry over into the next clock we draw
  ctx.save();
  ctx.lineCap = 'round';

  drawFace(ctx, radius);
  drawAngle(ctx, radius, ticks);
  drawMarks(ctx, radius);
  drawNumbers(ctx, radius);
  drawHands(ctx, radius, ticks);

  ctx.restore();
}

// radians, clockwise from 12 o'clock, for a hand
// that goes around once every ticksPerTurn
function handPosition(ticks: number, ticksPerTurn: number): number {
  return (ticks % ticksPerTurn) / ticksPerTurn * 2*Math.PI;
}

function drawFace(ctx: CanvasRenderingContext2D, radius: number): void {
  const gradient: CanvasGradient = ctx.createRadialGradient(0, -radius*0.3, 0, 0, 0, radius);
  gradient.addColorStop(0, COLORS.faceCenter);
  gradient.addColorStop(1, COLORS.faceEdge);

  ctx.beginPath();
  ctx.arc(0, 0, radius*0.98, 0, 2*Math.PI);
  ctx.fillStyle = gradient;
  ctx.fill();
}

// a mark for every minute, with a longer one at each hour
function drawMarks(ctx: CanvasRenderingContext2D, radius: number): void {
  ctx.strokeStyle = COLORS.marks;

  for (let minute: number = 0; minute < 60; minute++) {
    const isHour: boolean = minute % 5 === 0;

    ctx.save();
    ctx.rotate(minute * Math.PI/30);
    ctx.globalAlpha = isHour ? 1 : 0.45;
    ctx.lineWidth = radius * (isHour ? 0.018 : 0.009);
    ctx.beginPath();
    ctx.moveTo(0, -radius*0.91);
    ctx.lineTo(0, -radius * (isHour ? 0.86 : 0.885));
    ctx.stroke();
    ctx.restore();
  }
}

function drawNumbers(ctx: CanvasRenderingContext2D, radius: number): void {
  ctx.fillStyle = COLORS.numbers;
  ctx.font = '500 ' + radius*0.15 + 'px Jost, "Helvetica Neue", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let hour: number = 1; hour <= 12; hour++) {
    const position: number = hour * Math.PI/6;
    ctx.fillText(hour.toString(), Math.sin(position) * radius*0.74, -Math.cos(position) * radius*0.74);
  }
}

// lights up the part of the clock between the hour and minute hands. The rim
// shows the same angle, and the long way around between the hands
function drawAngle(ctx: CanvasRenderingContext2D, radius: number, ticks: number): void {
  const rimWidth: number = radius*0.045;
  const rimRadius: number = radius - rimWidth/2;
  const angle: number = angleBetweenHands(ticks) * Math.PI/180;

  // canvas angles start at 3 o'clock, ours start at 12
  const hourPosition: number = handPosition(ticks, TICKS_PER_CLOCK) - Math.PI/2;
  const minutePosition: number = handPosition(ticks, TICKS_PER_HOUR) - Math.PI/2;

  // clockwise from whichever hand makes it the smaller angle
  const start: number = (angle <= Math.PI) ? hourPosition : minutePosition;
  const size: number = Math.min(angle, 2*Math.PI - angle);

  const gradient: CanvasGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, rimRadius);
  gradient.addColorStop(0, COLORS.angleCenter);
  gradient.addColorStop(1, COLORS.angleEdge);

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, rimRadius, start, start + size);
  ctx.closePath();
  ctx.fillStyle = gradient;
  ctx.fill();

  ctx.save();
  ctx.lineCap = 'butt';
  ctx.lineWidth = rimWidth;

  ctx.beginPath();
  ctx.arc(0, 0, rimRadius, 0, 2*Math.PI);
  ctx.strokeStyle = COLORS.longWay;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, rimRadius, start, start + size);
  ctx.strokeStyle = COLORS.angle;
  ctx.stroke();
  ctx.restore();
}

function drawHands(ctx: CanvasRenderingContext2D, radius: number, ticks: number): void {
  // a soft shadow lifts the hands off the face
  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = radius*0.03;
  ctx.shadowOffsetY = radius*0.012;

  ctx.strokeStyle = COLORS.hands;
  drawHand(ctx, handPosition(ticks, TICKS_PER_CLOCK), 0, radius*0.42, radius*0.055);
  drawHand(ctx, handPosition(ticks, TICKS_PER_HOUR), 0, radius*0.63, radius*0.032);

  ctx.strokeStyle = COLORS.secondHand;
  drawHand(ctx, handPosition(ticks, TICKS_PER_MINUTE), radius*0.14, radius*0.86, radius*0.011);

  // center cap
  ctx.beginPath();
  ctx.arc(0, 0, radius*0.055, 0, 2*Math.PI);
  ctx.fillStyle = COLORS.hands;
  ctx.fill();
}

// tail is how far the hand sticks out behind the center
function drawHand(ctx: CanvasRenderingContext2D, position: number, tail: number, length: number, width: number): void {
  ctx.beginPath();
  ctx.moveTo(-Math.sin(position) * tail, Math.cos(position) * tail);
  ctx.lineTo(Math.sin(position) * length, -Math.cos(position) * length);
  ctx.lineWidth = width;
  ctx.stroke();
}
