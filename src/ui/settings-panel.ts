import type { Difficulty } from '../types';

export type SettingsPanelValues = {
  volume: number;
  mute: boolean;
  colorBlindPalette: boolean;
  reducedMotion: boolean;
  difficulty: Difficulty;
  selectedMazeId: string;
  speedrunEnabled: boolean;
  mazeOptions: Array<{ id: string; label: string }>;
  bestScore: number;
  bestSpeedrunTime: string;
};

export type SettingsPanelCallbacks = {
  onChange: (values: Partial<SettingsPanelValues>) => void;
  onReset: () => void;
  onClose: () => void;
};

export type SettingsPanel = {
  open: (values: SettingsPanelValues) => void;
  close: () => void;
  sync: (values: SettingsPanelValues) => void;
  element: HTMLDivElement;
  isOpen: () => boolean;
};

const PANEL_STYLE = `
.settings-panel {
  position: absolute;
  inset: 0;
  background: rgba(10, 10, 15, 0.9);
  color: var(--color-bone);
  font-family: var(--font-display);
  display: none;
  z-index: 15;
  padding: 16px;
  font-size: 8px;
  flex-direction: column;
  gap: 8px;
  overflow: auto;
}
.settings-panel.open { display: flex; }
.settings-panel h2 { font-size: 12px; color: var(--color-cyan); margin: 0 0 4px; }
.settings-panel label { display: flex; align-items: center; justify-content: space-between; gap: 8px; line-height: 12px; }
.settings-panel input[type=range] { width: 60%; accent-color: var(--color-cyan); }
.settings-panel select { font-family: var(--font-display); font-size: 8px; background: var(--color-void); color: var(--color-bone); border: 1px solid var(--color-cyan); padding: 2px 4px; }
.settings-panel button { font-family: var(--font-display); font-size: 8px; background: transparent; color: var(--color-cyan); border: 1px solid var(--color-cyan); padding: 6px 8px; cursor: pointer; }
.settings-panel button.danger { color: var(--color-red); border-color: var(--color-red); }
.settings-panel .row { display: flex; gap: 8px; justify-content: space-between; }
`;

function injectStyles(): void {
  if (document.getElementById('settings-panel-style')) return;
  const style = document.createElement('style');
  style.id = 'settings-panel-style';
  style.textContent = PANEL_STYLE;
  document.head.appendChild(style);
}

export function createSettingsPanel(
  container: HTMLElement,
  cbs: SettingsPanelCallbacks,
): SettingsPanel {
  injectStyles();
  const panel = document.createElement('div');
  panel.className = 'settings-panel';
  panel.innerHTML = `
    <h2>SETTINGS</h2>
    <label>VOLUME <input type="range" data-key="volume" min="0" max="100" step="1" /></label>
    <label>MUTE <input type="checkbox" data-key="mute" /></label>
    <label>COLOR-BLIND <input type="checkbox" data-key="colorBlind" /></label>
    <label>REDUCED MOTION <input type="checkbox" data-key="reducedMotion" /></label>
    <label>DIFFICULTY
      <select data-key="difficulty">
        <option value="easy">EASY</option>
        <option value="normal">NORMAL</option>
        <option value="hard">HARD</option>
      </select>
    </label>
    <label>MAZE
      <select data-key="maze"></select>
    </label>
    <label>SPEEDRUN <input type="checkbox" data-key="speedrun" /></label>
    <div style="opacity: 0.7; font-size: 8px;">BEST: <span data-key="best"></span></div>
    <div style="opacity: 0.7; font-size: 8px;">SPEEDRUN BEST: <span data-key="bestSpeedrun"></span></div>
    <div class="row">
      <button data-action="reset" class="danger">RESET DEFAULTS</button>
      <button data-action="close">CLOSE</button>
    </div>
  `;
  container.appendChild(panel);

  const get = <T extends HTMLElement>(sel: string): T => panel.querySelector(sel) as T;
  const vol = get<HTMLInputElement>('[data-key=volume]');
  const mute = get<HTMLInputElement>('[data-key=mute]');
  const cb = get<HTMLInputElement>('[data-key=colorBlind]');
  const rm = get<HTMLInputElement>('[data-key=reducedMotion]');
  const diff = get<HTMLSelectElement>('[data-key=difficulty]');
  const maze = get<HTMLSelectElement>('[data-key=maze]');
  const speedrun = get<HTMLInputElement>('[data-key=speedrun]');
  const best = get<HTMLSpanElement>('[data-key=best]');
  const bestSpeedrun = get<HTMLSpanElement>('[data-key=bestSpeedrun]');

  vol.addEventListener('input', () => {
    cbs.onChange({ volume: Number(vol.value) / 100 });
  });
  mute.addEventListener('change', () => cbs.onChange({ mute: mute.checked }));
  cb.addEventListener('change', () => cbs.onChange({ colorBlindPalette: cb.checked }));
  rm.addEventListener('change', () => cbs.onChange({ reducedMotion: rm.checked }));
  diff.addEventListener('change', () =>
    cbs.onChange({ difficulty: diff.value as Difficulty }),
  );
  maze.addEventListener('change', () => cbs.onChange({ selectedMazeId: maze.value }));
  speedrun.addEventListener('change', () => cbs.onChange({ speedrunEnabled: speedrun.checked }));
  panel.querySelector('[data-action=reset]')!.addEventListener('click', () => cbs.onReset());
  panel.querySelector('[data-action=close]')!.addEventListener('click', () => cbs.onClose());

  let lastMazeOptionsKey = '';
  const sync = (values: SettingsPanelValues): void => {
    vol.value = String(Math.round(values.volume * 100));
    mute.checked = values.mute;
    cb.checked = values.colorBlindPalette;
    rm.checked = values.reducedMotion;
    diff.value = values.difficulty;
    const key = values.mazeOptions.map((o) => `${o.id}:${o.label}`).join(',');
    if (key !== lastMazeOptionsKey) {
      maze.innerHTML = values.mazeOptions
        .map((o) => `<option value="${o.id}">${o.label}</option>`)
        .join('');
      lastMazeOptionsKey = key;
    }
    maze.value = values.selectedMazeId;
    speedrun.checked = values.speedrunEnabled;
    best.textContent = values.bestScore.toString();
    bestSpeedrun.textContent = values.bestSpeedrunTime;
  };

  return {
    element: panel,
    open: (values): void => {
      sync(values);
      panel.classList.add('open');
    },
    close: (): void => panel.classList.remove('open'),
    sync,
    isOpen: (): boolean => panel.classList.contains('open'),
  };
}
