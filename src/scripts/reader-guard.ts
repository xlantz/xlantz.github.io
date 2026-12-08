// Light protection for the free-chapter reader: deters copying, saving and printing.
// It cannot stop screenshots; that is accepted in the design.
const block = (e: Event) => e.preventDefault();
const article = document.querySelector('.reader-article');

for (const ev of ['copy', 'cut', 'contextmenu', 'dragstart', 'selectstart']) {
  (article ?? document).addEventListener(ev, block);
}
document.addEventListener('copy', block);
document.addEventListener('keydown', (e: KeyboardEvent) => {
  const key = e.key.toLowerCase();
  if ((e.ctrlKey || e.metaKey) && ['s', 'p', 'c', 'a', 'u'].includes(key)) e.preventDefault();
});
window.addEventListener('beforeprint', () => document.body.classList.add('printing'));
