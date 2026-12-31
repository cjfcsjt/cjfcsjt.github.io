// The examples share a timeline controller. Only one moves at a time.
const overviewDemos = (() => {
  const demos = [];
  // Resolve simultaneous intersections in reading order, regardless of callback order.
  const inView = new Set();
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting && entry.intersectionRatio >= .45) inView.add(entry.target);
      else inView.delete(entry.target);
    }
    autoplay();
  }, {threshold: [0,.45]});
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let active = null;
  let frame = 0;
  let previousTime = null;

  function play(next) {
    if (active === next) return;
    cancelAnimationFrame(frame);
    if (active) active.setPlaying(false);
    active = next;
    previousTime = null;
    if (active) {
      active.setPlaying(true);
      frame = requestAnimationFrame(tick);
    }
  }

  function autoplay() {
    if (document.hidden) return;
    if (active?.visible()) return;
    if (active && !active.auto) active.auto = true;
    const next = demos.find(d => d.visible() && d.auto);
    play(next || null);
  }

  function tick(time) {
    const delta = previousTime === null ? 0 : Math.min(time - previousTime, 100);
    previousTime = time;
    if (active.advance(delta)) {
      frame = requestAnimationFrame(tick);
    } else {
      active.auto = false;
      play(null);
      autoplay();
    }
  }

  function add({figure, steps, durations, render, update, prefix = ''}) {
    const get = id => figure.querySelector('#' + prefix + id);
    const run = get('run'), icon = get('playIcon'), prev = get('prev'), next = get('next');
    const progress = get('beats'), index = get('index');
    const title = get('moment'), text = get('explanation'), reader = get('stepReader');
    const local = (en, zh) => document.documentElement.lang === 'zh' ? zh : en;
    let current = 0;
    let through = steps.length - 1;
    let elapsed = reduced.matches ? durations[0] : 0;

    const beats = steps.map((_,i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.append(document.createElement('i'));
      button.addEventListener('click', () => jump(i));
      progress.append(button);
      return button;
    });
    function draw() {
      const t = Math.min(1, elapsed / durations[current]);
      render(current, t);
      beats[current].style.setProperty('--progress', Math.max(.025,t));
    }
    function sync() {
      const [heading,caption] = local(steps[current].en, steps[current].zh);
      title.textContent = /[?？]$/.test(heading) ? heading : heading + local('.', '。');
      text.textContent = caption;
      index.textContent = (current + 1) + ' / ' + steps.length;
      progress.setAttribute('aria-label', local('Animation steps', '演示步骤'));
      prev.setAttribute('aria-label', local('Previous step','上一步'));
      next.setAttribute('aria-label', local('Next step','下一步'));
      beats.forEach((button,i) => {
        button.classList.toggle('past',i < current);
        if (i === current) button.setAttribute('aria-current','step');
        else button.removeAttribute('aria-current');
        button.style.removeProperty('--progress');
        button.title = (i+1) + '. ' + local(steps[i].en[0], steps[i].zh[0]);
        button.setAttribute('aria-label', button.title);
      });
      demo.setPlaying(active === demo);
      update(current);
      draw();
    }

    function jump(i, fraction = 1, resume = false, last = steps.length - 1) {
      play(null);
      demo.auto = false;
      current = (i + steps.length) % steps.length;
      through = last;
      elapsed = durations[current] * fraction;
      sync();
      if (resume) play(demo);
      reader.textContent = title.textContent + ' ' + text.textContent;
    }
    const demo = {
      auto: !reduced.matches,
      visible: () => inView.has(figure),
      setPlaying(playing) {
        run.title = playing ? local('Pause','暂停') : local('Play','播放');
        run.setAttribute('aria-label',run.title);
        icon.setAttribute('d',playing ? 'M4 3h3.5v12H4ZM10.5 3H14v12h-3.5Z' : 'M4 2L16 9 4 16Z');
      },
      advance(delta) {
        elapsed += delta;
        if (elapsed >= durations[current]) {
          if (current === through) {
            elapsed = durations[current];
            draw();
            return false;
          }
          elapsed -= durations[current];
          current += 1;
          sync();
        } else draw();
        return true;
      },
      reduce() { jump(current); }
    };
    demos.push(demo);
    for (const button of figure.querySelectorAll('[data-start]')) {
      button.addEventListener('click', () => {
        const animate = button.hasAttribute('data-replay') && !reduced.matches;
        // A manual selection can play just one comparison. Autoplay still covers all.
        const last = button.hasAttribute('data-through') ? Number(button.dataset.through) : undefined;
        jump(Number(button.dataset.start), animate ? 0 : 1, animate, last);
      });
    }
    prev.addEventListener('click', () => jump(current - 1));
    next.addEventListener('click', () => jump(current + 1));
    run.addEventListener('click', () => {
      demo.auto = false;
      if (active === demo) return play(null);
      if (elapsed >= durations[current]) {
        if (current === through) {
          current = through === steps.length - 1 ? 0 : through + 1;
          through = steps.length - 1;
        }
        elapsed = 0;
        sync();
      }
      play(demo);
    });
    sync();
    new MutationObserver(sync).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
    visibility.observe(figure);
    return {jump};
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) play(null);
    else autoplay();
  });
  reduced.addEventListener('change', e => {
    if (e.matches) demos.forEach(d => d.reduce());
  });
  return {add};
})();
