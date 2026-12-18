const motion = matchMedia('(prefers-reduced-motion: reduce)');
const intro = document.querySelector('.intro');
const stage = intro.querySelector('.stage');
const promptButton = document.querySelector('#descend');
const skip = document.querySelector('.skip');

const descent = (() => {
  const title = stage.querySelector('h1');
  const sky = stage.querySelector('.sky');
  const chasm = stage.querySelector('.chasm');
  const hell = stage.querySelector('.hell');
  const island = stage.querySelector('.island');
  const figure = stage.querySelector('#hero');
  const angel = stage.querySelector('#angel');
  const awakening = stage.querySelector('.awakening');
  const flash = stage.querySelector('.flash');
  const dust = stage.querySelector('#dust');
  const ctx = dust.getContext('2d');
  const cue = document.querySelector('#cue-text');
  const prompt = promptButton.parentElement;
  const credits = Array.from(document.querySelectorAll('.team dl div'), row => {
    const copy = row.cloneNode(true);
    stage.querySelector('.roll').append(copy);
    return copy;
  });
  const centers = credits.map((_, i) => .21 + i * .125);
  const impact = .895;
  // Both versions of the illustration place the middle of the ledge here.
  const floor = .802;
  const particles = Array.from({length: 126}, () => ({
    x: Math.random(), y: Math.random(), speed: Math.random() + .3, phase: Math.random()*6.28
  }));
  let distance, width, height, chasmTravel, feet, camera, stars, progress = 0;
  let fall = 0, dark = false, landed = false;
  let flashEffect;
  let playing = false;
  let lastFrame = 0, lastSprite = 0, lastPaint = -1;
  let animation;

  const clamp = value => Math.max(0, Math.min(1, value));
  const linear = (a, b) => clamp((progress-a) / (b-a));
  function ramp(a, b) {
    const t = linear(a,b);
    return t*t*(3-2*t);
  }

  function measure() {
    height = stage.clientHeight;
    width = stage.clientWidth;
    distance = intro.offsetHeight - height;
    feet = island.offsetTop;
    chasmTravel = chasm.clientHeight - height;
    camera = Math.min(height, width * 1.32);
    dust.width = width;
    dust.height = height;
    stars = particles.slice(0, Math.max(50, Math.round(width * height / 8500)));
    lastPaint = -1;
    update();
  }

  function moveScene() {
    const push = ramp(.035, .092);
    const leave = ramp(.07, .19);
    const arrival = ramp(.746, .875);
    const reduced = motion.matches;
    const pan = reduced ? 0 : ramp(.031, .172);
    sky.style.transform = 'translateY(' + (-pan * 29) + '%)';
    sky.style.setProperty('--edge', (100 - ramp(0, .09)*26) + '%');
    sky.style.opacity = 1 - ramp(.074,.16);
    chasm.style.opacity = ramp(.01,.08) * (1-ramp(.86,.88));
    const depth = linear(.055, .9);
    chasm.style.transform = 'translateY(' + (-chasmTravel * (reduced ? Math.round(depth * 4)/4 : depth)) + 'px)';
    hell.style.opacity = arrival;
    hell.style.setProperty('--edge', (1-ramp(.8,.875))*28 + '%');
    hell.style.transform = 'translateY(' + (reduced ? 0 : (1-arrival)*40) + '%)';
    title.style.opacity = 1 - ramp(.005, .081);
    title.style.transform = 'translate(-50%,' + (-50 - pan*260) + '%)';
    island.style.transform = 'translate(calc(-50% - ' + (reduced ? 0 : push * camera * .29) +
      'px),calc(0% - var(--surface) - ' + (reduced ? 0 : leave * height * 1.15) + 'px))';
    island.style.opacity = 1 - ramp(.119,.16);
    island.style.setProperty('--contact', 1 - ramp(.035, .055));
    angel.style.opacity = ramp(.001,.036) * (1-ramp(.075, .125));
    angel.style.transform = 'translate(' + (-88 + push * 20) + '%,-100%)';
    awakening.style.opacity = ramp(.928,.98);
    moveHero(push, reduced);
    showCredits(reduced);
    showControls();
  }

  function moveHero(push, reduced) {
    const hit = linear(impact, .931);
    const flight = linear(.075, impact);
    const recover = ramp(.946,.99);
    fall = ramp(.05,.13) * (1-ramp(.843,impact));
    landed = progress >= impact && progress < .955;
    dark = progress >= .928;
    // The camera catches up with the falling hero, then stops as the floor comes into view.
    const drift = Math.sin(flight * 15) * 0.042 * camera * fall;
    const x = Math.sin(Math.PI * ramp(.035,.156)) * .095 * camera + drift;
    const middle = height * (width <= height ? .66 : .565);
    const landing = linear(.822,impact);
    const y = (middle - feet) * ramp(.078,.181) - camera * .057 * Math.sin(push*Math.PI)
      + (height*floor - middle) * landing*landing;
    const angle = 26 * Math.sin(push * Math.PI) - (18 + 14 * Math.sin(flight*11))*fall
      + 88 * ramp(.87,impact) * (1-recover);
    const offset = reduced ? (progress >= impact ? height * floor - feet : 0) : y;
    const shake = reduced ? 0 : Math.sin(hit*22) * (1-hit) * 7;
    const collapse = reduced ? 0 : (1-recover) * ramp(.87, impact) * 8;
    figure.style.transform = 'translate(calc(-50% + ' + (reduced ? 0 : x) + 'px),calc(' +
      (-97.22+collapse) + '% + ' + (offset+shake) + 'px)) rotate(' + (reduced ? 0 : angle) + 'deg)';
    hell.style.translate = '0 ' + shake + 'px';
  }

  function showCredits(reduced) {
    const span = reduced ? .0625 : .097;
    for (const [index, credit] of credits.entries()) {
      const t = (centers[index] - progress) / span;
      credit.style.opacity = clamp((1-Math.abs(t))*2.45);
      const shift = reduced ? 0 : t * (width <= height ? 17 : 38);
      credit.style.transform = 'translateY(calc(-50% + ' + shift + 'vh))';
    }
  }

  function showControls() {
    const label = progress < .003 ? 'Défiler pour chuter'
      : progress > .94 ? 'Découvrir le jeu'
      : playing ? 'Pause' : 'Continuer';
    if (cue.textContent !== label) {
      cue.textContent = label;
      promptButton.setAttribute('aria-label', label === 'Défiler pour chuter' ?
        'Défiler pour chuter ou lancer la chute automatique' : label);
    }
    skip.hidden = progress > .94;
    prompt.classList.toggle('subtle', progress > .018 && progress < .94);
    prompt.classList.toggle('at-rest', progress >= .94);
  }

  const glint = new Path2D('M0 -9 Q1 -1 6 0 Q1 1 0 9 Q-1 1 -6 0 Q-1 -1 0 -9');
  function sparks(time) {
    const w = dust.width, h = dust.height;
    const heat = ramp(.61,.93);
    const wind = motion.matches ? 0 : progress * 7;
    ctx.clearRect(0,0,w,h);
    for (const {x,y,speed,phase} of stars) {
      const twinkle = .5 + .5*Math.sin(time * speed * 1.6 + phase);
      const px = (x + Math.sin(phase + time*.44)*.014) * w;
      const py = ((y - (wind + time*.009)*speed) % 1 + 1) % 1 * h;
      const radius = .6 + speed * .96;
      ctx.globalAlpha = .23 + twinkle * .74;
      ctx.fillStyle = heat > .5 ? '#ff973c' : phase > 3 ? '#ffda8b' : '#fff6db';
      if (phase > 5.5) {
        ctx.save();
        ctx.translate(px,py);
        ctx.scale(twinkle,twinkle);
        ctx.fill(glint);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.ellipse(px,py,radius,radius + fall*speed*4,0,0,Math.PI*2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    const t = linear(impact,.96);
    if (t <= 0 || t >= 1 || motion.matches) return;
    for (const {x, speed, phase} of particles) {
      const dx = (x-.5) * w * .56 * t;
      const dy = (speed * .6 * t - .8 * t * t) * h;
      if (dy < 0) continue;
      ctx.globalAlpha = 1-t;
      ctx.fillStyle = phase < 4 ? '#ffb737' : '#ffffbe';
      ctx.beginPath();
      ctx.arc(w*.5 + dx, h*floor - dy, 2.8, 0, Math.PI*2);
      ctx.fill();
    }
  }

  function update() {
    progress = clamp(scrollY / distance);
    if (progress === lastPaint) return;
    if (progress >= impact && progress < 1 && lastPaint < impact && lastPaint > .73) {
      atmosphere.crash();
      if (!motion.matches) {
        flashEffect = flash.animate([{opacity:.62}, {opacity:0}], {duration:420, easing:'ease-out'});
      }
    } else if (progress < impact && flashEffect) {
      flashEffect.cancel();
      flashEffect = null;
    }
    lastPaint = progress;
    moveScene();
    atmosphere.depth(progress);
    if (motion.matches) {
      sprites.character(0, fall, dark, landed);
      sparks(0);
    }
  }

  function frame(now) {
    if (playing && lastFrame) {
      const speed = progress < .15 || progress > .8 ? .069 : .051;
      const next = progress + Math.min(now - lastFrame, 50)*.001*speed;
      window.scrollTo(0, Math.ceil(clamp(next)*distance));
      update();
      if (progress >= 1) pause();
    }
    lastFrame = now;
    if (!motion.matches && now-lastSprite >= 1000/30) {
      lastSprite = now;
      sprites.character(now*.001, fall, dark, landed);
      sparks(now*.001);
    }
    animation = requestAnimationFrame(frame);
  }

  function pause() {
    if (!playing) return;
    playing = false;
    showControls();
  }

  function visibility() {
    cancelAnimationFrame(animation);
    lastFrame = 0;
    if (!document.hidden && scrollY <= intro.offsetHeight && !motion.matches) animation = requestAnimationFrame(frame);
  }

  promptButton.addEventListener('click', () => {
    if (playing && progress < .94) return pause();
    if (progress > .94) {
      pause();
      skip.click();
    } else if (motion.matches) {
      const next = [...centers, 1].find(value => value > progress + .005);
      window.scrollTo(0, next * distance);
    } else {
      playing = true;
      showControls();
    }
  });
  for (const event of ['wheel','touchstart','keydown']) {
    window.addEventListener(event, e => {
      if (event === 'touchstart' && promptButton.contains(e.target)) return;
      if (event === 'keydown' && !['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(e.key)) return;
      if (event === 'keydown' && e.target === promptButton && e.key === ' ') return;
      pause();
    }, {passive: true});
  }
  window.addEventListener('scroll', update, {passive:true});
  window.addEventListener('resize', measure);
  document.addEventListener('visibilitychange', visibility);
  motion.addEventListener('change', () => { pause(); measure(); visibility() });
  new IntersectionObserver(visibility).observe(intro);
  measure();
  visibility();
  return { pause };
})();
