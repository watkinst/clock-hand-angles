// The minute hand gains 11/120 of a degree on the hour hand every second, so
// in 1/11th of a second it gains exactly 1/120th of a degree. Counting time in
// elevenths of a second ( ticks ) keeps every matching time a whole number, so
// there are no rounding errors and no need for a tolerance.
export const TICKS_PER_SECOND: number = 11;
export const TICKS_PER_MINUTE: number = TICKS_PER_SECOND * 60;
export const TICKS_PER_HOUR: number = TICKS_PER_MINUTE * 60;
export const TICKS_PER_CLOCK: number = TICKS_PER_HOUR * 12;

const TICKS_PER_DEGREE: number = 120;

// the minute hand laps the hour hand 11 times every 12 hours
const TICKS_PER_LAP: number = TICKS_PER_DEGREE * 360;

// ticks since 12:00:00
export function toTicks(hours: number, minutes: number, seconds: number): number {
  const ticks: number = Math.trunc(hours * 3600 + minutes * 60 + seconds) * TICKS_PER_SECOND;

  // wrap around the clock, so we always end up between 12:00:00 and 11:59:59
  return ((ticks % TICKS_PER_CLOCK) + TICKS_PER_CLOCK) % TICKS_PER_CLOCK;
}

export function isWholeSecond(ticks: number): boolean {
  return ticks % TICKS_PER_SECOND === 0;
}

// degrees, clockwise, from the hour hand to the minute hand
export function angleBetweenHands(ticks: number): number {
  return (ticks % TICKS_PER_LAP) / TICKS_PER_DEGREE;
}

// every other time that forms the same angle, in clock order from 12:00:00
export function findMatchingTimes(ticks: number): number[] {
  const ahead: number = ticks % TICKS_PER_LAP;
  const behind: number = (TICKS_PER_LAP - ahead) % TICKS_PER_LAP;

  // the angle forms twice per lap, once with the minute hand ahead and once
  // with it behind, except for 0 and 180 degrees where those are the same time
  const offsets: number[] = (ahead === behind) ? [ahead] : [Math.min(ahead, behind), Math.max(ahead, behind)];
  const matches: number[] = [];

  for (let lap: number = 0; lap < TICKS_PER_CLOCK; lap += TICKS_PER_LAP) {
    for (const offset of offsets) {
      if (lap + offset !== ticks) {
        matches.push(lap + offset);
      }
    }
  }

  return matches;
}

// e.g. 3:15:00 or 12:16:21.818
export function formatTime(ticks: number): string {
  const hours: number = Math.floor(ticks / TICKS_PER_HOUR) || 12;
  const minutes: number = Math.floor((ticks % TICKS_PER_HOUR) / TICKS_PER_MINUTE);
  const seconds: number = (ticks % TICKS_PER_MINUTE) / TICKS_PER_SECOND;
  const secondsText: string = isWholeSecond(ticks) ? seconds.toString().padStart(2, '0') : seconds.toFixed(3).padStart(6, '0');

  return hours + ':' + minutes.toString().padStart(2, '0') + ':' + secondsText;
}
