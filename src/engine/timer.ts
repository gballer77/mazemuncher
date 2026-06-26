export type Timer = {
  framesRemaining: number;
  done: boolean;
};

export function startTimer(frames: number): Timer {
  return { framesRemaining: Math.max(0, frames), done: frames <= 0 };
}

export function tickTimer(timer: Timer): Timer {
  if (timer.done) return timer;
  const next = timer.framesRemaining - 1;
  return next <= 0
    ? { framesRemaining: 0, done: true }
    : { framesRemaining: next, done: false };
}

export function resetTimer(_timer: Timer, frames: number): Timer {
  return startTimer(frames);
}
