const MAX_SHARE = 0.55; // Of the screen height.

/** Freezes the view and search on the home page under the header, unless large text or a sideways phone would leave too little room for recipes. */
export function fitFrozen() {
  const block = document.querySelector('.frozen');
  if (!block) return;
  const headerHeight = document.querySelector('.top').offsetHeight;
  block.classList.remove('loose');
  block.classList.toggle('loose', headerHeight + block.offsetHeight > innerHeight * MAX_SHARE);
}
