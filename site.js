const header = document.querySelector('.masthead');
const menuButton = document.querySelector('#menu');
const nav = document.querySelector('nav');
const navLinks = Array.from(nav.querySelectorAll('a'));
const sections = navLinks.map(link => document.querySelector(link.hash));

function closeMenu() {
  header.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}
menuButton.addEventListener('click', () => {
  if (header.classList.contains('open')) return closeMenu();
  header.classList.add('open');
  menuButton.setAttribute('aria-expanded', 'true');
  navLinks[0].focus({preventScroll:true});
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('open')) {
    closeMenu();
    menuButton.focus();
  }
});
document.addEventListener('click', event => {
  if (!header.contains(event.target)) closeMenu();
});
header.addEventListener('focusout', event => {
  if (!header.contains(event.relatedTarget)) closeMenu();
});

function highlight() {
  const threshold = innerHeight*.38;
  const current = sections.findLastIndex(section => section.getBoundingClientRect().top <= threshold);
  header.classList.toggle('scrolled', sections[1].getBoundingClientRect().top < header.offsetHeight);
  navLinks.forEach((link, index) => {
    if (index === current) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', highlight, {passive:true});
window.addEventListener('resize', highlight);
highlight();

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    descent.pause();
    closeMenu();
    const destination = document.querySelector(link.hash);
    const longJump = Math.abs(destination.getBoundingClientRect().top) > innerHeight * 1.5;
    if (location.hash !== link.hash) history.pushState(null,'',link.hash);
    destination.scrollIntoView({behavior: motion.matches || longJump ? 'instant' : 'smooth'});
    destination.focus({preventScroll:true});
  });
});
window.addEventListener('popstate', () => { descent.pause(); closeMenu() });

const screenButton = document.querySelector('.screen');
screenButton.hidden = !document.fullscreenEnabled;
screenButton.addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    screenButton.hidden = true;
  }
});
document.addEventListener('fullscreenchange', () => {
  const name = document.fullscreenElement ? 'Quitter le plein écran' : 'Plein écran';
  screenButton.setAttribute('aria-label', name);
  screenButton.title = name;
});

const universe = document.querySelector('#univers');
const markers = universe.querySelectorAll('.markers button');
const pages = universe.querySelectorAll('article');
const art = universe.querySelectorAll('img');
let chapter = 0;
function selectChapter(index) {
  chapter = (index + pages.length) % pages.length;
  markers.forEach((marker, i) => {
    pages[i].hidden = art[i].hidden = i !== chapter;
    if (i === chapter) marker.setAttribute('aria-current','true');
    else marker.removeAttribute('aria-current');
  });
}
markers.forEach((marker, i) => marker.addEventListener('click', () => selectChapter(i)));
universe.querySelector('.next').addEventListener('click', () => selectChapter(chapter+1));
universe.querySelector('.prev').addEventListener('click', () => selectChapter(chapter-1));
universe.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') selectChapter(chapter-1);
  if (e.key === 'ArrowRight') selectChapter(chapter+1);
});
let start;
universe.addEventListener('touchstart', e => { start = e.touches[0] }, {passive:true});
universe.addEventListener('touchend', e => {
  if (!start) return;
  const dx = start.clientX - e.changedTouches[0].clientX;
  const dy = start.clientY - e.changedTouches[0].clientY;
  if (Math.abs(dx) > Math.max(50, Math.abs(dy)*1.5)) selectChapter(chapter + Math.sign(dx));
  start = null;
});
