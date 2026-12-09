const viewer = document.querySelector('#viewer');
const title = document.querySelector('#viewer-title');
const picture = document.querySelector('#viewer-picture');
const controls = document.querySelector('.viewer-controls');
const count = document.querySelector('#viewer-count');
const previous = document.querySelector('#viewer-previous');
const next = document.querySelector('#viewer-next');
const images = [...document.querySelectorAll('[data-image]')];
let items = [];
let index = 0;
let opener;

function render() {
  const link = items[index];
  const image = link.querySelector('img');
  title.textContent = link.dataset.title;
  picture.src = link.href;
  picture.alt = image.alt;
  controls.hidden = items.length < 2;
  count.textContent = (index + 1) + ' de ' + items.length;
  previous.disabled = index === 0;
  next.disabled = index === items.length - 1;
}

function step(offset) {
  if (!items[index + offset]) return;
  const focused = document.activeElement;
  index += offset;
  render();
  if (focused === next && next.disabled) previous.focus();
  if (focused === previous && previous.disabled) next.focus();
  picture.classList.remove('swapped');
  requestAnimationFrame(() => picture.classList.add('swapped'));
}

for (const link of images) {
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = link;
    const group = link.dataset.group;
    items = group ? images.filter((item) => item.dataset.group === group) : [link];
    index = items.indexOf(link);
    render();
    viewer.showModal();
  });
}

previous.addEventListener('click', () => step(-1));
next.addEventListener('click', () => step(1));
viewer.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    step(event.key === 'ArrowRight' ? 1 : -1);
  }
});
viewer.addEventListener('click', (event) => {
  if (event.target === viewer) viewer.close();
});
viewer.addEventListener('close', () => opener?.focus({ preventScroll: true }));

const links = [...document.querySelectorAll('nav a[href^="#"]')];
function mark(hash) {
  for (const link of links) {
    if (link.hash === hash) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
function activeSection() {
  const visible = links.filter((link) => document.querySelector(link.hash).getBoundingClientRect().top <= Math.min(innerHeight * .35, 210));
  mark(visible.at(-1)?.hash);
}
let pending = false;
addEventListener('scroll', () => {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => {
    activeSection();
    pending = false;
  });
}, { passive: true });
addEventListener('load', activeSection);
for (const link of links) {
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    mark(link.hash);
    const section = document.querySelector(link.hash);
    section.focus({ preventScroll: true });
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    section.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  });
}
