export type MuteIcon = {
  setMuted: (muted: boolean) => void;
  element: HTMLButtonElement;
};

export function createMuteIcon(
  container: HTMLElement,
  initiallyMuted: boolean,
  onToggle: () => void,
): MuteIcon {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', 'Toggle audio');
  button.className = 'mute-icon';
  Object.assign(button.style, {
    position: 'absolute',
    top: '8px',
    right: '8px',
    width: '24px',
    height: '24px',
    background: 'transparent',
    border: '1px solid var(--color-bone)',
    color: 'var(--color-bone)',
    fontFamily: 'var(--font-display)',
    fontSize: '8px',
    cursor: 'pointer',
    zIndex: '20',
    padding: '0',
    lineHeight: '22px',
    textAlign: 'center',
  });

  const render = (muted: boolean): void => {
    button.textContent = muted ? 'M' : '♪';
    button.style.color = muted ? 'var(--color-gray)' : 'var(--color-cyan)';
    button.style.borderColor = muted ? 'var(--color-gray)' : 'var(--color-cyan)';
  };

  render(initiallyMuted);
  button.addEventListener('click', (e) => {
    e.preventDefault();
    onToggle();
  });
  container.appendChild(button);

  return {
    setMuted: render,
    element: button,
  };
}

export type PauseButton = {
  element: HTMLButtonElement;
};

export function createPauseButton(
  container: HTMLElement,
  onPause: () => void,
): PauseButton {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', 'Pause');
  button.textContent = 'II';
  Object.assign(button.style, {
    position: 'absolute',
    top: '8px',
    left: '8px',
    width: '24px',
    height: '24px',
    background: 'transparent',
    border: '1px solid var(--color-bone)',
    color: 'var(--color-bone)',
    fontFamily: 'var(--font-display)',
    fontSize: '8px',
    cursor: 'pointer',
    zIndex: '20',
    padding: '0',
    lineHeight: '22px',
    textAlign: 'center',
  });
  button.addEventListener('click', (e) => {
    e.preventDefault();
    onPause();
  });
  container.appendChild(button);
  return { element: button };
}
