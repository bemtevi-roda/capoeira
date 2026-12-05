export function initBackToTop(): void {
  const toTop = document.querySelector<HTMLElement>('[data-to-top]');
  const search = document.querySelector('[data-search]');
  const songList = document.querySelector<HTMLElement>('[data-songs]');
  const empty = document.querySelector<HTMLElement>('[data-empty]');
  const endCard = document.querySelector('.end-card');
  if (!toTop || !search || !songList || !empty || !endCard) return;

  let searchPassed = false;
  let updateScheduled = false;
  const clamp = (value: number) => Math.min(1, Math.max(0, value));
  const updateToTop = () => {
    updateScheduled = false;
    const visibleItems = [...songList.querySelectorAll<HTMLElement>(':scope > li')].filter(
      (item) => !item.hidden,
    );
    const lastRowTop = visibleItems.length
      ? Math.max(...visibleItems.map((item) => item.getBoundingClientRect().top))
      : !empty.hidden
        ? empty.getBoundingClientRect().top
        : endCard.getBoundingClientRect().top;
    const endCardTop = endCard.getBoundingClientRect().top;
    const viewportBottom = window.innerHeight;
    const fadeLead = Math.min(160, viewportBottom * 0.2);
    const fadeEndInset = Math.min(480, viewportBottom * 0.2);
    let opacity = 1;

    if (lastRowTop < viewportBottom + fadeLead) {
      const progress = clamp((viewportBottom + fadeLead - lastRowTop) / fadeLead);
      opacity = 1 - progress * 0.5;
    }
    if (lastRowTop < viewportBottom) {
      const distanceToEndCard = endCardTop - lastRowTop + fadeEndInset;
      const progress =
        distanceToEndCard > 0 ? clamp((viewportBottom - lastRowTop) / distanceToEndCard) : 1;
      opacity = Math.min(opacity, 0.5 * (1 - progress));
    }

    toTop.style.setProperty('--to-top-opacity', String(opacity));
    toTop.dataset.visible = String(searchPassed && opacity > 0);
  };
  const scheduleUpdate = () => {
    if (!updateScheduled) {
      updateScheduled = true;
      requestAnimationFrame(updateToTop);
    }
  };
  const observer = new IntersectionObserver(([entry]) => {
    searchPassed = !entry.isIntersecting && entry.boundingClientRect.top < 0;
    scheduleUpdate();
  });
  observer.observe(search);
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);

  const filterObserver = new MutationObserver(scheduleUpdate);
  filterObserver.observe(songList, {
    subtree: true,
    attributes: true,
    attributeFilter: ['hidden', 'style'],
  });
  filterObserver.observe(empty, { attributes: true, attributeFilter: ['hidden'] });
  updateToTop();
}
