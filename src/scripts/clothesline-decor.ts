export const CLOTHESLINE_DECOR_KEY = 'clothesline-decor';

export function setClotheslineDecor(active: boolean) {
  document.body.classList.toggle('maculele-decor', active);
  try {
    sessionStorage.setItem(CLOTHESLINE_DECOR_KEY, String(active));
  } catch (error) {
    console.error('Could not save the clothesline decoration.', error);
  }
}

export function initClotheslineDecor() {
  let active = false;
  try {
    active = sessionStorage.getItem(CLOTHESLINE_DECOR_KEY) === 'true';
  } catch (error) {
    console.error('Could not read the clothesline decoration.', error);
  }
  setClotheslineDecor(active);
  const bird = document.querySelector<HTMLElement>('[data-clothesline-bird]');
  if (bird) {
    bird.setAttribute('role', 'button');
    bird.setAttribute('tabindex', '0');
    bird.setAttribute('aria-pressed', String(active));

    const toggle = () => {
      const next = !document.body.classList.contains('maculele-decor');
      setClotheslineDecor(next);
      bird.setAttribute('aria-pressed', String(next));
    };
    bird.addEventListener('click', toggle);
    bird.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        toggle();
      }
    });
  }
  window.addEventListener('pageshow', () => {
    let saved = false;
    try {
      saved = sessionStorage.getItem(CLOTHESLINE_DECOR_KEY) === 'true';
    } catch (error) {
      console.error('Could not read the clothesline decoration.', error);
    }
    document.body.classList.toggle('maculele-decor', saved);
  });
}
