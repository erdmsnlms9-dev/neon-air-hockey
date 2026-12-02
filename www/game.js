(() => {
  'use strict';

  // ═══ Constants ═══════════════════════════════
  const TABLE_W = 540;
  const TABLE_H = 960;
  const PUCK_R = 24;
  const PADDLE_R = 38;
  const MEGA_PADDLE_R = 54;
  const GOAL_W_NORMAL = 200;
  const GOAL_W_WIDE = 300;
  const CORNER_R = 36;
  const SUBSTEPS = 8;

  const POWER_DURATIONS = {
    wideGoal: 8.0,
    megaPaddle: 8.0,
    halfWall: 6.0,
    unstoppable: 8.0,
    freeze: 4.5,
  };

  const POWER_LABELS = {
    wideGoal: '🥅 GENİŞ KALE',
    megaPaddle: '🛡️ DEV TUTMAÇ',
    halfWall: '🚧 ORTA DUVAR',
    unstoppable: '🔥 HAYALET ŞUT',
    freeze: '❄️ DONDURMA',
  };

  const I18N = {
    tr: {
      brandSub: 'Yüksek Hızlı Mobil Air Hockey',
      play2pTitle: '2 KİŞİLİK (TEK TELEFON)',
      play2pSub: 'Karşılıklı Çoklu Dokunmatik Düello',
      onlineTitle: 'ONLİNE OYNA',
      onlineSub: 'İnternetten Arkadaşınla Karşılaş',
      btTitle: 'BLUETOOTH OYNA',
      btSub: 'İnternetsiz Yakın Telefon Düellosu',
      playAiTitle: '1 KİŞİLİK (YAPAY ZEKA)',
      playAiSub: 'Akıllı Rakibe Karşı Mücadele',
      diffEasy: 'Kolay', diffMedium: 'Orta', diffHard: 'Zor', diffInsane: 'Efsane',
      scoreLimit: 'Hedef Skor', arenaTheme: 'Arena Teması',
      themeIce: 'Buz', themeClassic: 'Klasik', themeLava: 'Lav', themeSpace: 'Uzay',
      paddleColor: 'Tutmaç Rengi', puckColor: 'Top Rengi', gameSpeed: 'Oyun Hızı',
      soundOn: '🔊 Ses Açık', soundOff: '🔇 Ses Kapalı',
      hapticOn: '📳 Titreşim Açık', hapticOff: '📴 Titreşim Kapalı',
      pausedTitle: 'OYUN DURAKLATILDI', resume: 'Devam Et', restart: 'Yeniden Başlat', mainMenu: 'Ana Menü',
      lobbyTitle: '🌐 ONLİNE OYNA', lobbySub: 'İnternetten oda oluştur veya 4 haneli kodla katıl',
      hotspotPh: 'Özel Sunucu IP (boş bırak = otomatik internet)',
      hotspotTip: 'Boş bırakırsan sunucu gerekmeden internet üzerinden P2P bağlanır.',
      btLobbyTitle: '📡 BLUETOOTH DÜELLO',
      btLobbySub: 'İnternetsiz oynamak için bir cihaz oda açsın, diğeri bağlansın',
      btHostBtn: 'Oda Aç (Bekle)', btScanBtn: 'Cihaz Ara & Bağlan',
      btDevicesTitle: 'YAKINDAKİ CİHAZLAR', btScanning: 'Bluetooth cihazları aranıyor...',
      btRescan: 'Tekrar Ara',
      createRoom: 'Oda Oluştur', joinRoom: 'Odaya Katıl', back: 'Geri',
      roomCreated: 'ODA OLUŞTURULDU', shareCode: 'Bu kodu rakibinle paylaş',
      waitingOpp: 'Rakip bekleniyor...', oppJoined: 'Rakip katıldı! ✓',
      startGame: 'Oyunu Başlat', cancel: 'İptal',
      joinRoomTitle: 'ODAYA KATIL', enterCode: 'Arkadaşından aldığın 4 haneli kodu gir',
      joinBtn: 'Katıl', joinedRoom: 'ODAYA KATILDIN', waitingHost: 'Host oyunu başlatıyor...',
      leave: 'Ayrıl', disconnected: 'BAĞLANTI KESİLDİ',
      statMaxSpeed: 'En Yüksek Hız', statHits: 'Toplam Vuruş', statDuration: 'Süre',
      playAgain: 'Tekrar Oyna',
      go: 'BAŞLA!', goal: 'GOL!', waiting: '⏸ BEKLİYOR',
      winYou: 'TEBRİKLER, KAZANDIN!', winAi: 'YAPAY ZEKA KAZANDI!',
      winOpp: 'RAKİP KAZANDI!', winP1: '1. OYUNCU KAZANDI!', winP2: '2. OYUNCU KAZANDI!',
      powerTag: '⚡ 3 GOL GÜCÜ SEÇ',
      powerSelectWait: '⚡ GÜÇ SEÇİLİYOR...',
      goal3Power: '3 GOL GÜCÜ! ⚡',
      pwBtn_wideGoal: 'Geniş Kale', pwBtn_megaPaddle: 'Dev Tutmaç', pwBtn_halfWall: 'Orta Duvar',
      pwBtn_unstoppable: 'Hayalet', pwBtn_freeze: 'Dondur',
      devCredit: 'Geliştirici: by Ercan',
      powerLabels: {
        wideGoal: '🥅 GENİŞ KALE', megaPaddle: '🛡️ DEV TUTMAÇ',
        halfWall: '🚧 ORTA DUVAR', unstoppable: '🔥 HAYALET ŞUT', freeze: '❄️ DONDURMA',
      },
    },
    en: {
      brandSub: 'High-Speed Mobile Air Hockey',
      play2pTitle: '2 PLAYERS (ONE PHONE)',
      play2pSub: 'Head-to-Head Multi-Touch Duel',
      onlineTitle: 'PLAY ONLINE',
      onlineSub: 'Challenge a Friend Over Internet',
      btTitle: 'PLAY BLUETOOTH',
      btSub: 'Offline Nearby Phone Duel',
      playAiTitle: '1 PLAYER (VS AI)',
      playAiSub: 'Battle Against Smart AI',
      diffEasy: 'Easy', diffMedium: 'Medium', diffHard: 'Hard', diffInsane: 'Insane',
      scoreLimit: 'Score Limit', arenaTheme: 'Arena Theme',
      themeIce: 'Ice', themeClassic: 'Classic', themeLava: 'Lava', themeSpace: 'Space',
      paddleColor: 'Paddle Color', puckColor: 'Puck Color', gameSpeed: 'Game Speed',
      soundOn: '🔊 Sound On', soundOff: '🔇 Sound Off',
      hapticOn: '📳 Haptics On', hapticOff: '📴 Haptics Off',
      pausedTitle: 'GAME PAUSED', resume: 'Resume', restart: 'Restart', mainMenu: 'Main Menu',
      lobbyTitle: '🌐 PLAY ONLINE', lobbySub: 'Create an internet room or join with 4-digit code',
      hotspotPh: 'Custom Server IP (leave blank = auto internet P2P)',
      hotspotTip: 'Leave blank to connect directly over the internet without any server.',
      btLobbyTitle: '📡 BLUETOOTH DUEL',
      btLobbySub: 'One phone hosts, the other scans and connects offline',
      btHostBtn: 'Host Room (Wait)', btScanBtn: 'Scan & Connect',
      btDevicesTitle: 'NEARBY DEVICES', btScanning: 'Scanning Bluetooth devices...',
      btRescan: 'Scan Again',
      createRoom: 'Create Room', joinRoom: 'Join Room', back: 'Back',
      roomCreated: 'ROOM CREATED', shareCode: 'Share this code with your opponent',
      waitingOpp: 'Waiting for opponent...', oppJoined: 'Opponent joined! ✓',
      startGame: 'Start Match', cancel: 'Cancel',
      joinRoomTitle: 'JOIN ROOM', enterCode: 'Enter the 4-character room code',
      joinBtn: 'Join', joinedRoom: 'JOINED ROOM', waitingHost: 'Waiting for host to start...',
      leave: 'Leave', disconnected: 'DISCONNECTED',
      statMaxSpeed: 'Top Speed', statHits: 'Total Hits', statDuration: 'Duration',
      playAgain: 'Play Again',
      go: 'GO!', goal: 'GOAL!', waiting: '⏸ WAITING',
      winYou: 'YOU WIN!', winAi: 'AI WINS!',
      winOpp: 'OPPONENT WINS!', winP1: 'PLAYER 1 WINS!', winP2: 'PLAYER 2 WINS!',
      powerTag: '⚡ CHOOSE 3-GOAL POWER',
      powerSelectWait: '⚡ CHOOSING POWER...',
      goal3Power: '3-GOAL POWER! ⚡',
      pwBtn_wideGoal: 'Wide Goal', pwBtn_megaPaddle: 'Mega Paddle', pwBtn_halfWall: 'Center Wall',
      pwBtn_unstoppable: 'Ghost Shot', pwBtn_freeze: 'Freeze',
      devCredit: 'Developer: by Ercan',
      powerLabels: {
        wideGoal: '🥅 WIDE GOAL', megaPaddle: '🛡️ MEGA PADDLE',
        halfWall: '🚧 CENTER WALL', unstoppable: '🔥 GHOST SHOT', freeze: '❄️ FREEZE',
      },
    },
  };

  const GOAL_COLORS = {
    top: '#ff3b5c', // Fixed Crimson Red
    bot: '#22ff88', // Fixed Emerald Green
  };

  const PADDLE_COLORS = {
    cyan: { main: '#00f0ff', dark: '#006b80', core: '#d4feff' },
    pink: { main: '#ff2a6d', dark: '#800f35', core: '#ffd1e0' },
    lime: { main: '#22ff88', dark: '#0b703b', core: '#ccffe4' },
    purple: { main: '#a855f7', dark: '#581c87', core: '#f3e8ff' },
    orange: { main: '#ff7b00', dark: '#8a3c00', core: '#ffe0bd' },
  };

  const PUCK_COLORS = {
    gold: { main: '#ffe600', core: '#fff9b3' },
    lime: { main: '#22ff88', core: '#d4ffea' },
    orange: { main: '#ff6a00', core: '#ffd6b8' },
    white: { main: '#f8fafc', core: '#ffffff' },
    purple: { main: '#c084fc', core: '#f3e8ff' },
  };

  const THEMES = {
    neon: {
      bg: '#060917', tableTop: '#0e1633', tableEdge: '#070b1a',
      grid: 'rgba(0, 240, 255, 0.05)', vents: 'rgba(0, 240, 255, 0.09)',
      wall: '#00f0ff', wallGlow: 'rgba(0, 240, 255, 0.6)',
      railOuter: '#1a2447',
      centerLine: 'rgba(255, 255, 255, 0.18)',
      p1: '#00f0ff', p1Dark: '#006b80', p1Core: '#d4feff',
      p2: '#ff2a6d', p2Dark: '#800f35', p2Core: '#ffd1e0',
      puck: '#ffe600', puckCore: '#fff9b3',
    },
    ice: {
      bg: '#061523', tableTop: '#eaf7ff', tableEdge: '#a5d8f3',
      grid: 'rgba(14, 116, 144, 0.05)', vents: 'rgba(255, 255, 255, 0.45)',
      wall: '#38bdf8', wallGlow: 'rgba(56, 189, 248, 0.65)',
      railOuter: '#0f2942',
      centerLine: 'rgba(220, 38, 38, 0.48)',
      p1: '#0284c7', p1Dark: '#075985', p1Core: '#e0f2fe',
      p2: '#dc2626', p2Dark: '#7f1d1d', p2Core: '#fee2e2',
      puck: '#111827', puckCore: '#4b5563',
    },
    classic: {
      bg: '#120a07', tableTop: '#163828', tableEdge: '#0b1f16',
      grid: 'rgba(255, 255, 255, 0.04)', vents: 'rgba(245, 158, 11, 0.1)',
      wall: '#f59e0b', wallGlow: 'rgba(245, 158, 11, 0.5)',
      railOuter: '#4a2511',
      centerLine: 'rgba(255, 255, 255, 0.25)',
      p1: '#3b82f6', p1Dark: '#1d4ed8', p1Core: '#dbeafe',
      p2: '#ef4444', p2Dark: '#991b1b', p2Core: '#fee2e2',
      puck: '#f8fafc', puckCore: '#cbd5e1',
    },
    lava: {
      bg: '#140502', tableTop: '#240b06', tableEdge: '#0f0402',
      grid: 'rgba(255, 90, 0, 0.06)', vents: 'rgba(255, 140, 0, 0.14)',
      wall: '#ff5500', wallGlow: 'rgba(255, 85, 0, 0.7)',
      railOuter: '#331208',
      centerLine: 'rgba(255, 160, 60, 0.28)',
      p1: '#00f0ff', p1Dark: '#006b80', p1Core: '#d4feff',
      p2: '#ff2a6d', p2Dark: '#800f35', p2Core: '#ffd1e0',
      puck: '#ffe600', puckCore: '#fff9b3',
    },
    space: {
      bg: '#03020a', tableTop: '#100826', tableEdge: '#05030f',
      grid: 'rgba(168, 85, 247, 0.05)', vents: 'rgba(216, 180, 254, 0.12)',
      wall: '#c084fc', wallGlow: 'rgba(192, 132, 252, 0.65)',
      railOuter: '#1c1038',
      centerLine: 'rgba(192, 132, 252, 0.26)',
      p1: '#00f0ff', p1Dark: '#006b80', p1Core: '#d4feff',
      p2: '#f43f5e', p2Dark: '#881337', p2Core: '#ffe4e6',
      puck: '#ffe600', puckCore: '#fff9b3',
    },
  };

  const AI_PRESETS = {
    easy: { maxSpeed: 390, reaction: 0.08, error: 44, aggression: 0.45 },
    medium: { maxSpeed: 600, reaction: 0.14, error: 24, aggression: 0.7 },
    hard: { maxSpeed: 840, reaction: 0.22, error: 10, aggression: 0.9 },
    insane: { maxSpeed: 1120, reaction: 0.34, error: 2, aggression: 1.0 },
  };

  // ═══ DOM ═════════════════════════════════════
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const hudControls = document.getElementById('hudControls');
  const menuOverlay = document.getElementById('menuOverlay');
  const pauseOverlay = document.getElementById('pauseOverlay');
  const gameOverOverlay = document.getElementById('gameOverOverlay');
  const bannerOverlay = document.getElementById('bannerOverlay');
  const bannerContent = document.getElementById('bannerContent');
  const onlineOverlay = document.getElementById('onlineOverlay');
  const p1PowerBar = document.getElementById('p1PowerBar');
  const p2PowerBar = document.getElementById('p2PowerBar');
  const net = window.networkManager;

  // ═══ Game State ══════════════════════════════
  const state = {
    lang: 'tr',
    screen: 'menu',
    mode: '2p',
    aiDiff: 'medium',
    scoreLimit: 7,
    themeKey: 'neon',
    paddleColor: 'cyan',
    puckColor: 'gold',
    speedMode: 'normal',
    scores: { p1: 0, p2: 0 },
    streak: { p1: 0, p2: 0 },
    powerReady: { p1: false, p2: false },
    activePowers: {
      // { owner: 1|2, type: 'wideGoal'|'megaPaddle'|'halfWall', timer: number, duration: number, side: 'left'|'right' }
      list: [],
    },
    stats: { maxSpeedPx: 0, hits: 0, startTime: 0, elapsedSec: 0 },
    shake: 0,
    goalFlash: { active: false, color: '#00f0ff', alpha: 0 },
    countdownTimer: 0,
    countdownStep: 3,
    goalTimer: 0,
    powerResumeTimer: 0,
    lastScorer: 1,
    roundActive: false,
    stuckTimer: 0,
  };

  const view = { dpr: 1, scale: 1, offsetX: 0, offsetY: 0, width: 0, height: 0 };

  const puck = { x: TABLE_W / 2, y: TABLE_H / 2, vx: 0, vy: 0, r: PUCK_R, trail: [] };

  const p1 = {
    x: TABLE_W / 2, y: TABLE_H - 130, vx: 0, vy: 0,
    targetX: TABLE_W / 2, targetY: TABLE_H - 130,
    dragOffsetX: 0, dragOffsetY: 0,
    r: PADDLE_R, targetR: PADDLE_R, pointerId: null,
    ghostTimer: 0, freezeTimer: 0,
  };

  const p2 = {
    x: TABLE_W / 2, y: 130, vx: 0, vy: 0,
    targetX: TABLE_W / 2, targetY: 130,
    dragOffsetX: 0, dragOffsetY: 0,
    r: PADDLE_R, targetR: PADDLE_R, pointerId: null,
    aiTargetX: TABLE_W / 2, aiTargetY: 130,
    ghostTimer: 0, freezeTimer: 0,
  };

  const particles = [];
  const activePointers = new Map();

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.tr[key] || key;
  }

  function powerLabel(type) {
    return (I18N[state.lang]?.powerLabels?.[type]) || POWER_LABELS[type];
  }

  function setLanguage(lang) {
    state.lang = lang === 'en' ? 'en' : 'tr';
    document.documentElement.lang = state.lang;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });
    const customInput = document.getElementById('customServerInput');
    if (customInput) customInput.placeholder = t('hotspotPh');

    // Update power-up bars
    document.querySelectorAll('.power-tag').forEach((el) => { el.textContent = t('powerTag'); });
    ['wideGoal', 'megaPaddle', 'halfWall', 'unstoppable', 'freeze'].forEach((pw) => {
      document.querySelectorAll(`.power-btn[data-power="${pw}"] span:last-child`).forEach((el) => {
        el.textContent = t('pwBtn_' + pw);
      });
    });

    if (typeof syncSoundUI === 'function') syncSoundUI();
    const hBtn = document.getElementById('toggleHaptic');
    if (hBtn) hBtn.textContent = window.soundEngine.hapticEnabled ? t('hapticOn') : t('hapticOff');
  }

  // ═══ Power-Up Helpers ════════════════════════
  function hasPower(owner, type) {
    return state.activePowers.list.some((p) => p.owner === owner && p.type === type);
  }

  function getHalfWall() {
    return state.activePowers.list.find((p) => p.type === 'halfWall') || null;
  }

  function getGoalBounds(isTopGoal) {
    // If P1 activates wideGoal -> top goal (P2's goal) widens
    // If P2 activates wideGoal -> bottom goal (P1's goal) widens
    const isWide = isTopGoal ? hasPower(1, 'wideGoal') : hasPower(2, 'wideGoal');
    const w = isWide ? GOAL_W_WIDE : GOAL_W_NORMAL;
    return {
      w,
      left: (TABLE_W - w) / 2,
      right: (TABLE_W + w) / 2,
      isWide,
    };
  }

  function syncPowerBars() {
    const inGame =
      state.screen === 'playing' ||
      state.screen === 'countdown' ||
      state.screen === 'goal' ||
      state.screen === 'power_select';
    p1PowerBar.classList.toggle('hidden', !(inGame && state.powerReady.p1));
    p2PowerBar.classList.toggle('hidden', !(inGame && state.mode === '2p' && state.powerReady.p2));
  }

  function activatePower(owner, type) {
    if (!state.powerReady[owner === 1 ? 'p1' : 'p2']) return;
    state.powerReady[owner === 1 ? 'p1' : 'p2'] = false;
    syncPowerBars();

    // Remove existing same-type power to refresh cleanly
    state.activePowers.list = state.activePowers.list.filter(
      (p) => !(p.owner === owner && p.type === type)
    );

    const side = Math.random() < 0.5 ? 'left' : 'right';
    const duration = POWER_DURATIONS[type];
    state.activePowers.list.push({
      owner,
      type,
      timer: duration,
      duration,
      side,
    });

    // Puck placement rule on power-up activation:
    // - halfWall: puck must be on opponent's side so it's trapped there
    // - all other power-ups: puck passes to the activating player's side so they can use it!
    const puckInOwnHalf = owner === 1 ? (puck.y >= TABLE_H / 2) : (puck.y <= TABLE_H / 2);
    if (type === 'halfWall') {
      if (puckInOwnHalf) {
        spawnSparks(puck.x, puck.y, '#ffe600', 14, 220);
        puck.x = TABLE_W / 2;
        puck.y = owner === 1 ? TABLE_H * 0.30 : TABLE_H * 0.70;
        puck.vx = 0;
        puck.vy = 0;
        puck.trail.length = 0;
        spawnSparks(puck.x, puck.y, '#ffe600', 18, 280);
      }
    } else if (!puckInOwnHalf) {
      spawnSparks(puck.x, puck.y, '#00f0ff', 14, 220);
      puck.x = TABLE_W / 2;
      puck.y = owner === 1 ? TABLE_H * 0.66 : TABLE_H * 0.34;
      puck.vx = 0;
      puck.vy = 0;
      puck.trail.length = 0;
      spawnSparks(puck.x, puck.y, '#00f0ff', 18, 280);
    }

    // Smart Freeze: knock opponent sideways away from goal mouth, then freeze!
    if (type === 'freeze') {
      const opp = owner === 1 ? p2 : p1;
      const oppGoal = getGoalBounds(owner === 1);
      spawnSparks(opp.x, opp.y, '#7dd3fc', 24, 340);
      if (opp.x < TABLE_W / 2) {
        opp.x = Math.max(opp.r + 10, Math.min(opp.x, oppGoal.left - opp.r - 16));
      } else {
        opp.x = Math.min(TABLE_W - opp.r - 10, Math.max(opp.x, oppGoal.right + opp.r + 16));
      }
      opp.targetX = opp.x;
      opp.targetY = opp.y;
      opp.vx = 0;
      opp.vy = 0;
      opp.freezeTimer = duration;
      spawnSparks(opp.x, opp.y, '#38bdf8', 24, 300);
    }

    window.soundEngine.playPowerUpActivate();
    state.shake = Math.max(state.shake, 8);
    const theme = THEMES[state.themeKey];
    const color = owner === 1 ? theme.p1 : theme.p2;
    spawnSparks(TABLE_W / 2, owner === 1 ? TABLE_H * 0.72 : TABLE_H * 0.28, color, 24, 380);
    showBanner(powerLabel(type), '#ffe600');
    if (state.screen === 'power_select' && !state.powerReady.p1 && !state.powerReady.p2) {
      state.powerResumeTimer = 0.7;
    } else {
      setTimeout(() => {
        if (state.screen === 'playing') hideBanner();
      }, 950);
    }
  }

  // ═══ Resize ══════════════════════════════════
  function resizeCanvas() {
    view.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    view.width = window.innerWidth;
    view.height = window.innerHeight;
    canvas.width = Math.floor(view.width * view.dpr);
    canvas.height = Math.floor(view.height * view.dpr);
    const padX = 16, padY = 30;
    const scaleX = (view.width - padX * 2) / TABLE_W;
    const scaleY = (view.height - padY * 2) / TABLE_H;
    view.scale = Math.min(scaleX, scaleY);
    view.offsetX = (view.width - TABLE_W * view.scale) / 2;
    view.offsetY = (view.height - TABLE_H * view.scale) / 2;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function clientToTable(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left - view.offsetX) / view.scale,
      y: (clientY - rect.top - view.offsetY) / view.scale,
    };
  }

  function clampPaddle(paddle, isBottom) {
    const minX = paddle.r + 6, maxX = TABLE_W - paddle.r - 6;
    const minY = isBottom ? TABLE_H / 2 + paddle.r + 2 : paddle.r + 6;
    const maxY = isBottom ? TABLE_H - paddle.r - 6 : TABLE_H / 2 - paddle.r - 2;
    paddle.targetX = Math.max(minX, Math.min(maxX, paddle.targetX));
    paddle.targetY = Math.max(minY, Math.min(maxY, paddle.targetY));
  }

  // ═══ Touch Controls (Relative Offset Drag — Control from Anywhere) ═══
  canvas.addEventListener('pointerdown', (e) => {
    if (state.screen !== 'playing' && state.screen !== 'countdown') return;
    e.preventDefault();
    window.soundEngine.init();

    const pos = clientToTable(e.clientX, e.clientY);
    let assignedPlayer = null;

    if (state.mode === '2p') {
      if (pos.y >= TABLE_H / 2 && p1.pointerId === null) assignedPlayer = 1;
      else if (pos.y < TABLE_H / 2 && p2.pointerId === null) assignedPlayer = 2;
    } else if (state.mode === 'ai' || state.mode === 'online') {
      // Allow grabbing from anywhere on the screen so finger never hides the paddle
      if (p1.pointerId === null) assignedPlayer = 1;
    }

    if (assignedPlayer !== null) {
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      activePointers.set(e.pointerId, assignedPlayer);
      const paddle = assignedPlayer === 1 ? p1 : p2;
      paddle.pointerId = e.pointerId;
      paddle.dragOffsetX = paddle.targetX - pos.x;
      paddle.dragOffsetY = paddle.targetY - pos.y;
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    const player = activePointers.get(e.pointerId);
    if (!player) return;
    e.preventDefault();
    const pos = clientToTable(e.clientX, e.clientY);
    const paddle = player === 1 ? p1 : p2;
    paddle.targetX = pos.x + paddle.dragOffsetX;
    paddle.targetY = pos.y + paddle.dragOffsetY;
    clampPaddle(paddle, player === 1);
    // Re-anchor offset at walls/midline to prevent deadzone when reversing
    paddle.dragOffsetX = paddle.targetX - pos.x;
    paddle.dragOffsetY = paddle.targetY - pos.y;
  });

  function releasePointer(e) {
    const player = activePointers.get(e.pointerId);
    if (!player) return;
    activePointers.delete(e.pointerId);
    const paddle = player === 1 ? p1 : p2;
    if (paddle.pointerId === e.pointerId) paddle.pointerId = null;
  }
  canvas.addEventListener('pointerup', releasePointer);
  canvas.addEventListener('pointercancel', releasePointer);
  canvas.addEventListener('lostpointercapture', releasePointer);

  // ═══ Particles ═══════════════════════════════
  function spawnSparks(x, y, color, count = 14, speed = 340) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const mag = (0.3 + Math.random() * 0.7) * speed;
      particles.push({
        x, y, vx: Math.cos(angle) * mag, vy: Math.sin(angle) * mag,
        r: 2 + Math.random() * 3.5, life: 1, decay: 1.8 + Math.random() * 1.4, color,
      });
    }
  }

  function spawnGoalExplosion(x, y, color) {
    spawnSparks(x, y, color, 48, 560);
    spawnSparks(x, y, '#ffffff', 20, 420);
  }

  // ═══ Match Lifecycle ═════════════════════════
  function resetPositions(serveTo = 0) {
    state.roundActive = false;
    state.stuckTimer = 0;
    puck.x = TABLE_W / 2;
    puck.y = serveTo === 1 ? TABLE_H * 0.62 : serveTo === 2 ? TABLE_H * 0.38 : TABLE_H / 2;
    puck.vx = 0; puck.vy = 0; puck.trail.length = 0;
    p1.x = TABLE_W / 2; p1.y = TABLE_H - 130;
    p1.targetX = p1.x; p1.targetY = p1.y; p1.vx = 0; p1.vy = 0;
    p1.ghostTimer = 0; p1.freezeTimer = 0;
    p2.x = TABLE_W / 2; p2.y = 130;
    p2.targetX = p2.x; p2.targetY = p2.y; p2.vx = 0; p2.vy = 0;
    p2.ghostTimer = 0; p2.freezeTimer = 0;
  }

  function showBanner(text, color = '#00f0ff') {
    bannerContent.textContent = text;
    bannerContent.style.color = color;
    bannerOverlay.classList.remove('hidden');
    bannerContent.style.animation = 'none';
    void bannerContent.offsetWidth;
    bannerContent.style.animation = '';
  }

  function hideBanner() { bannerOverlay.classList.add('hidden'); }

  function startMatch(mode) {
    window.soundEngine.init();
    state.mode = mode;
    state.scores.p1 = 0; state.scores.p2 = 0;
    state.streak.p1 = 0; state.streak.p2 = 0;
    state.powerReady.p1 = false; state.powerReady.p2 = false;
    state.activePowers.list = [];
    p1.r = PADDLE_R; p2.r = PADDLE_R;
    state.stats = { maxSpeedPx: 0, hits: 0, startTime: performance.now(), elapsedSec: 0 };
    state.powerResumeTimer = 0;
    particles.length = 0;
    activePointers.clear();
    p1.pointerId = null; p2.pointerId = null;
    guestBuffer.current = null; guestBuffer.target = null; guestBuffer.t = 0;
    resetPositions(0);

    menuOverlay.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    gameOverOverlay.classList.add('hidden');
    onlineOverlay.classList.add('hidden');
    hudControls.classList.remove('hidden');
    syncPowerBars();

    startCountdown();
  }

  function startCountdown() {
    state.screen = 'countdown';
    state.countdownTimer = 0.75;
    state.countdownStep = 3;
    showBanner('3', THEMES[state.themeKey].p1);
    window.soundEngine.playCountdown(false);
  }

  function triggerGoal(scorer) {
    state.lastScorer = scorer;
    if (scorer === 1) {
      state.scores.p1 += 1;
      state.streak.p1 += 1;
    } else {
      state.scores.p2 += 1;
      state.streak.p2 += 1;
    }

    // Unlock special power every 3 total goals scored by a player (no reset on opponent goals)
    let hatTrickOwner = null;
    if (scorer === 1 && state.streak.p1 >= 3) {
      state.streak.p1 = 0;
      state.powerReady.p1 = true;
      hatTrickOwner = 1;
    } else if (scorer === 2 && state.streak.p2 >= 3) {
      state.streak.p2 = 0;
      state.powerReady.p2 = true;
      hatTrickOwner = 2;
    }

    const theme = THEMES[state.themeKey];
    const color = scorer === 1 ? theme.p1 : theme.p2;
    const goalY = scorer === 1 ? 10 : TABLE_H - 10;
    spawnGoalExplosion(puck.x, goalY, color);
    state.shake = 18;
    state.goalFlash = { active: true, color, alpha: 0.45 };

    if (hatTrickOwner !== null) {
      window.soundEngine.playPowerUpReady();
      syncPowerBars();
      // If AI unlocked power, auto-activate after a short delay
      if (hatTrickOwner === 2 && state.mode === 'ai') {
        const types = ['wideGoal', 'megaPaddle', 'halfWall', 'unstoppable', 'freeze'];
        const chosen = types[Math.floor(Math.random() * types.length)];
        setTimeout(() => {
          if (state.screen === 'playing' || state.screen === 'goal' || state.screen === 'power_select') {
            activatePower(2, chosen);
          }
        }, 1450);
      }
    } else {
      window.soundEngine.playGoal(scorer === 1);
    }

    if (state.mode === 'online' && net.isHost) {
      net.sendEvent({
        type: 'goal',
        scorer,
        scores: { ...state.scores },
        streak: { ...state.streak },
        hatTrickOwner,
      });
    }

    if (state.scores.p1 >= state.scoreLimit || state.scores.p2 >= state.scoreLimit) {
      finishMatch(scorer);
      return;
    }

    state.screen = 'goal';
    state.goalTimer = 1.25;
    showBanner(hatTrickOwner ? t('goal3Power') : t('goal'), hatTrickOwner ? '#ffe600' : color);
  }

  function finishMatch(winner) {
    state.screen = 'gameover';
    state.stats.elapsedSec = Math.max(1, Math.round((performance.now() - state.stats.startTime) / 1000));
    hideBanner();
    hudControls.classList.add('hidden');
    p1PowerBar.classList.add('hidden');
    p2PowerBar.classList.add('hidden');

    const winnerTitle = document.getElementById('winnerTitle');
    if (state.mode === 'ai') {
      winnerTitle.textContent = winner === 1 ? t('winYou') : t('winAi');
    } else if (state.mode === 'online') {
      if (net.isHost) {
        winnerTitle.textContent = winner === 1 ? t('winYou') : t('winOpp');
      } else {
        winnerTitle.textContent = winner === 2 ? t('winYou') : t('winOpp');
      }
    } else {
      winnerTitle.textContent = winner === 1 ? t('winP1') : t('winP2');
    }

    document.getElementById('finalScoreText').textContent = `${state.scores.p1} - ${state.scores.p2}`;
    const kmh = Math.round(state.stats.maxSpeedPx * 0.085);
    document.getElementById('statMaxSpeed').textContent = `${kmh} km/h`;
    document.getElementById('statTotalHits').textContent = String(state.stats.hits);
    const mins = String(Math.floor(state.stats.elapsedSec / 60)).padStart(2, '0');
    const secs = String(state.stats.elapsedSec % 60).padStart(2, '0');
    document.getElementById('statDuration').textContent = `${mins}:${secs}`;
    window.soundEngine.playVictory();

    if (state.mode === 'online' && net.isHost) {
      net.sendEvent({ type: 'gameover', winner, scores: { ...state.scores }, stats: { ...state.stats } });
    }

    gameOverOverlay.classList.remove('hidden');
  }

  // ═══ AI Controller ═══════════════════════════
  function updateAI(dt) {
    const preset = AI_PRESETS[state.aiDiff];
    const speedMult = state.speedMode === 'turbo' ? 1.18 : 1.0;
    const topGoal = getGoalBounds(true);
    let targetX = TABLE_W / 2, targetY = 115;

    const puckInAIHalf = puck.y < TABLE_H / 2 + 25;
    const puckComingToAI = puck.vy < -25;

    if (puckInAIHalf) {
      const leadTime = 0.08;
      const predX = puck.x + puck.vx * leadTime;
      const predY = puck.y + puck.vy * leadTime;
      if (predY < p2.y - 10) {
        targetX = TABLE_W / 2 + (predX < TABLE_W / 2 ? 55 : -55);
        targetY = 65;
      } else {
        targetX = predX + (Math.sin(performance.now() * 0.004) * preset.error);
        targetY = Math.min(TABLE_H / 2 - p2.r - 6, predY + 8 * preset.aggression);
      }
    } else if (puckComingToAI) {
      const timeToLine = (120 - puck.y) / puck.vy;
      let estX = puck.x + puck.vx * Math.min(0.9, Math.max(0, timeToLine));
      if (estX < PUCK_R) estX = PUCK_R + (PUCK_R - estX);
      if (estX > TABLE_W - PUCK_R) estX = TABLE_W - PUCK_R - (estX - (TABLE_W - PUCK_R));
      targetX = Math.max(topGoal.left - 25, Math.min(topGoal.right + 25, estX));
      targetY = 115;
    } else {
      targetX = TABLE_W / 2 + (puck.x - TABLE_W / 2) * 0.25;
      targetY = 105;
    }

    p2.aiTargetX += (targetX - p2.aiTargetX) * Math.min(1, preset.reaction * (dt * 60));
    p2.aiTargetY += (targetY - p2.aiTargetY) * Math.min(1, preset.reaction * (dt * 60));
    const dx = p2.aiTargetX - p2.x, dy = p2.aiTargetY - p2.y;
    const dist = Math.hypot(dx, dy);
    const maxStep = preset.maxSpeed * speedMult * dt;
    if (dist > 0.001) {
      const move = Math.min(dist, maxStep);
      p2.targetX = p2.x + (dx / dist) * move;
      p2.targetY = p2.y + (dy / dist) * move;
    }
    clampPaddle(p2, false);
  }

  // ═══ Physics ═════════════════════════════════
  function resolvePaddlePuck(paddle, isBottom) {
    // Ghost paddle cannot collide with puck
    if (paddle.ghostTimer > 0) return;

    const dx = puck.x - paddle.x, dy = puck.y - paddle.y;
    const dist = Math.hypot(dx, dy);
    const minDist = puck.r + paddle.r;
    if (dist >= minDist || dist === 0) return;

    // Unstoppable Shot: shatter opponent paddle into 3s ghost!
    const oppOwner = isBottom ? 2 : 1;
    if (hasPower(oppOwner, 'unstoppable')) {
      state.roundActive = true;
      paddle.ghostTimer = 3.0;
      state.activePowers.list = state.activePowers.list.filter(
        (p) => !(p.owner === oppOwner && p.type === 'unstoppable')
      );
      spawnGoalExplosion(paddle.x, paddle.y, '#ff5500');
      state.shake = 16;
      window.soundEngine.playPowerUpActivate();
      return;
    }

    const nx = dx / dist, ny = dy / dist;
    puck.x += nx * (minDist - dist);
    puck.y += ny * (minDist - dist);

    const rvx = puck.vx - paddle.vx, rvy = puck.vy - paddle.vy;
    const velAlongNormal = rvx * nx + rvy * ny;
    if (velAlongNormal < 0) {
      state.roundActive = true;
      const impulse = -(1 + 0.92) * velAlongNormal;
      puck.vx += impulse * nx + paddle.vx * 0.22;
      puck.vy += impulse * ny + paddle.vy * 0.22;

      const maxSpeed = state.speedMode === 'turbo' ? 1950 : 1520;
      const speed = Math.hypot(puck.vx, puck.vy);
      if (speed > maxSpeed) {
        puck.vx = (puck.vx / speed) * maxSpeed;
        puck.vy = (puck.vy / speed) * maxSpeed;
      }
      if (speed > state.stats.maxSpeedPx) state.stats.maxSpeedPx = speed;
      state.stats.hits += 1;

      const intensity = Math.min(1, speed / maxSpeed);
      const theme = THEMES[state.themeKey];
      spawnSparks(paddle.x + nx * paddle.r, paddle.y + ny * paddle.r,
        isBottom ? theme.p1 : theme.p2,
        Math.round(8 + intensity * 12), 220 + intensity * 260);
      if (intensity > 0.65) state.shake = Math.max(state.shake, intensity * 9);
      window.soundEngine.playPaddleHit(intensity);
    }
  }

  function resolveGoalPost(postX, postY) {
    const dx = puck.x - postX, dy = puck.y - postY;
    const dist = Math.hypot(dx, dy);
    const postR = 8, minDist = puck.r + postR;
    if (dist < minDist && dist > 0) {
      const nx = dx / dist, ny = dy / dist;
      puck.x = postX + nx * minDist;
      puck.y = postY + ny * minDist;
      const dot = puck.vx * nx + puck.vy * ny;
      if (dot < 0) {
        puck.vx -= 1.85 * dot * nx;
        puck.vy -= 1.85 * dot * ny;
        window.soundEngine.playWallBounce(0.5);
      }
    }
  }

  function resolveHalfWall() {
    const x1 = 4;
    const x2 = TABLE_W - 4;
    const yWall = TABLE_H / 2;

    // Closest point on full center line segment [x1, x2] at y = yWall
    const cx = Math.max(x1, Math.min(x2, puck.x));
    const dx = puck.x - cx;
    const dy = puck.y - yWall;
    const dist = Math.hypot(dx, dy);
    const halfThick = 5;
    const minDist = puck.r + halfThick;

    if (dist < minDist && dist > 0) {
      const nx = dx / dist, ny = dy / dist;
      puck.x = cx + nx * minDist;
      puck.y = yWall + ny * minDist;
      const dot = puck.vx * nx + puck.vy * ny;
      if (dot < 0) {
        puck.vx -= 1.92 * dot * nx;
        puck.vy -= 1.92 * dot * ny;
        spawnSparks(cx, yWall, '#ffe600', 10, 240);
        window.soundEngine.playWallBounce(0.65);
      }
    }
  }

  function resolveRoundedCorners() {
    const corners = [
      [CORNER_R, CORNER_R, -1, -1],
      [TABLE_W - CORNER_R, CORNER_R, 1, -1],
      [CORNER_R, TABLE_H - CORNER_R, -1, 1],
      [TABLE_W - CORNER_R, TABLE_H - CORNER_R, 1, 1],
    ];
    const maxDist = CORNER_R - puck.r;
    for (let i = 0; i < 4; i++) {
      const [cx, cy, sx, sy] = corners[i];
      if ((puck.x - cx) * sx > 0 && (puck.y - cy) * sy > 0) {
        const dx = puck.x - cx;
        const dy = puck.y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > maxDist && dist > 0) {
          const nx = dx / dist;
          const ny = dy / dist;
          puck.x = cx + nx * maxDist;
          puck.y = cy + ny * maxDist;
          const dot = puck.vx * nx + puck.vy * ny;
          if (dot > 0) {
            puck.vx -= 1.9 * dot * nx;
            puck.vy -= 1.9 * dot * ny;
            window.soundEngine.playWallBounce(Math.hypot(puck.vx, puck.vy) / 1200);
            spawnSparks(puck.x + nx * puck.r, puck.y + ny * puck.r, THEMES[state.themeKey].wall, 6, 180);
          }
        }
      }
    }
  }

  function stepPhysics(dt) {
    const subDt = dt / SUBSTEPS;
    const frictionPerSec = state.speedMode === 'turbo' ? 0.86 : 0.78;
    const friction = Math.pow(frictionPerSec, subDt);

    const topGoal = getGoalBounds(true);
    const botGoal = getGoalBounds(false);
    const halfWall = getHalfWall();

    for (let s = 0; s < SUBSTEPS; s++) {
      if (p1.freezeTimer > 0) {
        p1.vx = 0; p1.vy = 0;
        p1.targetX = p1.x; p1.targetY = p1.y;
      } else {
        const prevP1X = p1.x, prevP1Y = p1.y;
        p1.x += (p1.targetX - p1.x) * 0.45;
        p1.y += (p1.targetY - p1.y) * 0.45;
        p1.vx = (p1.x - prevP1X) / subDt;
        p1.vy = (p1.y - prevP1Y) / subDt;
      }

      if (p2.freezeTimer > 0) {
        p2.vx = 0; p2.vy = 0;
        p2.targetX = p2.x; p2.targetY = p2.y;
      } else {
        const prevP2X = p2.x, prevP2Y = p2.y;
        p2.x += (p2.targetX - p2.x) * 0.45;
        p2.y += (p2.targetY - p2.y) * 0.45;
        p2.vx = (p2.x - prevP2X) / subDt;
        p2.vy = (p2.y - prevP2Y) / subDt;
      }

      puck.x += puck.vx * subDt;
      puck.y += puck.vy * subDt;
      puck.vx *= friction; puck.vy *= friction;

      if (puck.x - puck.r < 0) {
        puck.x = puck.r; puck.vx = Math.abs(puck.vx) * 0.9;
        window.soundEngine.playWallBounce(Math.abs(puck.vx) / 1200);
        spawnSparks(puck.r, puck.y, THEMES[state.themeKey].wall, 6, 180);
      } else if (puck.x + puck.r > TABLE_W) {
        puck.x = TABLE_W - puck.r; puck.vx = -Math.abs(puck.vx) * 0.9;
        window.soundEngine.playWallBounce(Math.abs(puck.vx) / 1200);
        spawnSparks(TABLE_W - puck.r, puck.y, THEMES[state.themeKey].wall, 6, 180);
      }

      // Top wall (P2 goal)
      const inTopMouth = puck.x > topGoal.left + puck.r * 0.25 && puck.x < topGoal.right - puck.r * 0.25;
      if (!inTopMouth && puck.y - puck.r < 0) {
        puck.y = puck.r; puck.vy = Math.abs(puck.vy) * 0.9;
        window.soundEngine.playWallBounce(Math.abs(puck.vy) / 1200);
        spawnSparks(puck.x, puck.r, THEMES[state.themeKey].wall, 6, 180);
      }

      // Bottom wall (P1 goal)
      const inBotMouth = puck.x > botGoal.left + puck.r * 0.25 && puck.x < botGoal.right - puck.r * 0.25;
      if (!inBotMouth && puck.y + puck.r > TABLE_H) {
        puck.y = TABLE_H - puck.r; puck.vy = -Math.abs(puck.vy) * 0.9;
        window.soundEngine.playWallBounce(Math.abs(puck.vy) / 1200);
        spawnSparks(puck.x, TABLE_H - puck.r, THEMES[state.themeKey].wall, 6, 180);
      }

      resolveGoalPost(topGoal.left, 0);
      resolveGoalPost(topGoal.right, 0);
      resolveGoalPost(botGoal.left, TABLE_H);
      resolveGoalPost(botGoal.right, TABLE_H);
      resolveRoundedCorners();

      if (halfWall) resolveHalfWall(halfWall);

      resolvePaddlePuck(p1, true);
      resolvePaddlePuck(p2, false);

      if (puck.y < -puck.r * 0.45) { triggerGoal(1); return; }
      if (puck.y > TABLE_H + puck.r * 0.45) { triggerGoal(2); return; }
    }
  }

  // ═══ Network Sync ════════════════════════════
  const guestBuffer = { current: null, target: null, t: 0 };

  function sendHostState() {
    if (!net.isHost || !net.isOnline) return;
    net.sendState({
      px: Math.round(puck.x * 10) / 10,
      py: Math.round(puck.y * 10) / 10,
      pvx: Math.round(puck.vx),
      pvy: Math.round(puck.vy),
      p1x: Math.round(p1.x * 10) / 10,
      p1y: Math.round(p1.y * 10) / 10,
      p2x: Math.round(p2.x * 10) / 10,
      p2y: Math.round(p2.y * 10) / 10,
      p1g: Math.round(p1.ghostTimer * 10) / 10,
      p2g: Math.round(p2.ghostTimer * 10) / 10,
      p1f: Math.round(p1.freezeTimer * 10) / 10,
      p2f: Math.round(p2.freezeTimer * 10) / 10,
      s1: state.scores.p1,
      s2: state.scores.p2,
      pr1: state.powerReady.p1 ? 1 : 0,
      pr2: state.powerReady.p2 ? 1 : 0,
      ra: state.roundActive ? 1 : 0,
      scr: state.screen,
      powers: state.activePowers.list,
    });
  }

  function sendGuestInput() {
    if (!net.isGuest || !net.isOnline) return;
    net.sendInput({
      tx: Math.round(p1.targetX * 10) / 10,
      ty: Math.round(p1.targetY * 10) / 10,
    });
  }

  net.onInput = (data) => {
    if (!net.isHost || state.mode !== 'online') return;
    p2.targetX = TABLE_W - data.tx;
    p2.targetY = TABLE_H - data.ty;
    clampPaddle(p2, false);
  };

  net.onState = (data) => {
    if (!net.isGuest || state.mode !== 'online') return;
    const mapped = {
      px: TABLE_W - data.px, py: TABLE_H - data.py,
      pvx: -data.pvx, pvy: -data.pvy,
      p1x: TABLE_W - data.p2x, p1y: TABLE_H - data.p2y,
      p2x: TABLE_W - data.p1x, p2y: TABLE_H - data.p1y,
    };
    if (guestBuffer.target && Math.hypot(mapped.px - guestBuffer.target.px, mapped.py - guestBuffer.target.py) > 160) {
      guestBuffer.current = mapped;
    } else {
      guestBuffer.current = guestBuffer.target;
    }
    guestBuffer.target = mapped;
    guestBuffer.t = 0;
    state.scores.p1 = data.s2;
    state.scores.p2 = data.s1;
    state.roundActive = Boolean(data.ra);
    if (typeof data.pr2 !== 'undefined') {
      state.powerReady.p1 = Boolean(data.pr2);
      state.powerReady.p2 = Boolean(data.pr1);
      syncPowerBars();
    }
    p1.ghostTimer = data.p2g || 0;
    p2.ghostTimer = data.p1g || 0;
    p1.freezeTimer = data.p2f || 0;
    p2.freezeTimer = data.p1f || 0;
    if (Array.isArray(data.powers)) {
      // Mirror power-up owners & halfWall side for guest
      state.activePowers.list = data.powers.map((pw) => ({
        ...pw,
        owner: pw.owner === 1 ? 2 : 1,
        side: pw.side === 'left' ? 'right' : 'left',
      }));
    }
    if (data.scr === 'power_select') {
      if (state.screen !== 'power_select') {
        state.screen = 'power_select';
        syncPowerBars();
        showBanner(t('powerSelectWait'), '#ffe600');
      }
    } else if (data.scr === 'playing' && state.screen !== 'playing') {
      state.screen = 'playing';
      hideBanner();
    }
  };

  net.onEvent = (data) => {
    if (!data) return;

    if (data.type === 'activate_power' && net.isHost) {
      // Guest requested power-up activation (owner 2 on host)
      activatePower(2, data.power);
    }

    if (data.type === 'goal') {
      const guestScorer = data.scorer === 1 ? 2 : 1;
      const theme = THEMES[state.themeKey];
      const color = guestScorer === 1 ? theme.p1 : theme.p2;
      const goalY = guestScorer === 1 ? 10 : TABLE_H - 10;
      spawnGoalExplosion(puck.x, goalY, color);
      state.shake = 18;
      state.goalFlash = { active: true, color, alpha: 0.45 };
      state.scores.p1 = data.scores.p2;
      state.scores.p2 = data.scores.p1;
      if (data.streak) {
        state.streak.p1 = data.streak.p2;
        state.streak.p2 = data.streak.p1;
      }
      if (data.hatTrickOwner === 2) {
        state.powerReady.p1 = true;
        window.soundEngine.playPowerUpReady();
        syncPowerBars();
      } else {
        window.soundEngine.playGoal(guestScorer === 1);
      }

      if (state.scores.p1 >= state.scoreLimit || state.scores.p2 >= state.scoreLimit) return;
      state.screen = 'goal';
      state.goalTimer = 1.25;
      showBanner(data.hatTrickOwner === 2 ? t('goal3Power') : t('goal'), data.hatTrickOwner === 2 ? '#ffe600' : color);
    }

    if (data.type === 'gameover') {
      const guestWinner = data.winner === 1 ? 2 : 1;
      state.scores.p1 = data.scores.p2;
      state.scores.p2 = data.scores.p1;
      state.stats = { ...state.stats, ...data.stats };
      finishMatch(guestWinner);
    }

    if (data.type === 'countdown') {
      showBanner(data.text, data.color);
      if (data.go) window.soundEngine.playCountdown(true);
      else window.soundEngine.playCountdown(false);
      if (data.done) {
        hideBanner();
        state.screen = 'playing';
      }
    }
  };

  function applyGuestInterpolation(dt) {
    const buf = guestBuffer;
    if (!buf.target) return;
    buf.t = Math.min(1, buf.t + dt * 20);
    if (buf.current) {
      const t = buf.t;
      puck.x = buf.current.px + (buf.target.px - buf.current.px) * t;
      puck.y = buf.current.py + (buf.target.py - buf.current.py) * t;
      puck.vx = buf.target.pvx; puck.vy = buf.target.pvy;
      p2.x = buf.current.p2x + (buf.target.p2x - buf.current.p2x) * t;
      p2.y = buf.current.p2y + (buf.target.p2y - buf.current.p2y) * t;
    } else {
      puck.x = buf.target.px; puck.y = buf.target.py;
      puck.vx = buf.target.pvx; puck.vy = buf.target.pvy;
      p2.x = buf.target.p2x; p2.y = buf.target.p2y;
    }
    if (p1.freezeTimer > 0 && buf.target) {
      p1.x = buf.target.p1x; p1.y = buf.target.p1y;
      p1.targetX = p1.x; p1.targetY = p1.y;
    } else {
      p1.x += (p1.targetX - p1.x) * 0.45;
      p1.y += (p1.targetY - p1.y) * 0.45;
    }
  }

  // ═══ Main Update Loop ═══════════════════════
  let lastTime = performance.now();
  let netSendAccum = 0;

  function update(now) {
    const dt = Math.min(0.033, (now - lastTime) / 1000);
    lastTime = now;

    // Smoothly animate paddle sizes for megaPaddle power-up
    const p1TargetR = hasPower(1, 'megaPaddle') ? MEGA_PADDLE_R : PADDLE_R;
    const p2TargetR = hasPower(2, 'megaPaddle') ? MEGA_PADDLE_R : PADDLE_R;
    p1.r += (p1TargetR - p1.r) * Math.min(1, dt * 10);
    p2.r += (p2TargetR - p2.r) * Math.min(1, dt * 10);

    // Tick active power-up timers ONLY when playing AND puck is in play (roundActive)
    if (Math.hypot(puck.vx, puck.vy) > 15) state.roundActive = true;
    if (state.screen === 'playing' && state.roundActive && (state.mode !== 'online' || net.isHost)) {
      if (p1.ghostTimer > 0) p1.ghostTimer = Math.max(0, p1.ghostTimer - dt);
      if (p2.ghostTimer > 0) p2.ghostTimer = Math.max(0, p2.ghostTimer - dt);
      if (p1.freezeTimer > 0) p1.freezeTimer = Math.max(0, p1.freezeTimer - dt);
      if (p2.freezeTimer > 0) p2.freezeTimer = Math.max(0, p2.freezeTimer - dt);

      for (let i = state.activePowers.list.length - 1; i >= 0; i--) {
        state.activePowers.list[i].timer -= dt;
        if (state.activePowers.list[i].timer <= 0) {
          state.activePowers.list.splice(i, 1);
        }
      }

      // Anti-stuck failsafe: if puck is near wall/corner & nearly stopped for 1.4s, pop toward half center
      const puckSpd = Math.hypot(puck.vx, puck.vy);
      const nearWall = puck.x < 75 || puck.x > TABLE_W - 75 || puck.y < 75 || puck.y > TABLE_H - 75;
      if (puckSpd < 18 && nearWall) {
        state.stuckTimer += dt;
        if (state.stuckTimer >= 1.4) {
          state.stuckTimer = 0;
          const targetY = puck.y < TABLE_H / 2 ? TABLE_H * 0.25 : TABLE_H * 0.75;
          const dx = TABLE_W / 2 - puck.x;
          const dy = targetY - puck.y;
          const d = Math.hypot(dx, dy) || 1;
          puck.vx = (dx / d) * 320;
          puck.vy = (dy / d) * 320;
          spawnSparks(puck.x, puck.y, '#00f0ff', 14, 240);
          window.soundEngine.playWallBounce(0.45);
        }
      } else {
        state.stuckTimer = 0;
      }
    }

    // Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt;
      pt.vx *= 0.95; pt.vy *= 0.95;
      pt.life -= pt.decay * dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 45);
    if (state.goalFlash.active) {
      state.goalFlash.alpha -= dt * 1.1;
      if (state.goalFlash.alpha <= 0) state.goalFlash.active = false;
    }

    if (state.screen === 'countdown') {
      state.countdownTimer -= dt;
      if (state.countdownTimer <= 0) {
        state.countdownStep -= 1;
        if (state.countdownStep > 0) {
          state.countdownTimer = 0.72;
          showBanner(String(state.countdownStep), THEMES[state.themeKey].p1);
          window.soundEngine.playCountdown(false);
          if (state.mode === 'online' && net.isHost) {
            net.sendEvent({ type: 'countdown', text: String(state.countdownStep), color: THEMES[state.themeKey].p1 });
          }
        } else if (state.countdownStep === 0) {
          state.countdownTimer = 0.45;
          showBanner(t('go'), '#ffe600');
          window.soundEngine.playCountdown(true);
          if (state.mode === 'online' && net.isHost) {
            net.sendEvent({ type: 'countdown', text: t('go'), color: '#ffe600', go: true });
          }
        } else {
          hideBanner();
          state.screen = 'playing';
          if (state.mode === 'online' && net.isHost) {
            net.sendEvent({ type: 'countdown', done: true });
          }
        }
      }
      p1.x += (p1.targetX - p1.x) * 0.35;
      p1.y += (p1.targetY - p1.y) * 0.35;
      if (state.mode === '2p') {
        p2.x += (p2.targetX - p2.x) * 0.35;
        p2.y += (p2.targetY - p2.y) * 0.35;
      }
    } else if (state.screen === 'playing') {
      if (state.mode === 'ai') {
        updateAI(dt);
        stepPhysics(dt);
      } else if (state.mode === '2p') {
        stepPhysics(dt);
      } else if (state.mode === 'online') {
        if (net.isHost) {
          stepPhysics(dt);
          sendHostState();
        } else {
          applyGuestInterpolation(dt);
          netSendAccum += dt;
          if (netSendAccum >= 1 / 60) {
            netSendAccum = 0;
            sendGuestInput();
          }
        }
      }

      const spd = Math.hypot(puck.vx, puck.vy);
      if (spd > 280) {
        puck.trail.push({ x: puck.x, y: puck.y, alpha: 0.55 });
        if (puck.trail.length > 12) puck.trail.shift();
      } else if (puck.trail.length > 0) puck.trail.shift();

    } else if (state.screen === 'goal') {
      state.goalTimer -= dt;
      if (state.goalTimer <= 0) {
        const serveTo = state.lastScorer === 1 ? 2 : 1;
        resetPositions(serveTo);
        if (state.powerReady.p1 || state.powerReady.p2) {
          state.screen = 'power_select';
          syncPowerBars();
          showBanner(t('powerSelectWait'), '#ffe600');
          if (state.mode === 'online' && net.isHost) sendHostState();
        } else {
          hideBanner();
          state.screen = 'playing';
        }
      }
    } else if (state.screen === 'power_select') {
      if (state.mode === 'online' && net.isHost) {
        sendHostState();
      }
      if (state.powerResumeTimer > 0) {
        state.powerResumeTimer -= dt;
        if (state.powerResumeTimer <= 0) {
          state.powerResumeTimer = 0;
          hideBanner();
          state.screen = 'playing';
          if (state.mode === 'online' && net.isHost) sendHostState();
        }
      }
    }

    render(now);
    requestAnimationFrame(update);
  }

  // ═══ Premium Rendering ═══════════════════════
  function drawPaddle(paddle, mainColor, darkColor, coreColor, isMega, now) {
    ctx.save();
    if (paddle.ghostTimer > 0) {
      ctx.globalAlpha = 0.24 + 0.1 * Math.sin(now * 0.02);
    }

    // 1. Ambient surface shadow
    ctx.beginPath();
    ctx.arc(paddle.x + 3, paddle.y + 6, paddle.r * 1.02, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.fill();

    // 2. Mega Paddle rotating energy shield
    if (isMega) {
      ctx.save();
      ctx.translate(paddle.x, paddle.y);
      ctx.rotate(now * 0.0035);
      ctx.strokeStyle = '#ffe600';
      ctx.shadowColor = '#ffe600';
      ctx.shadowBlur = 14;
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, paddle.r + 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Outer beveled metallic/neon rim
    ctx.shadowColor = mainColor;
    ctx.shadowBlur = 20;
    const outerGrad = ctx.createRadialGradient(
      paddle.x - paddle.r * 0.3, paddle.y - paddle.r * 0.3, paddle.r * 0.1,
      paddle.x, paddle.y, paddle.r
    );
    outerGrad.addColorStop(0, coreColor);
    outerGrad.addColorStop(0.55, mainColor);
    outerGrad.addColorStop(1, darkColor);

    ctx.beginPath();
    ctx.arc(paddle.x, paddle.y, paddle.r, 0, Math.PI * 2);
    ctx.fillStyle = outerGrad;
    ctx.fill();

    // 4. Recessed grip channel
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(paddle.x, paddle.y, paddle.r * 0.74, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(5, 8, 20, 0.68)';
    ctx.fill();

    // Subtle specular arc inside channel
    ctx.beginPath();
    ctx.arc(paddle.x, paddle.y, paddle.r * 0.7, -Math.PI * 0.85, -Math.PI * 0.15);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 5. Raised 3D ergonomic center knob
    const knobR = paddle.r * 0.44;
    const knobGrad = ctx.createRadialGradient(
      paddle.x - knobR * 0.35, paddle.y - knobR * 0.35, knobR * 0.05,
      paddle.x, paddle.y, knobR
    );
    knobGrad.addColorStop(0, '#ffffff');
    knobGrad.addColorStop(0.35, coreColor);
    knobGrad.addColorStop(1, mainColor);

    ctx.beginPath();
    ctx.arc(paddle.x, paddle.y, knobR, 0, Math.PI * 2);
    ctx.fillStyle = knobGrad;
    ctx.fill();

    // Inner LED ring on knob
    ctx.beginPath();
    ctx.arc(paddle.x, paddle.y, knobR * 0.55, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Frozen Ice Crystal Overlay
    if (paddle.freezeTimer > 0) {
      ctx.save();
      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = '#7dd3fc';
      ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 16;
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 6;
        const hx = paddle.x + Math.cos(a) * (paddle.r + 6);
        const hy = paddle.y + Math.sin(a) * (paddle.r + 6);
        if (i === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Ghost timer badge
    if (paddle.ghostTimer > 0) {
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = '#ff7b00';
      ctx.font = '800 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`👻 ${paddle.ghostTimer.toFixed(1)}s`, paddle.x, paddle.y - paddle.r - 14);
    }

    ctx.restore();
  }

  function drawStreakPips(x, y, count, color, isTop) {
    const gap = 14;
    const startX = x - gap;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(startX + i * gap, y, 4.2, 0, Math.PI * 2);
      if (i < count) {
        ctx.fillStyle = '#ffe600';
        ctx.shadowColor = '#ffe600';
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      } else {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
        ctx.fill();
      }
    }
  }

  function render(now) {
    const theme = THEMES[state.themeKey];
    const topGoal = getGoalBounds(true);
    const botGoal = getGoalBounds(false);
    const halfWall = getHalfWall();

    ctx.save();
    ctx.scale(view.dpr, view.dpr);
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, view.width, view.height);

    const shakeX = state.shake > 0 ? (Math.random() - 0.5) * state.shake : 0;
    const shakeY = state.shake > 0 ? (Math.random() - 0.5) * state.shake : 0;
    ctx.translate(view.offsetX + shakeX, view.offsetY + shakeY);
    ctx.scale(view.scale, view.scale);

    // Outer metallic chassis bezel
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-10, -10, TABLE_W + 20, TABLE_H + 20, CORNER_R + 8);
    ctx.fillStyle = theme.railOuter;
    ctx.fill();
    ctx.restore();

    // Table surface with premium radial lighting
    const surfGrad = ctx.createRadialGradient(
      TABLE_W / 2, TABLE_H / 2, 40,
      TABLE_W / 2, TABLE_H / 2, TABLE_H * 0.65
    );
    surfGrad.addColorStop(0, theme.tableTop);
    surfGrad.addColorStop(1, theme.tableEdge);

    ctx.beginPath();
    ctx.roundRect(0, 0, TABLE_W, TABLE_H, CORNER_R);
    ctx.fillStyle = surfGrad;
    ctx.fill();

    ctx.save();
    ctx.clip();

    // Subtle grid + Air-hockey micro-vent dots
    ctx.strokeStyle = theme.grid;
    ctx.lineWidth = 1;
    const step = 45;
    for (let x = step; x < TABLE_W; x += step) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, TABLE_H); ctx.stroke();
    }
    for (let y = step; y < TABLE_H; y += step) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(TABLE_W, y); ctx.stroke();
    }

    ctx.fillStyle = theme.vents;
    for (let x = 22.5; x < TABLE_W; x += step) {
      for (let y = 22.5; y < TABLE_H; y += step) {
        ctx.fillRect(x - 0.8, y - 0.8, 1.6, 1.6);
      }
    }

    // Theme-specific high-craft surface details
    if (state.themeKey === 'ice') {
      // Diagonal glossy ice sheen
      const sheen = ctx.createLinearGradient(0, 0, TABLE_W, TABLE_H);
      sheen.addColorStop(0, 'rgba(255, 255, 255, 0)');
      sheen.addColorStop(0.42, 'rgba(255, 255, 255, 0.35)');
      sheen.addColorStop(0.5, 'rgba(255, 255, 255, 0.55)');
      sheen.addColorStop(0.58, 'rgba(255, 255, 255, 0.18)');
      sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, TABLE_W, TABLE_H);

      // Skate scratch marks & frost cracks
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 1.3;
      const scratches = [
        [90, 180, 185, 260, 140, 210], [340, 220, 440, 150, 390, 195],
        [120, 680, 230, 760, 175, 730], [310, 720, 450, 650, 385, 700],
        [180, 410, 290, 460, 235, 440], [260, 520, 370, 590, 320, 545],
        [60, 350, 130, 430, 85, 395], [410, 360, 480, 450, 455, 410],
      ];
      scratches.forEach(([x1, y1, x2, y2, cx, cy]) => {
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx, cy, x2, y2); ctx.stroke();
      });

      // Crystalline ice fracture lines near corners
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.lineWidth = 1;
      [[24, 90, 70, 135, 48, 165], [516, 870, 465, 820, 488, 790]].forEach(([x1, y1, x2, y2, x3, y3]) => {
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.stroke();
      });

      // NHL-style blue faceoff zones
      ctx.strokeStyle = 'rgba(2, 132, 199, 0.28)';
      ctx.lineWidth = 3;
      [[130, 230], [410, 230], [130, 730], [410, 730]].forEach(([fx, fy]) => {
        ctx.beginPath(); ctx.arc(fx, fy, 42, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(fx, fy, 4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(2, 132, 199, 0.45)'; ctx.fill();
      });
      ctx.restore();
    } else if (state.themeKey === 'lava') {
      // Glowing molten magma veins
      const pulse = 0.65 + 0.35 * Math.sin(now * 0.0025);
      ctx.save();
      ctx.strokeStyle = `rgba(255, 90, 0, ${0.28 * pulse})`;
      ctx.shadowColor = '#ff4500';
      ctx.shadowBlur = 10;
      ctx.lineWidth = 2.2;
      const veins = [
        [[40, 160], [120, 210], [160, 290], [110, 360]],
        [[500, 280], [410, 330], [370, 410], [430, 480]],
        [[60, 620], [140, 670], [190, 760], [140, 840]],
        [[480, 680], [390, 740], [350, 820], [410, 890]],
      ];
      veins.forEach((pts) => {
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.stroke();
      });
      ctx.restore();
    } else if (state.themeKey === 'space') {
      // Cosmic nebula + twinkling starfield
      ctx.save();
      const neb = ctx.createRadialGradient(140, 280, 10, 140, 280, 220);
      neb.addColorStop(0, 'rgba(168, 85, 247, 0.16)');
      neb.addColorStop(1, 'rgba(168, 85, 247, 0)');
      ctx.fillStyle = neb; ctx.fillRect(0, 0, TABLE_W, TABLE_H);

      const neb2 = ctx.createRadialGradient(400, 680, 10, 400, 680, 220);
      neb2.addColorStop(0, 'rgba(0, 240, 255, 0.12)');
      neb2.addColorStop(1, 'rgba(0, 240, 255, 0)');
      ctx.fillStyle = neb2; ctx.fillRect(0, 0, TABLE_W, TABLE_H);

      for (let i = 0; i < 42; i++) {
        const sx = ((i * 137.5) % (TABLE_W - 40)) + 20;
        const sy = ((i * 251.3) % (TABLE_H - 40)) + 20;
        const tw = 0.35 + 0.55 * Math.sin(now * 0.003 + i);
        ctx.fillStyle = `rgba(255, 255, 255, ${tw})`;
        ctx.beginPath(); ctx.arc(sx, sy, (i % 3 === 0) ? 1.8 : 1.0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    } else if (state.themeKey === 'classic') {
      // Brushed brass inner tournament line
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(14, 14, TABLE_W - 28, TABLE_H - 28, CORNER_R - 8); ctx.stroke();
    }

    // Center line & dual-ring tech emblem
    ctx.strokeStyle = theme.centerLine;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, TABLE_H / 2); ctx.lineTo(TABLE_W, TABLE_H / 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(TABLE_W / 2, TABLE_H / 2, 82, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(TABLE_W / 2, TABLE_H / 2, 62, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(TABLE_W / 2, TABLE_H / 2, 9, 0, Math.PI * 2);
    ctx.fillStyle = theme.centerLine; ctx.fill();

    // Goal creases
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(TABLE_W / 2, 0, topGoal.w * 0.56, 0, Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(TABLE_W / 2, TABLE_H, botGoal.w * 0.56, Math.PI, Math.PI * 2); ctx.stroke();

    // Scores + Hat-Trick Streak Pips
    ctx.fillStyle = state.themeKey === 'ice' ? 'rgba(15, 23, 42, 0.18)' : 'rgba(255, 255, 255, 0.15)';
    ctx.font = '900 72px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(state.scores.p1), TABLE_W / 2, TABLE_H / 2 + 88);
    drawStreakPips(TABLE_W / 2, TABLE_H / 2 + 136, state.streak.p1, theme.p1, false);

    ctx.save();
    ctx.translate(TABLE_W / 2, TABLE_H / 2 - 88);
    if (state.mode === '2p') ctx.rotate(Math.PI);
    ctx.fillText(String(state.scores.p2), 0, 0);
    ctx.restore();
    drawStreakPips(TABLE_W / 2, TABLE_H / 2 - 136, state.streak.p2, theme.p2, true);

    // Goal flash
    if (state.goalFlash.active) {
      ctx.fillStyle = state.goalFlash.color;
      ctx.globalAlpha = Math.max(0, state.goalFlash.alpha);
      ctx.fillRect(0, 0, TABLE_W, TABLE_H);
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    // Glowing Arena Rails (dynamic goal mouths)
    ctx.save();
    ctx.strokeStyle = theme.wall; ctx.shadowColor = theme.wallGlow;
    ctx.shadowBlur = 18; ctx.lineWidth = 6; ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(topGoal.left, 0); ctx.lineTo(CORNER_R, 0);
    ctx.quadraticCurveTo(0, 0, 0, CORNER_R);
    ctx.lineTo(0, TABLE_H - CORNER_R);
    ctx.quadraticCurveTo(0, TABLE_H, CORNER_R, TABLE_H);
    ctx.lineTo(botGoal.left, TABLE_H); ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(topGoal.right, 0); ctx.lineTo(TABLE_W - CORNER_R, 0);
    ctx.quadraticCurveTo(TABLE_W, 0, TABLE_W, CORNER_R);
    ctx.lineTo(TABLE_W, TABLE_H - CORNER_R);
    ctx.quadraticCurveTo(TABLE_W, TABLE_H, TABLE_W - CORNER_R, TABLE_H);
    ctx.lineTo(botGoal.right, TABLE_H); ctx.stroke();

    // Recessed 3D Goal Pockets with Net Mesh (Direk Kale)
    function drawGoalPocket(goal, isTop, baseColor) {
      const color = goal.isWide ? '#ffe600' : baseColor;
      const depth = 22;
      const yStart = isTop ? -depth : TABLE_H;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(goal.left, yStart, goal.w, depth, isTop ? [12, 12, 0, 0] : [0, 0, 12, 12]);
      ctx.fillStyle = 'rgba(4, 6, 14, 0.88)';
      ctx.fill();
      ctx.clip();

      // Diagonal net mesh
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 1.5;
      for (let nx = goal.left - depth; nx < goal.right + depth; nx += 14) {
        ctx.beginPath(); ctx.moveTo(nx, yStart); ctx.lineTo(nx + depth, yStart + depth); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(nx + depth, yStart); ctx.lineTo(nx, yStart + depth); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // Pocket outer frame
      ctx.save();
      ctx.strokeStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 14;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(goal.left, yStart, goal.w, depth, isTop ? [12, 12, 0, 0] : [0, 0, 12, 12]);
      ctx.stroke();
      ctx.restore();
    }

    drawGoalPocket(topGoal, true, GOAL_COLORS.top);
    drawGoalPocket(botGoal, false, GOAL_COLORS.bot);

    // Goal Mouth Glow Bars (fixed high-contrast colors)
    ctx.lineWidth = topGoal.isWide ? 6 : 4;
    ctx.strokeStyle = topGoal.isWide ? '#ffe600' : GOAL_COLORS.top;
    ctx.shadowColor = topGoal.isWide ? '#ffe600' : GOAL_COLORS.top;
    ctx.beginPath(); ctx.moveTo(topGoal.left, 0); ctx.lineTo(topGoal.right, 0); ctx.stroke();

    ctx.lineWidth = botGoal.isWide ? 6 : 4;
    ctx.strokeStyle = botGoal.isWide ? '#ffe600' : GOAL_COLORS.bot;
    ctx.shadowColor = botGoal.isWide ? '#ffe600' : GOAL_COLORS.bot;
    ctx.beginPath(); ctx.moveTo(botGoal.left, TABLE_H); ctx.lineTo(botGoal.right, TABLE_H); ctx.stroke();

    // 3D Metallic Goal-Post Bumpers (Direkler)
    const posts = [
      [topGoal.left, 0, GOAL_COLORS.top], [topGoal.right, 0, GOAL_COLORS.top],
      [botGoal.left, TABLE_H, GOAL_COLORS.bot], [botGoal.right, TABLE_H, GOAL_COLORS.bot],
    ];
    posts.forEach(([px, py, gCol]) => {
      ctx.save();
      ctx.shadowColor = gCol;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(px, py, 9, 0, Math.PI * 2);
      ctx.fillStyle = '#f8fafc';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px, py, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = gCol;
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();

    // Active Full Center-Line Laser Barrier
    if (halfWall) {
      const x1 = 6;
      const x2 = TABLE_W - 6;
      const pulse = 0.75 + 0.25 * Math.sin(now * 0.015);
      ctx.save();
      ctx.strokeStyle = '#ffe600';
      ctx.shadowColor = '#ffe600';
      ctx.shadowBlur = 18 * pulse;
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x1, TABLE_H / 2); ctx.lineTo(x2, TABLE_H / 2); ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.shadowBlur = 0;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x1, TABLE_H / 2); ctx.lineTo(x2, TABLE_H / 2); ctx.stroke();
      ctx.restore();
    }

    // Active Power-Up Countdown Bars (top-left of table)
    if (state.activePowers.list.length > 0) {
      ctx.save();
      state.activePowers.list.forEach((pw, idx) => {
        const y = 26 + idx * 24;
        const pct = Math.max(0, pw.timer / pw.duration);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
        ctx.beginPath(); ctx.roundRect(14, y, 148, 18, 9); ctx.fill();
        ctx.fillStyle = '#ffe600';
        ctx.beginPath(); ctx.roundRect(16, y + 2, 144 * pct, 14, 7); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 10px system-ui, sans-serif';
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        const timeLabel = state.roundActive ? `${pw.timer.toFixed(1)}s` : t('waiting');
        ctx.fillText(`${powerLabel(pw.type)} ${timeLabel}`, 22, y + 9);
      });
      ctx.restore();
    }

    const p1Pal = PADDLE_COLORS[state.paddleColor] || PADDLE_COLORS.cyan;
    const isUnstoppable = hasPower(1, 'unstoppable') || hasPower(2, 'unstoppable');
    const puckPal = isUnstoppable
      ? { main: '#ff4500', core: '#ffe066' }
      : (PUCK_COLORS[state.puckColor] || PUCK_COLORS.gold);

    // Puck trail
    for (let i = 0; i < puck.trail.length; i++) {
      const t = puck.trail[i], frac = (i + 1) / puck.trail.length;
      ctx.beginPath();
      ctx.arc(t.x, t.y, puck.r * (0.45 + 0.45 * frac), 0, Math.PI * 2);
      ctx.fillStyle = puckPal.main; ctx.globalAlpha = frac * 0.28; ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Premium Puck
    ctx.save();
    ctx.beginPath(); ctx.arc(puck.x + 2, puck.y + 4, puck.r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)'; ctx.fill();

    ctx.shadowColor = puckPal.main; ctx.shadowBlur = 18;
    const puckGrad = ctx.createRadialGradient(
      puck.x - puck.r * 0.3, puck.y - puck.r * 0.3, 2,
      puck.x, puck.y, puck.r
    );
    puckGrad.addColorStop(0, puckPal.core);
    puckGrad.addColorStop(1, puckPal.main);
    ctx.beginPath(); ctx.arc(puck.x, puck.y, puck.r, 0, Math.PI * 2);
    ctx.fillStyle = puckGrad; ctx.fill();

    ctx.shadowBlur = 0;
    ctx.beginPath(); ctx.arc(puck.x, puck.y, puck.r * 0.56, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();

    // Premium Paddles (custom color for P1)
    drawPaddle(p1, p1Pal.main, p1Pal.dark, p1Pal.core, hasPower(1, 'megaPaddle'), now);
    drawPaddle(p2, theme.p2, theme.p2Dark, theme.p2Core, hasPower(2, 'megaPaddle'), now);

    // Particles
    for (let i = 0; i < particles.length; i++) {
      const pt = particles[i];
      ctx.globalAlpha = Math.max(0, pt.life);
      ctx.fillStyle = pt.color;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  // ═══ UI Bindings ═════════════════════════════
  p1PowerBar.addEventListener('click', (e) => {
    const btn = e.target.closest('.power-btn');
    if (!btn) return;
    const power = btn.dataset.power;
    if (state.mode === 'online' && net.isGuest) {
      state.powerReady.p1 = false;
      syncPowerBars();
      net.sendEvent({ type: 'activate_power', power });
    } else {
      activatePower(1, power);
    }
  });

  p2PowerBar.addEventListener('click', (e) => {
    const btn = e.target.closest('.power-btn');
    if (!btn) return;
    activatePower(2, btn.dataset.power);
  });

  function bindPillGroup(groupId, attr, onChange) {
    const group = document.getElementById(groupId);
    group.addEventListener('click', (e) => {
      const btn = e.target.closest('.pill');
      if (!btn) return;
      group.querySelectorAll('.pill').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      onChange(btn.dataset[attr]);
    });
  }

  bindPillGroup('aiDifficultyGroup', 'diff', (val) => { state.aiDiff = val; });
  bindPillGroup('langGroup', 'lang', (val) => { setLanguage(val); });
  bindPillGroup('scoreLimitGroup', 'score', (val) => { state.scoreLimit = Number(val); });
  bindPillGroup('themeGroup', 'theme', (val) => { state.themeKey = val; });
  bindPillGroup('speedGroup', 'speed', (val) => { state.speedMode = val; });

  function bindSwatchGroup(groupId, onChange) {
    const group = document.getElementById(groupId);
    if (!group) return;
    group.addEventListener('click', (e) => {
      const btn = e.target.closest('.swatch');
      if (!btn) return;
      group.querySelectorAll('.swatch').forEach((s) => s.classList.remove('active'));
      btn.classList.add('active');
      onChange(btn.dataset.color);
    });
  }
  bindSwatchGroup('paddleColorGroup', (val) => { state.paddleColor = val; });
  bindSwatchGroup('puckColorGroup', (val) => { state.puckColor = val; });

  const toggleSoundBtn = document.getElementById('toggleSound');
  const toggleHapticBtn = document.getElementById('toggleHaptic');
  const btnSoundHud = document.getElementById('btnSoundHud');
  const iconSoundOn = document.getElementById('iconSoundOn');
  const iconSoundOff = document.getElementById('iconSoundOff');

  function syncSoundUI() {
    const on = window.soundEngine.enabled;
    toggleSoundBtn.classList.toggle('active', on);
    toggleSoundBtn.textContent = on ? t('soundOn') : t('soundOff');
    iconSoundOn.classList.toggle('hidden', !on);
    iconSoundOff.classList.toggle('hidden', on);
  }

  toggleSoundBtn.addEventListener('click', () => {
    window.soundEngine.enabled = !window.soundEngine.enabled;
    syncSoundUI();
  });
  btnSoundHud.addEventListener('click', () => {
    window.soundEngine.enabled = !window.soundEngine.enabled;
    syncSoundUI();
  });
  toggleHapticBtn.addEventListener('click', () => {
    window.soundEngine.hapticEnabled = !window.soundEngine.hapticEnabled;
    const on = window.soundEngine.hapticEnabled;
    toggleHapticBtn.classList.toggle('active', on);
    toggleHapticBtn.textContent = on ? t('hapticOn') : t('hapticOff');
  });

  document.getElementById('btnPlay2P').addEventListener('click', () => startMatch('2p'));
  document.getElementById('btnPlayAI').addEventListener('click', () => startMatch('ai'));

  document.getElementById('btnPause').addEventListener('click', () => {
    if (state.screen !== 'playing' && state.screen !== 'countdown' && state.screen !== 'power_select') return;
    state.prevScreen = state.screen;
    state.screen = 'paused';
    document.getElementById('pauseScoreText').textContent = `${state.scores.p1} - ${state.scores.p2}`;
    pauseOverlay.classList.remove('hidden');
  });
  document.getElementById('btnResume').addEventListener('click', () => {
    pauseOverlay.classList.add('hidden');
    state.screen = state.prevScreen || 'playing';
  });
  document.getElementById('btnRestart').addEventListener('click', () => startMatch(state.mode));
  document.getElementById('btnPlayAgain').addEventListener('click', () => {
    if (state.mode === 'online') {
      if (net.isHost && net.isOnline) {
        net.startGame();
      } else {
        gameOverOverlay.classList.add('hidden');
        onlineOverlay.classList.remove('hidden');
        showLobbyPanel(lobbyGuestWait);
      }
      return;
    }
    startMatch(state.mode);
  });

  function goToMenu() {
    state.screen = 'menu';
    hideBanner();
    if (state.mode === 'online') net.disconnect();
    pauseOverlay.classList.add('hidden');
    gameOverOverlay.classList.add('hidden');
    hudControls.classList.add('hidden');
    p1PowerBar.classList.add('hidden');
    p2PowerBar.classList.add('hidden');
    onlineOverlay.classList.add('hidden');
    menuOverlay.classList.remove('hidden');
  }

  document.getElementById('btnMainMenu').addEventListener('click', goToMenu);
  document.getElementById('btnOverMenu').addEventListener('click', goToMenu);

  // ═══ Online & Bluetooth Lobby UI ═════════════
  const lobbyChoose = document.getElementById('lobbyChoose');
  const lobbyHost = document.getElementById('lobbyHost');
  const lobbyJoin = document.getElementById('lobbyJoin');
  const lobbyGuestWait = document.getElementById('lobbyGuestWait');
  const lobbyPeerLeft = document.getElementById('lobbyPeerLeft');
  const lobbyBtChoose = document.getElementById('lobbyBtChoose');
  const lobbyBtScan = document.getElementById('lobbyBtScan');

  function showLobbyPanel(panel) {
    [lobbyChoose, lobbyHost, lobbyJoin, lobbyGuestWait, lobbyPeerLeft, lobbyBtChoose, lobbyBtScan].forEach(
      (el) => el && el.classList.add('hidden')
    );
    panel.classList.remove('hidden');
  }

  document.getElementById('btnOnline').addEventListener('click', () => {
    menuOverlay.classList.add('hidden');
    onlineOverlay.classList.remove('hidden');
    showLobbyPanel(lobbyChoose);
  });

  document.getElementById('btnOnlineBack').addEventListener('click', () => {
    onlineOverlay.classList.add('hidden');
    menuOverlay.classList.remove('hidden');
  });

  // ── Bluetooth Lobby ──
  const btErrorEl = document.getElementById('btError');
  const btDeviceListEl = document.getElementById('btDeviceList');
  const btScanStatusEl = document.getElementById('btScanStatus');
  const btJoinErrorEl = document.getElementById('btJoinError');
  const discoveredAddrs = new Set();

  function addBtDeviceRow(dev) {
    if (!dev || !dev.address || discoveredAddrs.has(dev.address)) return;
    discoveredAddrs.add(dev.address);
    const btn = document.createElement('button');
    btn.className = 'bt-device-item';
    const label = document.createElement('span');
    label.textContent = dev.name || 'Bluetooth Device';
    const tag = document.createElement('small');
    tag.textContent = dev.paired ? (state.lang === 'en' ? 'Paired' : 'Eşleşmiş') : dev.address;
    btn.appendChild(label);
    btn.appendChild(tag);
    btn.addEventListener('click', async () => {
      btJoinErrorEl.classList.add('hidden');
      btScanStatusEl.textContent = state.lang === 'en' ? 'Connecting...' : 'Bağlanılıyor...';
      try {
        await net.stopBluetoothScan();
        await net.connectBluetoothDevice(dev.address);
      } catch (err) {
        btJoinErrorEl.textContent = err.message || 'Bağlantı başarısız.';
        btJoinErrorEl.classList.remove('hidden');
        btScanStatusEl.textContent = t('btScanning');
      }
    });
    btDeviceListEl.appendChild(btn);
  }

  net.onBtDeviceFound = (dev) => addBtDeviceRow(dev);

  document.getElementById('btnBluetooth').addEventListener('click', () => {
    btErrorEl.classList.add('hidden');
    menuOverlay.classList.add('hidden');
    onlineOverlay.classList.remove('hidden');
    showLobbyPanel(lobbyBtChoose);
  });

  document.getElementById('btnBtBack').addEventListener('click', () => {
    net.disconnect();
    onlineOverlay.classList.add('hidden');
    menuOverlay.classList.remove('hidden');
  });

  document.getElementById('btnBtHost').addEventListener('click', async () => {
    btErrorEl.classList.add('hidden');
    try {
      await net.startBluetoothHost({
        scoreLimit: state.scoreLimit,
        themeKey: state.themeKey,
        speedMode: state.speedMode,
      });
      showLobbyPanel(lobbyHost);
      document.getElementById('roomCodeDisplay').textContent = '📡 BT';
      document.getElementById('lobbyHostStatus').textContent = state.lang === 'en'
        ? 'Waiting for opponent via Bluetooth...'
        : 'Bluetooth ile rakip bekleniyor...';
      document.getElementById('btnStartOnline').classList.add('hidden');
    } catch (err) {
      btErrorEl.textContent = err.message || 'Bluetooth başlatılamadı.';
      btErrorEl.classList.remove('hidden');
    }
  });

  async function runBtScan() {
    btErrorEl.classList.add('hidden');
    btJoinErrorEl.classList.add('hidden');
    btDeviceListEl.innerHTML = '';
    discoveredAddrs.clear();
    btScanStatusEl.textContent = t('btScanning');
    try {
      const paired = await net.scanBluetoothDevices();
      showLobbyPanel(lobbyBtScan);
      if (Array.isArray(paired)) paired.forEach(addBtDeviceRow);
    } catch (err) {
      showLobbyPanel(lobbyBtChoose);
      btErrorEl.textContent = err.message || 'Bluetooth taraması başlatılamadı.';
      btErrorEl.classList.remove('hidden');
    }
  }

  document.getElementById('btnBtScan').addEventListener('click', runBtScan);
  document.getElementById('btnBtRescan').addEventListener('click', runBtScan);
  document.getElementById('btnBtScanBack').addEventListener('click', async () => {
    await net.stopBluetoothScan();
    showLobbyPanel(lobbyBtChoose);
  });

  function applyCustomServerUrl() {
    const raw = (document.getElementById('customServerInput')?.value || '').trim();
    if (!raw) {
      net.serverUrl = null;
      return;
    }
    if (raw.startsWith('ws://') || raw.startsWith('wss://')) {
      net.serverUrl = raw;
    } else {
      net.serverUrl = `ws://${raw}:3001`;
    }
  }

  document.getElementById('btnCreateRoom').addEventListener('click', async () => {
    applyCustomServerUrl();
    showLobbyPanel(lobbyHost);
    document.getElementById('roomCodeDisplay').textContent = '...';
    document.getElementById('lobbyHostStatus').textContent = state.lang === 'en'
      ? 'Connecting to server...'
      : 'Sunucuya bağlanılıyor...';
    document.getElementById('btnStartOnline').classList.add('hidden');

    try {
      await net.createOnlineRoom({
        scoreLimit: state.scoreLimit,
        themeKey: state.themeKey,
        speedMode: state.speedMode,
      });
    } catch (err) {
      document.getElementById('lobbyHostStatus').textContent = err.message;
    }
  });

  net.onRoomCreated = (code) => {
    document.getElementById('roomCodeDisplay').textContent = code;
    document.getElementById('lobbyHostStatus').textContent = t('waitingOpp');
  };

  net.onPlayerJoined = (peerName) => {
    document.getElementById('lobbyHostStatus').textContent = peerName
      ? `${peerName} — ${t('oppJoined')}`
      : t('oppJoined');
    document.getElementById('btnStartOnline').classList.remove('hidden');
  };

  document.getElementById('btnStartOnline').addEventListener('click', () => {
    net.startGame({
      scoreLimit: state.scoreLimit,
      themeKey: state.themeKey,
      speedMode: state.speedMode,
    });
  });

  net.onGameStart = (settings) => {
    if (settings) {
      state.scoreLimit = settings.scoreLimit || 7;
      state.themeKey = settings.themeKey || 'neon';
      state.speedMode = settings.speedMode || 'normal';
    }
    startMatch('online');
  };

  document.getElementById('btnCancelHost').addEventListener('click', () => {
    const wasBt = net.transport === 'bluetooth';
    net.disconnect();
    showLobbyPanel(wasBt ? lobbyBtChoose : lobbyChoose);
  });

  const codeInputs = [1, 2, 3, 4].map((i) => document.getElementById('codeInput' + i));

  document.getElementById('btnJoinRoom').addEventListener('click', () => {
    showLobbyPanel(lobbyJoin);
    codeInputs.forEach((el) => { el.value = ''; });
    document.getElementById('joinError').classList.add('hidden');
    codeInputs[0].focus();
  });

  codeInputs.forEach((input, idx) => {
    input.addEventListener('input', () => {
      input.value = input.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (input.value.length === 1 && idx < 3) codeInputs[idx + 1].focus();
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && input.value === '' && idx > 0) codeInputs[idx - 1].focus();
      if (e.key === 'Enter') document.getElementById('btnSubmitJoin').click();
    });
  });

  document.getElementById('btnSubmitJoin').addEventListener('click', async () => {
    const code = codeInputs.map((el) => el.value).join('').toUpperCase();
    if (code.length < 4) {
      document.getElementById('joinError').textContent = state.lang === 'en'
        ? 'Enter all 4 characters.'
        : '4 haneli kodu tam girin.';
      document.getElementById('joinError').classList.remove('hidden');
      return;
    }
    document.getElementById('joinError').classList.add('hidden');
    const btnJoin = document.getElementById('btnSubmitJoin');
    btnJoin.disabled = true;
    applyCustomServerUrl();
    try {
      await net.joinOnlineRoom(code);
    } catch (err) {
      document.getElementById('joinError').textContent = err.message;
      document.getElementById('joinError').classList.remove('hidden');
    } finally {
      btnJoin.disabled = false;
    }
  });

  net.onRoomJoined = (code, settings) => {
    if (settings) {
      state.scoreLimit = settings.scoreLimit || 7;
      state.themeKey = settings.themeKey || 'neon';
      state.speedMode = settings.speedMode || 'normal';
    }
    document.getElementById('guestRoomCode').textContent = code === 'BT' ? '📡 BT' : code;
    showLobbyPanel(lobbyGuestWait);
  };

  net.onError = (msg) => {
    if (!lobbyJoin.classList.contains('hidden')) {
      document.getElementById('joinError').textContent = msg;
      document.getElementById('joinError').classList.remove('hidden');
    } else if (!lobbyHost.classList.contains('hidden')) {
      document.getElementById('lobbyHostStatus').textContent = msg;
    } else if (!lobbyBtScan.classList.contains('hidden')) {
      btJoinErrorEl.textContent = msg;
      btJoinErrorEl.classList.remove('hidden');
    }
  };

  document.getElementById('btnCancelJoin').addEventListener('click', () => {
    net.disconnect();
    showLobbyPanel(lobbyChoose);
  });

  document.getElementById('btnCancelGuestWait').addEventListener('click', () => {
    const wasBt = net.transport === 'bluetooth';
    net.disconnect();
    showLobbyPanel(wasBt ? lobbyBtChoose : lobbyChoose);
  });

  net.onPeerLeft = (msg) => {
    if (state.screen === 'playing' || state.screen === 'countdown' || state.screen === 'goal') {
      state.screen = 'paused';
      hudControls.classList.add('hidden');
    }
    document.getElementById('peerLeftMsg').textContent = msg || 'Rakip ayrıldı.';
    onlineOverlay.classList.remove('hidden');
    showLobbyPanel(lobbyPeerLeft);
  };

  document.getElementById('btnPeerLeftMenu').addEventListener('click', () => {
    net.disconnect();
    goToMenu();
  });

  requestAnimationFrame(update);
})();
