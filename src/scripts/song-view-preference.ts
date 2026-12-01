const VIEW_KEY = 'songbook:songs-view';

const currentView = document.querySelector<HTMLElement>('[data-songs-view]')?.dataset.songsView;
if (currentView === 'cards' || currentView === 'list') {
  sessionStorage.setItem(VIEW_KEY, currentView);
}

if (sessionStorage.getItem(VIEW_KEY) === 'list') {
  document.querySelectorAll<HTMLAnchorElement>('[data-songs-return]').forEach((link) => {
    const listHref = link.dataset.listHref;
    if (listHref) {
      link.href = listHref;
    }
  });
}
