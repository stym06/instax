(() => {
  if (document.getElementById('instax-tools')) return;
  let enabled = false;
  let active = null;
  let pending = false;
  let lastWheel = 0;
  let row = null;
  let rowMinHeight = '';
  let originalTabIndex = null;
  let route = location.pathname;
  let thread = null;
  let returning = null;
  let threadList = null;
  let originRow = null;
  let threadTimer = null;
  let syncFrame = null;
  let threadPreview = null;
  const tools = document.createElement('div');
  tools.id = 'instax-tools';
  const toggle = document.createElement('button');
  toggle.id = 'instax-toggle';
  toggle.type = 'button';
  toggle.title = 'Toggle focused reading';
  const reelsIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  reelsIcon.setAttribute('viewBox', '0 0 24 24');
  reelsIcon.setAttribute('aria-hidden', 'true');
  reelsIcon.innerHTML = '<rect x="3" y="3" width="18" height="18" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 9h18M8 3l4 6m3-6 4 6" fill="none" stroke="currentColor" stroke-width="2"/><path d="m10 12 6 3-6 3z" fill="currentColor"/>';
  const toggleLabel = document.createElement('span');
  const newBadge = document.createElement('small');
  newBadge.id = 'instax-new-badge';
  newBadge.textContent = 'New';
  newBadge.hidden = true;
  newBadge.setAttribute('aria-hidden', 'true');
  toggle.append(reelsIcon, toggleLabel, newBadge);
  let openedReels = false;
  const storage = globalThis.chrome?.storage;
  function updateBadge(discovered) {
    newBadge.hidden = openedReels || discovered !== false;
    toggle.title = newBadge.hidden ? 'Toggle focused reading' : 'New: try focused reading';
    toggle.setAttribute('aria-label', newBadge.hidden ? toggleLabel.textContent : 'Reels — New');
  }
  if (storage?.local) {
    storage.local.get('reelsDiscovered').then(state => updateBadge(state.reelsDiscovered)).catch(() => {});
    storage.onChanged.addListener((changes, area) => {
      if (area === 'local' && changes.reelsDiscovered) updateBadge(changes.reelsDiscovered.newValue);
    });
  }
  const previous = document.createElement('button');
  previous.textContent = '↑';
  previous.setAttribute('aria-label', 'Previous post');
  const next = document.createElement('button');
  next.textContent = '↓';
  next.setAttribute('aria-label', 'Next post');
  const hint = document.createElement('span');
  hint.textContent = '↑ ↓ navigate · L like · B bookmark · R reply · T repost · Esc exit';
  tools.append(toggle, previous, next, hint);

  const header = document.createElement('div');
  header.id = 'instax-header';
  const logo = document.createElement('a');
  logo.href = '/home';
  logo.setAttribute('aria-label', 'X home');
  logo.innerHTML = '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path fill="currentColor" d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.64 7.584H.47l8.6-9.835L0 1.154h7.594l5.243 6.932zM17.61 20.644h2.039L6.487 3.24H4.3z"/></svg>';
  const feed = document.createElement('a');
  feed.href = '/home';
  feed.textContent = 'Feed';
  header.append(logo, feed);
  const replies = document.createElement('button');
  replies.id = 'instax-replies-toggle';
  replies.textContent = '→';
  replies.setAttribute('aria-label', 'Show replies');
  replies.setAttribute('aria-expanded', 'false');
  const threadHeading = document.createElement('div');
  threadHeading.id = 'instax-thread-heading';
  threadHeading.textContent = 'Replies';
  const threadStatus = document.createElement('div');
  threadStatus.id = 'instax-thread-status';
  threadStatus.setAttribute('role', 'status');
  document.body.append(tools, header, replies, threadHeading, threadStatus);

  function mountToggle() {
    // X replaces navigation during hydration and route changes. Reuse the same
    // button so its state and click handler survive those replacements.
    const navigation = [...document.querySelectorAll('nav')].find(nav => nav.querySelector('a[href="/home"]'));
    const target = !enabled && navigation ? navigation : tools;
    if (toggle.parentElement !== target) {
      if (target === tools) tools.prepend(toggle);
      else {
        const home = navigation.querySelector('a[href="/home"]');
        let item = home;
        while (item.parentElement !== navigation) item = item.parentElement;
        item.after(toggle);
      }
    }
    const inSidebar = target !== tools;
    toggle.classList.toggle('instax-sidebar-toggle', inSidebar);
    tools.hidden = !enabled && inSidebar;
  }

  const posts = () => [...document.querySelectorAll('main article')].filter(el => !el.parentElement.closest('article') && permalink(el));
  function permalink(post) {
    const links = [...post.querySelectorAll('a[href]')].filter(link => {
      if (link.closest('article') !== post) return false;
      // In post detail, quote links precede the original post's timestamp.
      const quote = link.closest('.embedded-tweet, [data-testid="quoteTweet"], div[role="link"]');
      return !quote || !post.contains(quote);
    });
    return links.find(link => /^\/[^/]+\/status\/\d+$/.test(link.getAttribute('href'))) ||
      links.find(link => /^\/[^/]+\/status\/\d+\/history$/.test(link.getAttribute('href')));
  }
  const postPath = post => post && permalink(post)?.getAttribute('href').replace(/\/history$/, '');
  function release() {
    if (active) {
      active.classList.remove('instax-active');
      if (originalTabIndex === null) active.removeAttribute('tabindex');
      else active.setAttribute('tabindex', originalTabIndex);
    }
    if (row) row.style.minHeight = rowMinHeight;
    row = null;
  }
  function select(post, scroll = true, focus = true) {
    if (!post) return;
    active?.querySelectorAll('video').forEach(video => video.pause());
    release();
    if (scroll) post.scrollIntoView({block: 'center', behavior: 'instant'});
    active = post;
    originalTabIndex = post.getAttribute('tabindex');
    row = post.parentElement;
    rowMinHeight = row.style.minHeight;
    row.style.minHeight = `${row.getBoundingClientRect().height}px`;
    active.classList.add('instax-active');
    active.scrollTop = 0;
    active.setAttribute('tabindex', '-1');
    if (focus) active.focus({preventScroll: true});
  }
  function clearThreadLayout() {
    threadList?.classList.remove('instax-thread-list');
    originRow?.classList.remove('instax-origin-row');
    document.querySelectorAll('.instax-reply').forEach(post => post.classList.remove('instax-reply'));
    threadList = originRow = null;
  }
  function clearThreadPreview() {
    threadPreview?.remove();
    threadPreview = null;
  }
  function showThreadPreview() {
    if (!active) return;
    clearThreadPreview();
    threadPreview = active.cloneNode(true);
    threadPreview.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
    threadPreview.id = 'instax-thread-preview';
    threadPreview.inert = true;
    threadPreview.setAttribute('aria-hidden', 'true');
    document.body.append(threadPreview);
    threadPreview.scrollTop = active.scrollTop;
  }
  function updateThreadToggle() {
    document.documentElement.classList.toggle('instax-thread-open', !!thread);
    replies.textContent = thread ? '←' : '→';
    replies.setAttribute('aria-expanded', String(!!thread));
    replies.setAttribute('aria-label', thread ? 'Hide replies' : 'Show replies');
    replies.disabled = !!returning || !!thread?.closeRequested;
  }
  function closeThread(direction = 0) {
    if (!thread) return;
    // Finish the pending push before going back; otherwise back() can leave Home.
    if (location.pathname !== thread.path) {
      thread.closeRequested = {direction};
      updateThreadToggle();
      return;
    }
    clearTimeout(threadTimer);
    const previousThread = thread;
    const previousList = threadList;
    if (previousThread.from !== previousThread.path) showThreadPreview();
    thread = null;
    clearThreadLayout();
    if (previousThread.from !== previousThread.path) {
      returning = {...previousThread, direction, sourceList: previousList};
      history.back();
    } else clearThreadPreview();
    updateThreadToggle();
  }
  function openThread() {
    if (!active || returning) return;
    if (thread) { closeThread(); return; }
    const link = permalink(active);
    if (!link) return;
    thread = {
      path: postPath(active), from: location.pathname,
      sourceList: active.closest('ul') || active.closest('section[role="region"]')
    };
    if (thread.from !== thread.path) showThreadPreview();
    setThreadStatus('Loading replies…');
    updateThreadToggle();
    threadTimer = setTimeout(() => {
      if (thread) {
        setThreadStatus('Replies are taking a while to load. Close and reopen to retry.');
      }
    }, 12000);
    if (location.pathname === thread.path) syncThread();
    else link.click();
  }
  function setThreadStatus(message = '') {
    const loading = message === 'Loading replies…';
    threadStatus.classList.toggle('instax-loading', loading);
    if (loading) threadStatus.setAttribute('aria-label', 'Loading replies');
    else threadStatus.removeAttribute('aria-label');
    const text = loading ? '' : message;
    if (threadStatus.textContent !== text) threadStatus.textContent = text;
    threadStatus.hidden = !message;
  }
  function syncThread() {
    if (!thread || location.pathname !== thread.path) return;
    if (thread.closeRequested) { closeThread(thread.closeRequested.direction); return; }
    const available = posts();
    const original = available.find(post => postPath(post) === thread.path);
    if (!original) {
      // X may replace the entire timeline after navigation. Never leave a blank pane.
      if (!threadPreview) showThreadPreview();
      if (threadStatus.hidden) setThreadStatus('Loading replies…');
      return;
    }
    const list = original.closest('ul') || original.closest('section[role="region"]');
    // The URL updates before the old Home timeline unmounts. It is not a conversation.
    if (!list || (thread.from !== thread.path && list === thread.sourceList)) {
      if (!threadPreview) showThreadPreview();
      if (threadStatus.hidden) setThreadStatus('Loading replies…');
      return;
    }
    if (active !== original) select(original, false, false);
    if (list !== threadList) {
      clearThreadLayout();
      threadList = list;
      threadList.classList.add('instax-thread-list');
      originRow = original.closest('li') || original.parentElement;
      originRow.classList.add('instax-origin-row');
      threadList.scrollTop = 0;
    }
    clearThreadPreview();
    const loaded = available.filter(post => post !== original && list.contains(post));
    loaded.forEach(post => post.classList.add('instax-reply'));
    if (loaded.length) {
      clearTimeout(threadTimer);
      setThreadStatus();
    } else {
      // An empty virtual list during hydration is not evidence that there are no replies.
      if (threadStatus.hidden) setThreadStatus('Loading replies…');
    }
  }
  function setEnabled(value) {
    if (!value) {
      clearTimeout(threadTimer);
      thread = returning = null;
      clearThreadLayout();
      clearThreadPreview();
      updateThreadToggle();
    }
    enabled = value;
    document.documentElement.classList.toggle('instax-on', value);
    toggleLabel.textContent = value ? 'Exit reels' : 'Reels';
    toggle.setAttribute('aria-label', toggleLabel.textContent);
    if (value) {
      openedReels = true;
      updateBadge(true);
      storage?.local.set({reelsDiscovered: true}).catch(() => {});
    }
    toggle.setAttribute('aria-pressed', String(value));
    previous.hidden = next.hidden = hint.hidden = !value;
    mountToggle();
    if (value) {
      const available = posts();
      select(available.find(post => post.getBoundingClientRect().bottom > 100) || available[0]);
    } else {
      pending = false;
      release();
      active?.scrollIntoView({block: 'center', behavior: 'instant'});
      active = null;
    }
  }
  function move(direction) {
    if (thread) { closeThread(direction); return; }
    pending = false;
    const available = posts();
    const target = available[available.indexOf(active) + direction];
    if (target) select(target);
    else if (direction > 0) {
      pending = true;
      window.scrollBy({top: innerHeight * .8, behavior: 'instant'});
    }
  }
  function action(testIds, label) {
    const controls = [...(active?.querySelectorAll('button, [role="button"], [role="checkbox"]') || [])];
    controls.find(el => el.closest('article') === active &&
      (testIds.includes(el.getAttribute('data-testid')) || label.test(el.getAttribute('aria-label') || '')))?.click();
  }
  toggle.onclick = () => setEnabled(!enabled);
  previous.onclick = () => move(-1);
  next.onclick = () => move(1);
  replies.onclick = openThread;
  window.addEventListener('keydown', event => {
    if (!enabled || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
    if (event.target.closest('input, textarea, [contenteditable="true"], [role="textbox"]')) return;
    if (document.querySelector('[role="dialog"], [role="menu"], [aria-modal="true"]')) return;
    const key = event.key.toLowerCase();
    if (!['arrowdown', 'arrowup', 'arrowright', 'arrowleft', 'j', 'k', 'l', 'b', 'r', 't', 'escape', ' '].includes(key)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (event.repeat && ['l', 'b', 'r', 't', 'arrowright', 'arrowleft'].includes(key)) return;
    if (['arrowdown', 'j'].includes(key)) move(1);
    if (['arrowup', 'k'].includes(key)) move(-1);
    if (key === 'arrowright' && !thread) openThread();
    if (key === 'arrowleft' && thread) closeThread();
    if (key === 'escape') thread ? closeThread() : setEnabled(false);
    if (key === 'l') action(['like', 'unlike'], /(?:Likes?\. (?:Unl|L)ike|^(?:Like|Unlike)$)/i);
    if (key === 'b') action(['bookmark', 'removeBookmark'], /bookmark/i);
    if (key === 'r') action(['reply'], /repl(?:y|ies).*reply|^reply$/i);
    if (key === 't') action(['retweet', 'unretweet'], /reposts?\. (?:undo )?repost|^repost$/i);
    if (key === ' ') {
      const video = active?.querySelector('video');
      if (video) video.paused ? video.play().catch(() => {}) : video.pause();
    }
  }, true);
  document.addEventListener('wheel', event => {
    if (!enabled || event.ctrlKey || event.target.closest('.instax-thread-list, .instax-overlay') || document.querySelector('[role="dialog"], [role="menu"]')) return;
    const canScroll = active && active.scrollHeight > active.clientHeight + 2;
    if (canScroll && ((event.deltaY > 0 && active.scrollTop + active.clientHeight < active.scrollHeight - 2) || (event.deltaY < 0 && active.scrollTop > 0))) return;
    event.preventDefault();
    if (Math.abs(event.deltaY) > 18 && Date.now() - lastWheel > 500) {
      lastWheel = Date.now();
      move(Math.sign(event.deltaY));
    }
  }, {passive: false});
  function revealOverlays() {
    const overlays = document.querySelectorAll('[role="dialog"], [role="menu"], [role="tooltip"], [data-testid="HoverCard"], [data-slot*="hover-card"]');
    overlays.forEach(el => el.classList.add('instax-overlay'));
    // Both X layouts portal profile previews outside the timeline.
    document.querySelectorAll('a[href$="/verified_followers"], a[href$="/followers"]').forEach(link => {
      if (link.closest('main, nav, aside, header, #instax-header')) return;
      let parent = link.parentElement;
      while (parent && parent !== document.body) {
        if (['fixed', 'absolute'].includes(getComputedStyle(parent).position)) {
          parent.classList.add('instax-overlay');
          break;
        }
        parent = parent.parentElement;
      }
    });
  }
  function sync() {
    mountToggle();
    if (route !== location.pathname) {
      route = location.pathname;
      if (!(thread && route === thread.path) && !(returning && route === returning.from)) setEnabled(false);
    }
    if (!enabled) return;
    revealOverlays();
    if (returning) {
      if (location.pathname !== returning.from) return;
      const target = posts().find(post => postPath(post) === returning.path &&
        (post.closest('ul') || post.closest('section[role="region"]')) !== returning.sourceList);
      if (target) {
        const direction = returning.direction;
        returning = null;
        updateThreadToggle();
        select(target);
        clearThreadPreview();
        if (direction) move(direction);
      }
      return;
    }
    if (thread) { syncThread(); return; }
    if (!active?.isConnected) select(posts()[0]);
    if (pending) {
      const available = posts();
      const candidate = available[available.indexOf(active) + 1];
      if (candidate) { pending = false; select(candidate); }
    }
  }
  function scheduleSync() {
    if (syncFrame !== null) return;
    syncFrame = requestAnimationFrame(() => {
      syncFrame = null;
      sync();
    });
  }
  new MutationObserver(scheduleSync).observe(document.body, {childList: true, subtree: true});
  window.addEventListener('popstate', scheduleSync);
  setEnabled(false);
})();
