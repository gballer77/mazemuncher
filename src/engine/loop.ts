import { FIXED_DT_MS, MAX_CATCH_UP_STEPS } from '../constants';

export type UpdateFn = (dtMs: number) => void;
export type RenderFn = (alpha: number) => void;

export type LoopHandle = {
  stop: () => void;
};

export type LoopOptions = {
  update: UpdateFn;
  render: RenderFn;
  now?: () => number;
  requestFrame?: (cb: (t: number) => void) => number;
  cancelFrame?: (handle: number) => void;
};

export function startLoop(opts: LoopOptions): LoopHandle {
  const now = opts.now ?? (() => performance.now());
  const requestFrame =
    opts.requestFrame ?? ((cb): number => requestAnimationFrame(cb));
  const cancelFrame =
    opts.cancelFrame ?? ((handle): void => cancelAnimationFrame(handle));

  let last = now();
  let accumulator = 0;
  let running = true;
  let rafHandle = 0;

  const frame = (): void => {
    if (!running) return;

    const t = now();
    const delta = Math.min(t - last, 250);
    last = t;
    accumulator += delta;

    let steps = 0;
    while (accumulator >= FIXED_DT_MS && steps < MAX_CATCH_UP_STEPS) {
      opts.update(FIXED_DT_MS);
      accumulator -= FIXED_DT_MS;
      steps += 1;
    }

    if (steps >= MAX_CATCH_UP_STEPS && accumulator > FIXED_DT_MS) {
      accumulator = 0;
    }

    const alpha = accumulator / FIXED_DT_MS;
    opts.render(alpha);

    rafHandle = requestFrame(frame);
  };

  rafHandle = requestFrame(frame);

  return {
    stop: (): void => {
      running = false;
      cancelFrame(rafHandle);
    },
  };
}

export function stepLoopFixed(
  state: { accumulator: number; last: number },
  nowMs: number,
  update: UpdateFn,
): number {
  const delta = Math.min(nowMs - state.last, 250);
  state.last = nowMs;
  state.accumulator += delta;
  let steps = 0;
  while (state.accumulator >= FIXED_DT_MS && steps < MAX_CATCH_UP_STEPS) {
    update(FIXED_DT_MS);
    state.accumulator -= FIXED_DT_MS;
    steps += 1;
  }
  if (steps >= MAX_CATCH_UP_STEPS && state.accumulator > FIXED_DT_MS) {
    state.accumulator = 0;
  }
  return steps;
}
