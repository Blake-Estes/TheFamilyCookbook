const MAX_FROZEN_SHARE = 0.55; // Of the screen height.
const TITLE_MARGINS = 44;

/** Fits the header to the screen after a page, the text size or the window changes. */
export function fitHeader() {
  fitTitle();
  fitFrozen();
}

/** Script fonts differ between phones, so the title shrinks if needed to stay on one line. */
function fitTitle() {
  const top = document.querySelector('.top.main');
  if (!top) return;
  const title = top.querySelector('h1');
  title.style.fontSize = '';
  const room = top.clientWidth - top.querySelector('.corner').offsetWidth - TITLE_MARGINS;
  if (title.offsetWidth <= room) return;
  const size = parseFloat(getComputedStyle(title).fontSize) * room / title.offsetWidth;
  title.style.fontSize = `${Math.floor(size * 10) / 10}px`;
}

/** Freezes the view and search on the home page under the header, unless large text or a sideways phone would leave too little room for recipes. */
function fitFrozen() {
  const block = document.querySelector('.frozen');
  if (!block) return;
  const headerHeight = document.querySelector('.top').offsetHeight;
  block.classList.remove('loose');
  block.classList.toggle('loose', headerHeight + block.offsetHeight > innerHeight * MAX_FROZEN_SHARE);
}
