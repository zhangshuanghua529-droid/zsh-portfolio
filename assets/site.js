(() => {
  'use strict';
  const root = document.documentElement;
  const isHome = document.body.dataset.page === 'home';
  const query = () => new URLSearchParams(location.search);
  const all = selector => [...document.querySelectorAll(selector)];
  const zh = () => root.dataset.lang !== 'en';
  const translated = (cn, en) => zh() ? cn : en;

  const menu = document.querySelector('.main-nav');
  const menuToggle = document.querySelector('#nav-toggle');
  function closeMenu() {
    menu.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }
  menuToggle.addEventListener('click', () => {
    const open = !menu.classList.contains('open');
    menu.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
  });
  menu.addEventListener('click', event => {
    if (event.target.closest('a')) closeMenu();
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.site-header')) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('open')) {
      closeMenu();
      menuToggle.focus();
    }
  });
  window.matchMedia('(min-width: 671px)').addEventListener('change', closeMenu);

  const workTabs = all('[data-work-section]');
  const workModules = all('.work-module');
  const workNavigation = document.querySelector('.work-navigation');
  function requestedWorkTab() {
    const hash = location.hash.slice(1);
    const legacyCategory = {commercial:'commercials',drama:'drama-stories',all:'all-works'}[query().get('category')];
    return query().get('section') || (workTabs.some(tab => tab.dataset.workSection === hash) ? hash : legacyCategory);
  }
  function setWorkTab(requested, changeURL = false) {
    if (!workModules.length) return;
    const active = workTabs.some(tab => tab.dataset.workSection === requested) ? requested : workModules[0].id;
    for (const tab of workTabs) {
      const selected = tab.dataset.workSection === active;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    }
    for (const panel of workModules) panel.hidden = panel.id !== active;
    if (changeURL) {
      const url = new URL(location.href);
      if (active === 'career-highlights') url.searchParams.delete('section');
      else url.searchParams.set('section', active);
      url.searchParams.delete('category');
      url.hash = 'work';
      history.replaceState(null, '', url);
      workNavigation.scrollIntoView({block:'start',behavior:'instant'});
      requestSectionFades();
    }
  }
  for (const [index, tab] of workTabs.entries()) {
    tab.addEventListener('click', () => setWorkTab(tab.dataset.workSection, true));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % workTabs.length;
      else if (event.key === 'ArrowLeft') next = (index - 1 + workTabs.length) % workTabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = workTabs.length - 1;
      else return;
      event.preventDefault();
      workTabs[next].focus();
      setWorkTab(workTabs[next].dataset.workSection, true);
    });
  }
  window.addEventListener('popstate', () => { setWorkTab(requestedWorkTab()); requestSectionFades(); });

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const heroVideo = document.querySelector('[data-hero-video]');
  const reelDialog = document.querySelector('#reel-dialog');
  const fullReel = document.querySelector('[data-reel-full]');
  const playbackButton = document.querySelector('[data-reel-toggle]');
  const soundButton = document.querySelector('[data-reel-sound]');
  let reelPausedByUser = reducedMotion.matches;
  let heroVisible = true;
  function syncReelControls() {
    if (!heroVideo) return;
    const playing = !heroVideo.paused;
    playbackButton.setAttribute('aria-pressed', String(playing));
    playbackButton.setAttribute('aria-label', playing ? translated('暂停混剪', 'Pause showreel') : translated('播放混剪', 'Play showreel'));
    for (const label of all('[data-reel-state]')) label.hidden = (label.dataset.reelState === 'playing') !== playing;
    soundButton.setAttribute('aria-pressed', String(!heroVideo.muted));
    soundButton.setAttribute('aria-label', heroVideo.muted ? translated('开启声音', 'Turn sound on') : translated('静音', 'Mute showreel'));
    for (const label of all('[data-sound-state]')) label.hidden = (label.dataset.soundState === 'muted') !== heroVideo.muted;
  }
  function updateReelPlayback() {
    if (!heroVideo) return;
    const shouldPlay = !reelPausedByUser && heroVisible && !document.hidden && !reelDialog.open;
    if (shouldPlay) heroVideo.play().catch(syncReelControls);
    else heroVideo.pause();
  }
  if (heroVideo) {
    heroVideo.muted = true;
    playbackButton.addEventListener('click', () => {
      reelPausedByUser = !heroVideo.paused;
      updateReelPlayback();
    });
    soundButton.addEventListener('click', () => {
      heroVideo.muted = !heroVideo.muted;
      syncReelControls();
    });
    for (const event of ['playing', 'pause', 'volumechange', 'loadedmetadata']) heroVideo.addEventListener(event, syncReelControls);
    const visibility = new IntersectionObserver(entries => {
      heroVisible = entries[0].isIntersecting && entries[0].intersectionRatio > .1;
      updateReelPlayback();
    }, {threshold:[0,.1]});
    visibility.observe(document.querySelector('.hero'));
    document.addEventListener('visibilitychange', updateReelPlayback);
    reelDialog.addEventListener('close', updateReelPlayback);
    reducedMotion.addEventListener('change', event => {
      reelPausedByUser = event.matches;
      updateReelPlayback();
    });
    updateReelPlayback();
  }
  function onHorizontalSwipe(element, action) {
    if (!element) return;
    let start = null;
    element.addEventListener('touchstart', event => {
      if (event.touches.length !== 1 || event.target.closest('a,button,video')) { start = null; return; }
      const point = event.touches[0];
      start = [point.clientX, point.clientY];
    }, {passive:true});
    element.addEventListener('touchend', event => {
      if (!start || !event.changedTouches[0]) return;
      const point = event.changedTouches[0];
      const dx = point.clientX - start[0], dy = point.clientY - start[1];
      start = null;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.8) action(dx < 0 ? 1 : -1);
    }, {passive:true});
    element.addEventListener('touchcancel', () => { start=null; }, {passive:true});
  }

  const proofDialog = document.querySelector('#proof-dialog');
  const proofImage = document.querySelector('#proof-image');
  const proofCaption = document.querySelector('#proof-caption');
  const proofCount = document.querySelector('#proof-count');
  const proofButtons = all('[data-image-key]');
  const proofs = [...new Map(proofButtons.map(button => [button.dataset.imageKey, button])).values()];
  let currentProof = 0;
  function selectProof(requested) {
    if (!proofs.length) return;
    currentProof = (requested + proofs.length) % proofs.length;
    const proof = proofs[currentProof];
    const src = '/assets/img/' + proof.dataset.imageKey + '.webp';
    if (proofImage.getAttribute('src') !== src) proofImage.setAttribute('src', src);
    const thumb = proof.querySelector('img');
    proofImage.alt = translated(thumb.dataset.altZh, thumb.dataset.altEn);
    proofCaption.textContent = translated(proof.dataset.captionZh, proof.dataset.captionEn);
    proofCount.textContent = String(currentProof + 1).padStart(2, '0') + ' / ' + String(proofs.length).padStart(2, '0');
  }

  let opener;
  function showDialog(dialog, button) {
    if (dialog.open) return;
    opener = button;
    dialog.showModal();
    document.body.classList.add('modal-active');
    dialog.querySelector('[data-close]').focus({preventScroll:true});
  }
  for (const dialog of all('dialog')) {
    dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      document.body.classList.remove('modal-active');
      for (const video of dialog.querySelectorAll('video')) video.pause();
      if (opener && document.contains(opener)) opener.focus({preventScroll:true});
    });
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    });
  }
  for (const button of all('[data-open-reel]')) button.addEventListener('click', () => {
    showDialog(reelDialog, button);
    heroVideo.pause();
    fullReel.currentTime = 0;
    fullReel.play().catch(() => fullReel.focus());
  });
  for (const button of proofButtons) {
    button.addEventListener('click', () => {
      selectProof(proofs.findIndex(proof => proof.dataset.imageKey === button.dataset.imageKey));
      showDialog(proofDialog, button);
    });
  }
  for (const button of all('[data-step]')) button.addEventListener('click', () => selectProof(currentProof + Number(button.dataset.step)));
  if (proofDialog) {
    proofDialog.addEventListener('keydown', event => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        selectProof(currentProof + (event.key === 'ArrowRight' ? 1 : -1));
      }
    });
    onHorizontalSwipe(document.querySelector('.proof-stage'), step => selectProof(currentProof + step));
  }

  const filmStart = document.querySelector('.movie-start');
  if (filmStart) {
    const film = filmStart.parentElement.querySelector('video');
    filmStart.hidden = false;
    filmStart.addEventListener('click', () => {
      if (film.ended) film.currentTime = 0;
      film.play().catch(() => { filmStart.hidden = true; film.focus(); });
    });
    film.addEventListener('playing', () => { filmStart.hidden = true; });
    film.addEventListener('ended', () => { filmStart.hidden = false; });
    for (const button of all('[data-seek]')) {
      button.addEventListener('click', () => {
        const seek = () => {
          film.currentTime = Number(button.dataset.seek);
          film.play().catch(() => { film.focus(); });
        };
        if (film.readyState >= 1) seek();
        else {
          film.addEventListener('loadedmetadata', seek, {once:true});
          film.load();
        }
        film.closest('.film-stage').scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
      });
    }
  }

  const initialTitle = document.title;
  function setLanguage(lang, changeURL = false) {
    const en = lang === 'en';
    root.dataset.lang = en ? 'en' : 'zh';
    root.lang = en ? 'en' : 'zh-CN';
    for (const button of all('[data-language]')) button.setAttribute('aria-pressed', String(button.dataset.language === root.dataset.lang));
    for (const element of all('[data-aria-zh]')) element.setAttribute('aria-label', en ? element.dataset.ariaEn : element.dataset.ariaZh);
    for (const image of all('[data-alt-zh]')) image.alt = en ? image.dataset.altEn : image.dataset.altZh;
    syncReelControls();
    document.title = en
      ? (isHome ? 'ZSH · AIGC Creator | Visual Archive' : document.querySelector('h1 .i-en').textContent + ' | ZSH Visual Archive')
      : initialTitle;
    if (changeURL) requestSectionFades();
    if (proofDialog && proofDialog.open) selectProof(currentProof);
    if (changeURL) {
      try { localStorage.setItem('zsh-language', root.dataset.lang); } catch {}
      const url = new URL(location.href);
      url.searchParams.set('lang', root.dataset.lang);
      history.replaceState(null, '', url);
    }
  }
  for (const button of all('[data-language]')) button.addEventListener('click', () => setLanguage(button.dataset.language, true));
  const initialLanguage = query().get('lang');
  if (initialLanguage === 'en' || initialLanguage === 'zh') {
    try { localStorage.setItem('zsh-language', initialLanguage); } catch {}
  }
  setWorkTab(requestedWorkTab());
  setLanguage(root.dataset.lang);

  // Fade sections at the viewport edges in both scroll directions. Long
  // sections stay fully opaque throughout their readable middle portion.
  const fadeTargets = all(isHome
    ? '.hero, .work-module, .profile-card, .about-copy, .resume-block, .contact-inner'
    : '.detail-heading, .film-stage, .project-notes, .proofs, .asset-connections, .production-assets, .poster-section, .next-inner, .contact-inner');
  let fadePending = false;
  function updateSectionFades() {
    const height = window.innerHeight;
    const header = document.querySelector('.site-header').getBoundingClientRect().height;
    for (const target of fadeTargets) {
      if (reducedMotion.matches) {
        target.style.removeProperty('--section-opacity');
        target.removeAttribute('data-scroll-fade');
        continue;
      }
      const rect = target.getBoundingClientRect();
      const entering = Math.min(1, Math.max(0, (height-rect.top)/(height*.22)));
      const leaving = Math.min(1, Math.max(0, (rect.bottom-header)/(height*.22)));
      const opacity = target.contains(document.activeElement) ? 1 : Math.min(entering, leaving);
      target.style.setProperty('--section-opacity', opacity.toFixed(3));
      target.setAttribute('data-scroll-fade', '');
    }
    fadePending = false;
  }
  function requestSectionFades() {
    if (!fadePending) {
      fadePending = true;
      requestAnimationFrame(updateSectionFades);
    }
  }
  window.addEventListener('scroll', requestSectionFades, {passive:true});
  window.addEventListener('resize', requestSectionFades, {passive:true});
  window.addEventListener('pageshow', requestSectionFades);
  window.addEventListener('load', requestSectionFades);
  document.addEventListener('focusin', requestSectionFades);
  document.addEventListener('focusout', requestSectionFades);
  reducedMotion.addEventListener('change', requestSectionFades);
  requestSectionFades();

  if (isHome) {
    const sections = ['home', 'work', 'about', 'contact'].map(id => document.getElementById(id));
    const navLinks = all('[data-nav]');
    let pending = false;
    function markCurrent() {
      const marker = Math.min(160, window.innerHeight * 0.25);
      let visible = 'home';
      for (const section of sections) if (section.getBoundingClientRect().top <= marker) visible = section.id;
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 3) visible = 'contact';
      for (const link of navLinks) {
        if (link.dataset.nav === visible) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
      pending = false;
    }
    const requestMark = () => { if (!pending) { pending = true; requestAnimationFrame(markCurrent); } };
    window.addEventListener('scroll', requestMark, {passive:true});
    window.addEventListener('resize', requestMark, {passive:true});
    window.addEventListener('pageshow', requestMark);
    markCurrent();
  }
  window.addEventListener('pagehide', () => {
    if (heroVideo) heroVideo.pause();
    for (const dialog of all('dialog[open]')) dialog.close();
  });
  window.addEventListener('pageshow', event => {
    updateReelPlayback();
    if (!event.persisted) return;
    const fromUrl = query().get('lang');
    let language = root.dataset.lang;
    try { language = localStorage.getItem('zsh-language') || language; } catch {}
    setLanguage(fromUrl === 'zh' || fromUrl === 'en' ? fromUrl : language);
    setFilter(query().get('category'));
  });
})();
