'use strict';
(() => {
  const tracks = [
    {
      title: 'Tum Jo Aaye',
      subtitle: 'Evergreen Hindi Melody',
      videoId: 'xtoUfyFoVck',
      ytUrl: 'https://www.youtube.com/watch?v=xtoUfyFoVck',
      lines: [
        'Tum jo aaye zindagi mein baat ban gayi…',
        'Ishq mazhab, ishq meri zaat ban gayi…'
      ]
    },
    {
      title: 'Tum Hi Ho',
      subtitle: 'Aashiqui 2 · Arijit Singh',
      videoId: 'Umqb9KENgmk',
      ytUrl: 'https://www.youtube.com/watch?v=Umqb9KENgmk',
      lines: [
        'Kyunki tum hi ho, ab tum hi ho…',
        'Zindagi ab tum hi ho, chain bhi mera dard bhi…'
      ]
    },
    {
      title: 'Pehli Nazar Mein',
      subtitle: 'Race · Atif Aslam',
      videoId: 'MofpuI_Vg_U',
      ytUrl: 'https://www.youtube.com/watch?v=MofpuI_Vg_U',
      lines: [
        'Pehli nazar mein kaisa jaadu kar diya…',
        'Tera ban baitha hai mera jiya…'
      ]
    },
    {
      title: 'Tera Ban Jaunga',
      subtitle: 'Kabir Singh · Akhil & Tulsi',
      videoId: 'Qdz5n1Xe5Qo',
      ytUrl: 'https://www.youtube.com/watch?v=Qdz5n1Xe5Qo',
      lines: [
        'Main tera ban jaunga, har pal tera saath nibhaunga…',
        'Tu haath thaam le mera, duniya bhula dunga…'
      ]
    },
    {
      title: 'Raataan Lambiyan',
      subtitle: 'Shershaah · Jubin & Asees',
      videoId: 'gvyUuxdRdR4',
      ytUrl: 'https://www.youtube.com/watch?v=gvyUuxdRdR4',
      lines: [
        'Kaatun kaise raataan o saawre…',
        'Jiya nahi jaata sun baawre…'
      ]
    }
  ];

  function extractYouTubeId(input) {
    const raw = (input || '').trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) return raw;
    try {
      const u = new URL(raw);
      if (u.hostname.includes('youtu.be')) {
        const id = u.pathname.split('/').filter(Boolean)[0];
        if (id && /^[a-zA-Z0-9_-]{11}$/.test(id)) return id;
      }
      const v = u.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const m = u.pathname.match(/\/(?:embed|shorts|live)\/([a-zA-Z0-9_-]{11})/);
      if (m) return m[1];
    } catch (_) {}
    return null;
  }

  const widget = document.createElement('aside');
  widget.className = 'love-player';
  widget.setAttribute('aria-label', 'Romantic YouTube music player');
  widget.innerHTML = `
    <div class="lp-pill">
      <button class="lp-play" id="lp-play" aria-label="Play romantic song" title="Play / Pause love song">
        <span class="lp-icon">▶</span>
      </button>
      <div class="lp-meta" id="lp-toggle-panel" role="button" tabindex="0" aria-expanded="false" title="Open romantic playlist">
        <div class="lp-title-row">
          <span class="lp-heart">♥</span>
          <strong id="lp-title">Tum Jo Aaye</strong>
          <span class="lp-bars" aria-hidden="true"><i></i><i></i><i></i></span>
        </div>
        <small id="lp-lyric">Evergreen Hindi Melody · Tap play ♥</small>
      </div>
      <div class="lp-quick-nav">
        <button class="lp-mini-btn" id="lp-quick-prev" aria-label="Previous love song" title="Previous song">‹</button>
        <button class="lp-mini-btn" id="lp-quick-next" aria-label="Next love song" title="Next song">›</button>
        <button class="lp-expand" id="lp-expand" aria-label="Show playlist" aria-expanded="false" title="Playlist">▾</button>
      </div>
    </div>
    <div class="lp-drawer" id="lp-drawer" hidden>
      <div class="lp-drawer-head">
        <span>LOVE SONGS PLAYLIST</span>
        <div class="lp-nav">
          <button id="lp-prev" aria-label="Previous love song">←</button>
          <button id="lp-next" aria-label="Next love song">→</button>
        </div>
      </div>
      <div class="lp-list" id="lp-list"></div>
      <div class="lp-yt-wrap visible" id="lp-yt-wrap">
        <div id="lp-yt-mount"></div>
        <a class="lp-yt-fallback" id="lp-yt-fallback" href="https://www.youtube.com/watch?v=xtoUfyFoVck" target="_blank" rel="noopener noreferrer" hidden>Open song on YouTube ↗</a>
      </div>
      <form class="lp-yt-add" id="lp-yt-form">
        <input id="lp-yt-input" type="url" placeholder="Paste any YouTube song link…" aria-label="Paste YouTube song link">
        <button type="submit">Play</button>
      </form>
      <div class="lp-vol-row">
        <span>Volume</span>
        <input id="lp-vol" type="range" min="0" max="100" value="80" aria-label="Music volume">
      </div>
      <label class="lp-upload">
        <input id="lp-file" type="file" accept="audio/*" hidden>
        <span>+ Or play your own MP3 file</span>
      </label>
    </div>
  `;
  document.body.appendChild(widget);

  const playBtn = widget.querySelector('#lp-play');
  const iconEl = playBtn.querySelector('.lp-icon');
  const titleEl = widget.querySelector('#lp-title');
  const lyricEl = widget.querySelector('#lp-lyric');
  const expandBtn = widget.querySelector('#lp-expand');
  const togglePanel = widget.querySelector('#lp-toggle-panel');
  const drawer = widget.querySelector('#lp-drawer');
  const listEl = widget.querySelector('#lp-list');
  const volInput = widget.querySelector('#lp-vol');
  const fileInput = widget.querySelector('#lp-file');
  const ytWrap = widget.querySelector('#lp-yt-wrap');
  const ytFallback = widget.querySelector('#lp-yt-fallback');
  const ytForm = widget.querySelector('#lp-yt-form');
  const ytInput = widget.querySelector('#lp-yt-input');

  let current = 0;
  let playing = false;
  let userPaused = false;
  let autoArmed = true;
  let customUrl = null;
  let customAudio = null;
  let customName = '';

  let ytPlayer = null;
  let ytReady = false;
  let ytPendingAction = null; // 'play' | 'cue' | null
  let ytError = false;
  let lyricTimer = null;
  let lineIndex = 0;

  function renderList() {
    listEl.innerHTML =
      tracks
        .map(
          (t, i) => `
      <button class="lp-track ${!customAudio && i === current ? 'active' : ''}" data-idx="${i}">
        <span><b>${String(i + 1).padStart(2, '0')}</b> ${t.title}</span>
        <small>${t.subtitle}</small>
      </button>
    `
        )
        .join('') +
      (customAudio
        ? `
      <button class="lp-track active" data-custom="1">
        <span><b>♫</b> ${customName}</span>
        <small>Your MP3</small>
      </button>
    `
        : '');
  }
  renderList();

  function startLyricCycle() {
    if (lyricTimer) clearInterval(lyricTimer);
    lyricTimer = setInterval(() => {
      if (!playing || customAudio) return;
      const t = tracks[current];
      if (!t || !t.lines || !t.lines.length) return;
      lineIndex = (lineIndex + 1) % t.lines.length;
      if (!ytError) lyricEl.textContent = t.lines[lineIndex];
    }, 4500);
  }

  function initYouTubeAPI() {
    if (window.YT && window.YT.Player) {
      createYTPlayer();
      return;
    }
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevReady === 'function') prevReady();
      createYTPlayer();
    };
    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      s.async = true;
      document.head.appendChild(s);
    }
  }

  function createYTPlayer() {
    if (ytPlayer) return;
    const t = tracks[current];
    ytPlayer = new window.YT.Player('lp-yt-mount', {
      width: '280',
      height: '158',
      videoId: t.videoId,
      playerVars: {
        autoplay: 0,
        controls: 1,
        rel: 0,
        modestbranding: 1,
        playsinline: 1,
        origin: location.protocol.startsWith('http') ? location.origin : undefined
      },
      events: {
        onReady: () => {
          ytReady = true;
          ytPlayer.setVolume(Number(volInput.value));
          const activeTrack = tracks[current];
          if (ytPendingAction === 'play' && !customAudio) {
            ytPendingAction = null;
            ytPlayer.loadVideoById(activeTrack.videoId);
            ytPlayer.playVideo();
          }
        },
        onStateChange: ev => {
          if (customAudio) return;
          if (ev.data === window.YT.PlayerState.PLAYING) {
            playing = true;
            ytError = false;
            ytFallback.hidden = true;
            startLyricCycle();
            updateUI();
          } else if (ev.data === window.YT.PlayerState.PAUSED) {
            playing = false;
            updateUI();
          } else if (ev.data === window.YT.PlayerState.ENDED) {
            // Auto-advance to next love song when one ends!
            selectTrack(current + 1);
          }
        },
        onError: () => {
          ytError = true;
          if (!customAudio) {
            playing = false;
            ytFallback.href = tracks[current].ytUrl;
            ytFallback.hidden = false;
            updateUI();
          }
        }
      }
    });
  }

  initYouTubeAPI();

  function updateUI() {
    widget.classList.toggle('playing', playing);
    ytWrap.classList.toggle('visible', !customAudio);
    iconEl.textContent = playing ? '❚❚' : '▶';
    playBtn.setAttribute('aria-label', playing ? 'Pause romantic song' : 'Play romantic song');

    if (customAudio) {
      titleEl.textContent = customName || 'Couple Song';
      lyricEl.textContent = playing ? 'Playing your selected song ♥' : 'Paused — tap play';
    } else {
      const t = tracks[current];
      titleEl.textContent = t.title;
      ytFallback.href = t.ytUrl;
      if (ytError) {
        lyricEl.textContent = 'Embed restricted — tap YouTube link ↗';
      } else {
        lyricEl.textContent = playing ? t.lines[lineIndex % t.lines.length] : `${t.subtitle} · Tap play ♥`;
      }
    }
    renderList();
  }

  function startMusic() {
    if (customAudio) {
      if (ytPlayer && ytReady) {
        try { ytPlayer.pauseVideo(); } catch (_) {}
      }
      customAudio.volume = Number(volInput.value) / 100;
      customAudio.play().then(() => {
        playing = true;
        updateUI();
      }).catch(() => {});
      return;
    }

    initYouTubeAPI();
    ytError = false;
    ytFallback.hidden = true;
    playing = true;
    if (ytPlayer && ytReady) {
      ytPlayer.setVolume(Number(volInput.value));
      ytPlayer.playVideo();
      startLyricCycle();
    } else {
      ytPendingAction = 'play';
    }
    updateUI();
  }

  function pauseMusic() {
    playing = false;
    ytPendingAction = null;
    if (ytPlayer && ytReady) {
      try { ytPlayer.pauseVideo(); } catch (_) {}
    }
    if (customAudio) customAudio.pause();
    updateUI();
  }

  function selectTrack(idx) {
    if (customAudio) {
      customAudio.pause();
      customAudio = null;
      if (customUrl) {
        URL.revokeObjectURL(customUrl);
        customUrl = null;
      }
    }
    current = (idx + tracks.length) % tracks.length;
    lineIndex = 0;
    ytError = false;
    ytFallback.hidden = true;
    userPaused = false;
    autoArmed = false;
    playing = true;

    const t = tracks[current];
    if (ytPlayer && ytReady) {
      ytPlayer.setVolume(Number(volInput.value));
      ytPlayer.loadVideoById(t.videoId);
      startLyricCycle();
    } else {
      ytPendingAction = 'play';
      initYouTubeAPI();
    }
    updateUI();
  }

  playBtn.onclick = () => {
    autoArmed = false;
    if (playing) {
      userPaused = true;
      pauseMusic();
    } else {
      userPaused = false;
      startMusic();
    }
  };

  function toggleDrawer() {
    const open = drawer.hidden;
    drawer.hidden = !open;
    expandBtn.setAttribute('aria-expanded', String(open));
    togglePanel.setAttribute('aria-expanded', String(open));
    expandBtn.textContent = open ? '▴' : '▾';
  }
  expandBtn.onclick = toggleDrawer;
  togglePanel.onclick = toggleDrawer;
  togglePanel.onkeydown = e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleDrawer();
    }
  };

  widget.querySelector('#lp-prev').onclick = () => selectTrack(current - 1);
  widget.querySelector('#lp-next').onclick = () => selectTrack(current + 1);
  widget.querySelector('#lp-quick-prev').onclick = () => selectTrack(current - 1);
  widget.querySelector('#lp-quick-next').onclick = () => selectTrack(current + 1);

  listEl.addEventListener('click', e => {
    const btn = e.target.closest('.lp-track');
    if (!btn) return;
    if (btn.dataset.idx !== undefined) {
      selectTrack(+btn.dataset.idx);
    }
  });

  if (ytForm) {
    ytForm.addEventListener('submit', e => {
      e.preventDefault();
      const vid = extractYouTubeId(ytInput.value);
      if (!vid) {
        ytInput.value = '';
        ytInput.placeholder = 'Invalid YouTube URL — try again';
        return;
      }
      tracks.push({
        title: `Couple Song #${tracks.length + 1}`,
        subtitle: 'Custom YouTube Link',
        videoId: vid,
        ytUrl: `https://www.youtube.com/watch?v=${vid}`,
        lines: ['Playing your custom YouTube love song ♥']
      });
      ytInput.value = '';
      selectTrack(tracks.length - 1);
    });
  }

  volInput.addEventListener('input', () => {
    const pct = Number(volInput.value);
    const v = pct / 100;
    if (customAudio) customAudio.volume = v;
    if (ytPlayer && ytReady) {
      try { ytPlayer.setVolume(pct); } catch (_) {}
    }
  });

  fileInput.addEventListener('change', () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    if (ytPlayer && ytReady) {
      try { ytPlayer.pauseVideo(); } catch (_) {}
    }
    if (customAudio) customAudio.pause();
    if (customUrl) URL.revokeObjectURL(customUrl);
    customUrl = URL.createObjectURL(file);
    customAudio = new Audio(customUrl);
    customAudio.loop = true;
    customName = file.name.replace(/\.[^.]+$/, '').slice(0, 26);
    userPaused = false;
    autoArmed = false;
    startMusic();
  });

  function unlockAndPlay(e) {
    if (e && e.target && e.target.closest && e.target.closest('.love-player')) return;
    if (!autoArmed || userPaused || playing) return;
    autoArmed = false;
    startMusic();
    ['pointerdown', 'keydown'].forEach(ev => window.removeEventListener(ev, unlockAndPlay));
  }
  ['pointerdown', 'keydown'].forEach(ev => window.addEventListener(ev, unlockAndPlay, { passive: true }));

  window.bloomStartMusic = () => {
    userPaused = false;
    autoArmed = false;
    if (!playing) startMusic();
  };

  updateUI();
})();
