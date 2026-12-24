'use client';

/** Follows the system until pressed, then holds the other theme. */
export function ThemeSwitch() {
  const flip = () => {
    const root = document.documentElement;
    const night =
      root.dataset.theme !== 'morning' &&
      (root.dataset.theme === 'night' || matchMedia('(prefers-color-scheme: dark)').matches);
    root.dataset.theme = night ? 'morning' : 'night';
  };
  return (
    <button type="button" className="theme" onClick={flip}>
      Night / morning
    </button>
  );
}
