import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initLang } from './i18n/index.js';
import { initScroll, initAnchors, scrollToTarget } from './modules/scroll.js';
import { runPreloader } from './modules/preloader.js';
import { heroIntro, initHeroPin, initReveals, revertSplits } from './modules/reveal.js';
import { initNav, initTheme } from './modules/nav.js';
import { initCursor, initMagnetic } from './modules/cursor.js';
import { initServices } from './modules/services.js';
import { initProjects } from './modules/projects.js';
import { initCarousel } from './modules/carousel.js';
import { initContact } from './modules/contact.js';
import { initGithub } from './modules/github.js';
import { initHero, initPlay } from './modules/scenes.js';
import { initClock, initEasterEgg } from './modules/footer.js';
import { initContent, initExtras } from './modules/extras.js';
import { whenNear, $ } from './modules/env.js';

// Content first, so the page is complete before any motion is added.
initTheme();
initLang(revertSplits);
initServices();
initCarousel();
initContact();
initClock();
initContent();

// Movement. Order matters: the pinned section must exist before later triggers.
initScroll();
initHeroPin();
initProjects();
initReveals();
initExtras();
initNav();
initAnchors();
initCursor();
initMagnetic();
initEasterEgg();

runPreloader().then(heroIntro);
initHero();
initPlay();
// A deep link below the GitHub section moves when its content arrives: aim again,
// unless the visitor has already started moving.
let moved = false;
['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((e) => addEventListener(e, () => { moved = true; }, { once: true, passive: true }));
whenNear($('#github'), () => initGithub().then(() => {
  ScrollTrigger.refresh();
  if (location.hash && !moved && $(location.hash)) scrollToTarget(location.hash, true);
}));

document.fonts.ready.then(() => { ScrollTrigger.sort(); ScrollTrigger.refresh(); });
