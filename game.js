/* V1: ОЧИСТИТЕЛЬ АДА — очищенный и исправленный движок без изменения оригинальных механик и стиля */
(function () {
    'use strict';

    const canvas = document.getElementById('canvas');
    const ctx = canvas.getContext('2d', { alpha: true });

    const dom = {
        whiplashHudTop: document.getElementById('whiplash-hud-top'),
        whiplashChargeTop: document.getElementById('whiplash-charge-top'),
        whiplashSlot: document.getElementById('slot-whiplash'),
        whiplashChargeBottom: document.getElementById('whiplash-charge-bottom'),
        healthFill: document.getElementById('health-fill'),
        hardDamageFill: document.getElementById('hard-damage-fill'),
        healthText: document.getElementById('health-text'),
        scoreValue: document.getElementById('score-value'),
        waveValue: document.getElementById('wave-value'),
        chapterValue: document.getElementById('chapter-value'),
        bossBar: document.getElementById('boss-bar'),
        bossName: document.getElementById('boss-name'),
        bossHpText: document.getElementById('boss-hp-text'),
        bossFill: document.getElementById('boss-fill'),
        bossBar2: document.getElementById('boss-bar-2'),
        bossName2: document.getElementById('boss-name-2'),
        bossHpText2: document.getElementById('boss-hp-text-2'),
        bossFill2: document.getElementById('boss-fill-2'),
        chapterBanner: document.getElementById('chapter-banner'),
        chapterBannerLayer: document.getElementById('chapter-banner-layer'),
        chapterBannerSub: document.getElementById('chapter-banner-sub'),
        styleMeter: document.getElementById('style-meter'),
        styleTitle: document.getElementById('style-title'),
        styleRankText: document.getElementById('style-rank-text'),
        styleBarFill: document.getElementById('style-bar-fill'),
        styleLogBox: document.getElementById('style-log-box'),
        weaponInfo: document.getElementById('weapon-info'),
        coinHud: document.getElementById('coin-hud'),
        coinCountText: document.getElementById('coin-count-text'),
        coinPips: Array.from(document.querySelectorAll('#coin-hud .coin-pip')),
        coinPipFills: Array.from(document.querySelectorAll('#coin-hud .coin-pip-fill')),
        miniCoinPips: Array.from(document.querySelectorAll('#slot-coin-pips .mini-coin-pip')),
        variantDisplay: document.getElementById('variant-display'),
        weaponSlots: Array.from(document.querySelectorAll('.weapon-slot:not(#slot-whiplash)')),
        railgunChargeFill: document.getElementById('railgun-charge-fill'),
        gameOver: document.getElementById('game-over'),
        finalScore: document.getElementById('final-score'),
        restartBtn: document.getElementById('restart-btn'),
        introScreen: document.getElementById('intro-screen'),
        introFrame1: document.getElementById('intro-frame-1'),
        introFrame2: document.getElementById('intro-frame-2'),
        introLines: [
            document.getElementById('line-1'),
            document.getElementById('line-2'),
            document.getElementById('line-3')
        ],
        mainMenu: document.getElementById('main-menu'),
        startBtn: document.getElementById('start-btn'),
        docsBtn: document.getElementById('docs-btn'),
        bestScoreValue: document.getElementById('best-score-value'),
        bestWaveValue: document.getElementById('best-wave-value'),
        docsScreen: document.getElementById('docs-screen'),
        docsScroll: document.getElementById('docs-scroll'),
        docsCloseBtn: document.getElementById('docs-close-btn'),
        tabBtns: Array.from(document.querySelectorAll('.tab-btn')),
        tabContents: Array.from(document.querySelectorAll('.tab-content')),
        pauseScreen: document.getElementById('pause-screen'),
        credit: document.getElementById('credit'),
        settingsScreen: document.getElementById('settings-screen'),
        settingsBtn: document.getElementById('settings-btn'),
        settingsCloseBtn: document.getElementById('settings-close-btn'),
        volumeSlider: document.getElementById('volume-slider'),
        volumeValue: document.getElementById('volume-value'),
        scanlinesToggleBtn: document.getElementById('scanlines-toggle-btn'),
        soundToggleBtn: document.getElementById('sound-toggle-btn'),
        lowHpVignette: document.getElementById('low-hp-vignette'),
        scanlines: document.querySelector('.scanlines')
    };

    /* ==================== КОНСТАНТЫ И КОНФИГ ==================== */
    const MAX_PARTICLES = 420;
    const PUNCH_COOLDOWN = 440;
    const PARRY_COOLDOWN = 280;
    const PUNCH_DURATION = 160;
    const PUNCH_RADIUS = 102;
    const HARD_DAMAGE_RATIO = 0.35;
    const HARD_DAMAGE_MAX_RATIO = 0.72;

    // TEST-ФЛАГ: выключен в живой игре!
    // Пока false, на 10-й волне по-прежнему спавнится временный ENRAGED Malicious Face.
    const ENABLE_CERBERUS_TEST = false;
    const CERBERUS_TEST_CONFIG = {
        pairCount: 2,
        pairSpreadX: 165,
        baseHp: 1150,
        hpPerTier: 500,
        radius: 46,
        baseSpeed: 1.65,
        speedPerTier: 0.12,
        dashSpeed: 11.5,
        dashWindupMs: 620,
        dashDurationMs: 340,
        dashCooldownMs: 3400,
        orbWindupMs: 700,
        orbCooldownMs: 2800,
        orbSpeed: 10.5,
        orbSplashRadius: 95,
        stompRange: 170,
        stompWindupMs: 680,
        stompRadius: 175,
        stompCooldownMs: 4200,
        recoverMs: 450,
        enrageOnPartnerDeath: true,
        enrageSpeedMult: 1.18,
        enrageCooldownMult: 0.72,
        enrageDashMult: 1.22
    };

    const STYLE_RANKS = [
        { name: 'D', title: 'DESTRUCTIVE', color: '#888888', min: 0, max: 1000, titleSize: '11px', titleTrack: '2px', rankSize: '42px' },
        { name: 'C', title: 'CHAOTIC', color: '#00ff00', min: 1000, max: 2000, titleSize: '11px', titleTrack: '2px', rankSize: '42px' },
        { name: 'B', title: 'BRUTAL', color: '#0088ff', min: 2000, max: 3500, titleSize: '11px', titleTrack: '2px', rankSize: '42px' },
        { name: 'A', title: 'ANARCHIC', color: '#ffff00', min: 3500, max: 5000, titleSize: '11px', titleTrack: '2px', rankSize: '42px' },
        { name: 'S', title: 'SUPREME', color: '#ff8800', min: 5000, max: 7000, titleSize: '11px', titleTrack: '2px', rankSize: '42px' },
        { name: 'SS', title: 'SSADISTIC', color: '#ff2222', min: 7000, max: 9500, titleSize: '9px', titleTrack: '1px', rankSize: '34px' },
        { name: 'SSS', title: 'SSSHIELDBREAKER', color: '#ff00ff', min: 9500, max: 12500, titleSize: '8px', titleTrack: '0.5px', rankSize: '28px' },
        { name: 'ULTRAKILL', title: 'MAX', color: '#ffff00', min: 12500, max: 999999, titleSize: '11px', titleTrack: '2px', rankSize: '20px' }
    ];

    function createWeapons() {
        return [
            {
                id: 0,
                name: 'РЕВОЛЬВЕР',
                color: '#ffff00',
                damage: 48,
                speed: 23,
                fireRate: 195,
                count: 1,
                spread: 0.05,
                size: 12,
                lastFired: 0,
                lastCoin: 0,
                trail: true,
                variants: [
                    { name: 'БАЗОВЫЙ', damage: 48 },
                    { name: 'МАРКСМАН', damage: 32 }
                ],
                currentVariant: 0
            },
            {
                id: 1,
                name: 'ДРОБОВИК',
                color: '#ff4400',
                damage: 26,
                speed: 17,
                fireRate: 480,
                count: 8,
                spread: 0.15,
                size: 8,
                lastFired: 0,
                trail: false
            },
            {
                id: 2,
                name: 'ГВОЗДЕМЁТ',
                color: '#00ffff',
                damage: 14,
                speed: 26,
                fireRate: 38,
                count: 1,
                spread: 0.22,
                size: 9,
                lastFired: 0,
                trail: true
            },
            {
                id: 3,
                name: 'РЕЙЛГАН',
                color: '#0088ff',
                damage: 200,
                speed: 75,
                fireRate: 12000,
                count: 1,
                spread: 0,
                size: 8.1,
                lastFired: -12000,
                trail: true,
                piercing: true
            }
        ];
    }

    /* ==================== СОСТОЯНИЕ ИГРЫ ==================== */
    let WIDTH = 0;
    let HEIGHT = 0;

    let introTimeouts = [];
    let skipIntroHandler = null;
    let creditTimeout = null;
    let menuFadeTimeout = null;
    let docsFadeTimeout = null;
    let settingsFadeTimeout = null;
    let animationFrameId = null;
    let lastFrameTime = 0;

    const player = {
        x: 0, y: 0,
        vx: 0, vy: 0,
        radius: 32,
        speed: 9.2,
        health: 280,
        maxHealth: 280,
        angle: 0,
        invincible: 0,
        hardDamage: 0,
        hardDamageDelay: 0
    };

    const hook = {
        active: false,
        x: 0, y: 0,
        vx: 0, vy: 0,
        speed: 50,
        state: 'idle',
        target: null,
        cooldownEnd: 0,
        cooldownDuration: 500,
        shortCooldown: false
    };

    const COIN_MAX = 4;
    const COIN_RECHARGE_MS = 4000;
    const COIN_THROW_CD_MS = 180;
    const COIN_LIFE_FRAMES = 165;
    const COIN_SPLIT_START = 21;
    const COIN_SPLIT_END = 58;
    const WHIPLASH_COIN_CD_MS = 220;

    const coinPool = {
        count: COIN_MAX,
        rechargeStart: 0,
        lastThrow: 0
    };

    let pedestalX = 0;
    let pedestalY = 0;
    let pickedUp = false;

    let weapons = createWeapons();
    let currentWeapon = 0;

    let bullets = [];
    let enemies = [];
    let particles = [];
    let powerups = [];
    let spawnIndicators = [];
    let enemyBullets = [];
    let coins = [];
    let bloodDrops = [];

    const keys = {};
    const mouse = { x: 0, y: 0, pressed: false };

    let freezeFrames = 0;
    let flashActive = 0;
    let stylePoints = 0;
    let styleLog = [];
    let cachedStyleLogKey = '';
    let loggedStyleId = 0;
    let lastKillTime = 0;
    let streakKills = 0;

    let punchActive = 0;
    let punchCooldownEnd = 0;
    let punchVisualAngle = 0;

    let score = 0;
    let wave = 1;
    let killsThisWave = 0;
    let requiredKills = 6;
    let chapter = 'prelude'; // 'prelude' | 'limbo'
    let themeBlend = 0;      // 0 = Prelude, 1 = Limbo
    let themeTarget = 0;
    let activeBoss = null;
    let beams = [];
    let explosionRings = [];
    let pendingExplosions = [];
    let chapterBannerTimeout = null;

    let gameRunning = false;
    let gameOverFlag = false;
    let gameState = 'menu'; // 'menu' | 'intro' | 'game'
    let isPaused = false;
    let pauseStartTime = 0;
    let spawnTimer = 0;
    let screenShake = 0;

    /* ==================== РЕКОРДЫ (localStorage) ==================== */
    const STORAGE_KEY = 'v1_hellcleaner_records_v1';
    const records = loadRecords();
    let runStartBestScore = records.bestScore;
    let runStartBestWave = records.bestWave;

    function sanitizeNonNegInt(value) {
        const num = Number(value);
        if (!Number.isFinite(num) || num < 0) return 0;
        return Math.floor(num);
    }

    function loadRecords() {
        try {
            const raw = window.localStorage.getItem(STORAGE_KEY);
            if (!raw) return { bestScore: 0, bestWave: 0 };
            const parsed = JSON.parse(raw);
            return {
                bestScore: sanitizeNonNegInt(parsed && parsed.bestScore),
                bestWave: sanitizeNonNegInt(parsed && parsed.bestWave)
            };
        } catch (_err) {
            return { bestScore: 0, bestWave: 0 };
        }
    }

    function saveRecords() {
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
        } catch (_err) {
            // Игнорируем ошибку, если хранилище недоступно
        }
    }

    function renderMenuRecords() {
        if (dom.bestScoreValue) {
            dom.bestScoreValue.textContent = String(records.bestScore).padStart(6, '0');
        }
        if (dom.bestWaveValue) {
            dom.bestWaveValue.textContent = String(records.bestWave).padStart(2, '0');
        }
    }

    function commitRecords(currentScore, currentWave) {
        const finalScore = sanitizeNonNegInt(currentScore);
        const finalWave = sanitizeNonNegInt(currentWave);
        let changed = false;

        if (finalScore > records.bestScore) {
            records.bestScore = finalScore;
            changed = true;
        }
        if (finalWave > records.bestWave) {
            records.bestWave = finalWave;
            changed = true;
        }
        if (changed) {
            saveRecords();
            renderMenuRecords();
        }
        return {
            finalScore,
            finalWave,
            isNewScore: finalScore > runStartBestScore,
            isNewWave: finalWave > runStartBestWave
        };
    }

    /* ==================== ЗВУК (Web Audio API), НАСТРОЙКИ И СОК ==================== */
    const MUTE_STORAGE_KEY = 'v1_hellcleaner_muted_v1';
    const VOLUME_STORAGE_KEY = 'v1_hellcleaner_volume_v1';
    const SCANLINES_STORAGE_KEY = 'v1_hellcleaner_scanlines_v1';
    const MAX_MASTER_GAIN = 0.72;
    const MAX_FLOATING_TEXTS = 24;
    let floatingTexts = [];

    let soundMuted = false;
    let soundVolume = 58; // 0..100 (58% ≈ прежние 0.42 masterGain)
    let scanlinesEnabled = true;
    try {
        soundMuted = window.localStorage.getItem(MUTE_STORAGE_KEY) === '1';
        const savedVol = window.localStorage.getItem(VOLUME_STORAGE_KEY);
        if (savedVol !== null) {
            const parsedVol = Number(savedVol);
            if (Number.isFinite(parsedVol)) soundVolume = Math.max(0, Math.min(100, Math.round(parsedVol)));
        }
        const savedScan = window.localStorage.getItem(SCANLINES_STORAGE_KEY);
        if (savedScan !== null) scanlinesEnabled = savedScan !== '0';
    } catch (_err) {
        soundMuted = false;
        soundVolume = 58;
        scanlinesEnabled = true;
    }

    function getTargetGain() {
        return soundMuted ? 0 : (soundVolume / 100) * MAX_MASTER_GAIN;
    }

    let audioCtx = null;
    let masterGain = null;
    let compressor = null;
    let noiseBuffer = null;
    const sfxLastTime = {
        nailgun: 0,
        enemyHit: 0,
        explosion: 0
    };

    function ensureAudio() {
        if (!audioCtx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return null;
            try {
                audioCtx = new AudioCtx();
                compressor = audioCtx.createDynamicsCompressor();
                compressor.threshold.value = -14;
                compressor.knee.value = 12;
                compressor.ratio.value = 6;
                compressor.attack.value = 0.003;
                compressor.release.value = 0.12;

                masterGain = audioCtx.createGain();
                masterGain.gain.value = getTargetGain();

                compressor.connect(masterGain);
                masterGain.connect(audioCtx.destination);

                const sampleRate = audioCtx.sampleRate;
                const buffer = audioCtx.createBuffer(1, sampleRate, sampleRate);
                const data = buffer.getChannelData(0);
                for (let i = 0; i < sampleRate; i++) {
                    data[i] = Math.random() * 2 - 1;
                }
                noiseBuffer = buffer;
            } catch (_err) {
                return null;
            }
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume().catch(() => {});
        }
        return audioCtx;
    }

    function applyScanlinesVisibility(forceHide = false) {
        if (!dom.scanlines) return;
        dom.scanlines.style.display = (!forceHide && scanlinesEnabled) ? 'block' : 'none';
    }

    function updateSettingsUI() {
        const effectiveMuted = soundMuted || soundVolume === 0;
        if (dom.soundToggleBtn) {
            dom.soundToggleBtn.classList.toggle('muted', effectiveMuted);
            dom.soundToggleBtn.setAttribute('aria-pressed', effectiveMuted ? 'true' : 'false');
            const label = dom.soundToggleBtn.querySelector('.sound-toggle-label');
            if (label) label.textContent = effectiveMuted ? 'ВЫКЛ' : 'ВКЛ';
        }
        if (dom.volumeSlider) {
            dom.volumeSlider.value = String(soundVolume);
        }
        if (dom.volumeValue) {
            dom.volumeValue.textContent = `${soundVolume}%`;
        }
        if (dom.scanlinesToggleBtn) {
            dom.scanlinesToggleBtn.classList.toggle('muted', !scanlinesEnabled);
            dom.scanlinesToggleBtn.setAttribute('aria-pressed', scanlinesEnabled ? 'true' : 'false');
            const label = dom.scanlinesToggleBtn.querySelector('.scanlines-toggle-label');
            if (label) label.textContent = scanlinesEnabled ? 'ВКЛ' : 'ВЫКЛ';
        }
    }

    function applyMasterGain() {
        if (masterGain && audioCtx) {
            masterGain.gain.setTargetAtTime(getTargetGain(), audioCtx.currentTime, 0.015);
        }
    }

    function toggleMute() {
        soundMuted = !soundMuted;
        if (!soundMuted && soundVolume === 0) {
            soundVolume = 58;
            try {
                window.localStorage.setItem(VOLUME_STORAGE_KEY, String(soundVolume));
            } catch (_err) {}
        }
        try {
            window.localStorage.setItem(MUTE_STORAGE_KEY, soundMuted ? '1' : '0');
        } catch (_err) {
            // Игнорируем ошибку, если хранилище недоступно
        }
        applyMasterGain();
        updateSettingsUI();
        if (!soundMuted && soundVolume > 0) {
            ensureAudio();
            sfx.uiClick();
        }
    }

    function setVolume(newVol, playPreview = false) {
        soundVolume = Math.max(0, Math.min(100, Math.round(newVol)));
        soundMuted = soundVolume === 0;
        try {
            window.localStorage.setItem(VOLUME_STORAGE_KEY, String(soundVolume));
            window.localStorage.setItem(MUTE_STORAGE_KEY, soundMuted ? '1' : '0');
        } catch (_err) {}
        applyMasterGain();
        updateSettingsUI();
        if (playPreview && soundVolume > 0) {
            ensureAudio();
            sfx.uiClick();
        }
    }

    function toggleScanlines() {
        scanlinesEnabled = !scanlinesEnabled;
        try {
            window.localStorage.setItem(SCANLINES_STORAGE_KEY, scanlinesEnabled ? '1' : '0');
        } catch (_err) {}
        applyScanlinesVisibility(false);
        updateSettingsUI();
        sfx.uiClick();
    }

    function playTone(freqStart, freqEnd, duration, type = 'sine', volume = 0.25, delay = 0) {
        if (soundMuted) return;
        const ac = ensureAudio();
        if (!ac || !compressor) return;
        const start = ac.currentTime + delay;
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(Math.max(20, freqStart), start);
        if (freqEnd !== freqStart) {
            osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), start + duration);
        }
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(volume, start + Math.min(0.008, duration * 0.2));
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        osc.connect(gain);
        gain.connect(compressor);
        osc.start(start);
        osc.stop(start + duration + 0.02);
    }

    function playNoise(duration, filterType, freqStart, freqEnd, q, volume, delay = 0) {
        if (soundMuted) return;
        const ac = ensureAudio();
        if (!ac || !compressor || !noiseBuffer) return;
        const start = ac.currentTime + delay;
        const src = ac.createBufferSource();
        src.buffer = noiseBuffer;
        const filter = ac.createBiquadFilter();
        filter.type = filterType;
        filter.Q.value = q;
        filter.frequency.setValueAtTime(Math.max(40, freqStart), start);
        if (freqEnd !== freqStart) {
            filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), start + duration);
        }
        const gain = ac.createGain();
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(volume, start + Math.min(0.006, duration * 0.15));
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(compressor);
        src.start(start, Math.random() * Math.max(0.01, 1 - duration), duration + 0.02);
    }

    const sfx = {
        revolver(isMarksman) {
            playTone(isMarksman ? 760 : 660, 95, 0.12, 'sawtooth', 0.22);
            playTone(isMarksman ? 1480 : 1120, 260, 0.05, 'square', 0.09);
            playNoise(0.11, 'bandpass', isMarksman ? 2100 : 1700, 480, 1.1, 0.24);
        },
        shotgun() {
            playTone(155, 38, 0.22, 'triangle', 0.42);
            playTone(260, 58, 0.16, 'sawtooth', 0.18);
            playNoise(0.24, 'lowpass', 1500, 200, 0.8, 0.44);
            playTone(720, 420, 0.04, 'square', 0.06, 0.14);
        },
        nailgun() {
            const nowMs = performance.now();
            if (nowMs - sfxLastTime.nailgun < 32) return;
            sfxLastTime.nailgun = nowMs;
            const jitter = 0.9 + Math.random() * 0.22;
            playTone(430 * jitter, 150 * jitter, 0.045, 'square', 0.095);
            playNoise(0.032, 'highpass', 2400 * jitter, 1600 * jitter, 1.0, 0.08);
        },
        railgun() {
            playTone(160, 30, 0.46, 'sine', 0.55);
            playTone(940, 88, 0.42, 'sawtooth', 0.28);
            playTone(1880, 220, 0.26, 'square', 0.12);
            playNoise(0.45, 'bandpass', 3200, 360, 1.8, 0.38);
        },
        coinThrow() {
            playTone(2080, 2620, 0.14, 'sine', 0.22);
            playTone(4160, 3820, 0.18, 'sine', 0.09, 0.015);
        },
        coinGlint() {
            playTone(3520, 4400, 0.08, 'sine', 0.12);
            playTone(5280, 4800, 0.07, 'triangle', 0.06, 0.015);
        },
        coinDead() {
            playTone(680, 320, 0.06, 'triangle', 0.08);
        },
        coinRicochet(isSplit) {
            playTone(isSplit ? 2680 : 2460, isSplit ? 3420 : 2980, 0.16, 'sine', isSplit ? 0.3 : 0.26);
            playTone(isSplit ? 4180 : 3690, isSplit ? 4960 : 4200, 0.22, 'sine', isSplit ? 0.18 : 0.14, 0.02);
            if (isSplit) playTone(1860, 2480, 0.18, 'triangle', 0.14, 0.01);
            playTone(540, 120, 0.08, 'sawtooth', 0.16);
            playNoise(0.07, 'highpass', 3000, 1400, 1.2, 0.16);
        },
        whiplashShoot() {
            playTone(320, 860, 0.11, 'triangle', 0.18);
            playNoise(0.12, 'bandpass', 950, 3600, 2.2, 0.2);
        },
        whiplashCatch() {
            playTone(540, 180, 0.09, 'square', 0.18);
            playTone(1120, 740, 0.08, 'triangle', 0.12);
            playNoise(0.08, 'bandpass', 1800, 650, 2.0, 0.18);
        },
        punchSwing() {
            playNoise(0.09, 'bandpass', 1350, 320, 1.4, 0.16);
        },
        punchHit() {
            playTone(220, 52, 0.13, 'triangle', 0.34);
            playNoise(0.09, 'lowpass', 900, 180, 1.0, 0.22);
        },
        parry(isCoin) {
            playTone(118, 30, 0.4, 'sine', 0.65);
            playTone(260, 54, 0.2, 'sawtooth', 0.24);
            playTone(isCoin ? 1175 : 1046, isCoin ? 1319 : 1108, 0.34, 'sine', 0.24, 0.01);
            playTone(isCoin ? 2349 : 1568, isCoin ? 2637 : 2093, 0.28, 'triangle', 0.16, 0.015);
            playNoise(0.14, 'highpass', 2400, 700, 1.2, 0.34);
        },
        enemyHit() {
            const nowMs = performance.now();
            if (nowMs - sfxLastTime.enemyHit < 45) return;
            sfxLastTime.enemyHit = nowMs;
            playTone(240 + Math.random() * 60, 110, 0.04, 'triangle', 0.1);
        },
        explosion(big) {
            const nowMs = performance.now();
            if (!big && nowMs - sfxLastTime.explosion < 55) return;
            sfxLastTime.explosion = nowMs;
            const dur = big ? 0.38 : 0.24;
            playTone(big ? 96 : 120, 26, dur, 'sine', big ? 0.46 : 0.28);
            playNoise(dur, 'lowpass', big ? 950 : 720, 90, 0.9, big ? 0.38 : 0.24);
        },
        playerHit() {
            playTone(185, 48, 0.19, 'sawtooth', 0.32);
            playNoise(0.14, 'lowpass', 1000, 160, 1.0, 0.26);
        },
        pickup() {
            playTone(440, 440, 0.12, 'square', 0.12, 0);
            playTone(554, 554, 0.12, 'square', 0.12, 0.06);
            playTone(659, 659, 0.14, 'square', 0.13, 0.12);
            playTone(880, 988, 0.28, 'triangle', 0.18, 0.18);
        },
        waveUp() {
            playTone(220, 262, 0.18, 'sawtooth', 0.14, 0);
            playTone(330, 392, 0.2, 'sawtooth', 0.14, 0.12);
            playTone(440, 523, 0.32, 'triangle', 0.18, 0.24);
        },
        weaponSwitch(isVariant) {
            playTone(isVariant ? 780 : 520, isVariant ? 1040 : 680, 0.05, 'square', 0.075);
        },
        uiClick() {
            playTone(620, 820, 0.05, 'square', 0.07);
        },
        gameOver() {
            playTone(220, 196, 0.26, 'sawtooth', 0.18, 0);
            playTone(165, 146, 0.28, 'sawtooth', 0.18, 0.22);
            playTone(110, 52, 0.6, 'triangle', 0.28, 0.46);
        },
        droneWarn() {
            playTone(880, 1320, 0.08, 'square', 0.12, 0);
            playTone(1100, 1560, 0.09, 'square', 0.12, 0.08);
        },
        droneBoom() {
            playTone(140, 32, 0.34, 'sawtooth', 0.32);
            playTone(88, 24, 0.42, 'sine', 0.48);
            playNoise(0.36, 'lowpass', 1400, 120, 0.9, 0.42);
        },
        bossRoar() {
            playTone(130, 52, 0.55, 'sawtooth', 0.32, 0);
            playTone(92, 36, 0.65, 'sine', 0.44, 0.05);
            playNoise(0.45, 'lowpass', 620, 140, 1.4, 0.28);
        },
        bossCharge() {
            playTone(260, 1180, 0.72, 'sawtooth', 0.16, 0);
            playTone(520, 2240, 0.68, 'sine', 0.12, 0.04);
        },
        bossBeam() {
            playTone(190, 42, 0.42, 'sawtooth', 0.38);
            playTone(1040, 210, 0.28, 'square', 0.2);
            playNoise(0.36, 'bandpass', 2400, 320, 1.3, 0.4);
        },
        bossDown() {
            playTone(150, 28, 0.75, 'sine', 0.58, 0);
            playTone(280, 62, 0.65, 'sawtooth', 0.28, 0.02);
            playTone(523, 659, 0.25, 'triangle', 0.18, 0.2);
            playTone(784, 1046, 0.42, 'triangle', 0.22, 0.36);
            playNoise(0.65, 'lowpass', 1200, 80, 0.8, 0.42);
        },
        themeShift() {
            playTone(196, 293, 0.45, 'triangle', 0.16, 0);
            playTone(293, 392, 0.5, 'triangle', 0.16, 0.2);
            playTone(392, 587, 0.65, 'sine', 0.2, 0.42);
        }
    };

    function spawnFloatingText(x, y, text, color = '#ffffff', size = 14, life = 46) {
        if (floatingTexts.length >= MAX_FLOATING_TEXTS) floatingTexts.shift();
        floatingTexts.push({
            x,
            y,
            text,
            color,
            size,
            life,
            maxLife: life,
            vy: -1.65
        });
    }

    /* ==================== КЭШИ ДЛЯ ОПТИМИЗАЦИИ РЕНДЕРА И HUD ==================== */
    const MAX_BLOOD = 260;
    const glowSpriteCache = new Map();
    let bgRadialGradPrelude = null;
    let bgRadialGradLimbo = null;
    let floorPatternPrelude = null;
    let floorPatternLimbo = null;
    let punchGrad = null;
    const hudCache = {
        pickedUp: null,
        rankName: '',
        stylePct: -1,
        hpPct: -1,
        hardPct: -1,
        hpText: '',
        scoreText: '',
        waveText: '',
        chapter: '',
        bossSlots: [
            { visible: null, enraged: null, label: '', pct: -1, text: '' },
            { visible: null, enraged: null, label: '', pct: -1, text: '' }
        ],
        weapon: -1,
        variant: -1,
        coinCount: -1,
        coinPct: -1,
        coinCompact: null,
        hookPct: -1,
        hookReady: null,
        railPct: -1,
        railReady: null,
        lowHpOp: -1
    };

    function syncCoinPool(now) {
        if (coinPool.count >= COIN_MAX) {
            coinPool.count = COIN_MAX;
            coinPool.rechargeStart = 0;
            return 0;
        }
        if (coinPool.rechargeStart <= 0) {
            coinPool.rechargeStart = now;
        }
        const elapsed = Math.max(0, now - coinPool.rechargeStart);
        if (elapsed >= COIN_RECHARGE_MS) {
            const gained = Math.floor(elapsed / COIN_RECHARGE_MS);
            coinPool.count = Math.min(COIN_MAX, coinPool.count + gained);
            if (coinPool.count >= COIN_MAX) {
                coinPool.rechargeStart = 0;
                return 0;
            }
            coinPool.rechargeStart += gained * COIN_RECHARGE_MS;
        }
        return Math.min(1, Math.max(0, (now - coinPool.rechargeStart) / COIN_RECHARGE_MS));
    }

    function tryThrowCoin(now) {
        syncCoinPool(now);
        if (coinPool.count <= 0) return false;
        if (now - coinPool.lastThrow < COIN_THROW_CD_MS) return false;
        coinPool.count--;
        if (coinPool.rechargeStart <= 0) {
            coinPool.rechargeStart = now;
        }
        coinPool.lastThrow = now;
        if (weapons[0]) weapons[0].lastCoin = now;
        sfx.coinThrow();
        const cx = player.x + Math.cos(player.angle) * 42;
        const cy = player.y + Math.sin(player.angle) * 42;
        coins.push({
            x: cx, y: cy,
            vx: Math.cos(player.angle) * 14 + (player.vx || 0) * 0.85,
            vy: Math.sin(player.angle) * 14 + (player.vy || 0) * 0.85,
            life: COIN_LIFE_FRAMES,
            maxLife: COIN_LIFE_FRAMES,
            age: 0,
            juggleSplitEnd: 0,
            splitReady: false,
            splitFlashPlayed: false,
            whiplashCount: 0,
            punchBounces: 0,
            dead: false,
            size: 8
        });
        return true;
    }

    function findNearestCoinTarget(x, y, excludeSet, maxDist) {
        let minDist = maxDist;
        let best = null;
        for (let i = 0; i < enemies.length; i++) {
            const e = enemies[i];
            if (excludeSet && excludeSet.has(e)) continue;
            const d = Math.hypot(e.x - x, e.y - y);
            if (d < minDist) {
                minDist = d;
                best = e;
            }
        }
        return best;
    }

    function findNearestOtherCoin(x, y, maxDist) {
        let minDist = maxDist;
        let best = null;
        for (let i = 0; i < coins.length; i++) {
            const c = coins[i];
            if (c.dead) continue;
            const d = Math.hypot(c.x - x, c.y - y);
            if (d < minDist) {
                minDist = d;
                best = c;
            }
        }
        return best;
    }

    function killCoinOnSurface(c) {
        if (c.dead) return;
        c.dead = true;
        c.splitReady = false;
        c.vx *= 0.15;
        c.vy = 0;
        c.life = Math.min(c.life, 28);
        sfx.coinDead();
        createParticles(c.x, c.y, 6, '#887755', 2, 4, 1, 3.5, 6, 14);
    }

    function getGlowSprite(color) {
        let sprite = glowSpriteCache.get(color);
        if (sprite) return sprite;
        const size = 128;
        sprite = document.createElement('canvas');
        sprite.width = size;
        sprite.height = size;
        const gctx = sprite.getContext('2d');
        const half = size / 2;
        const grad = gctx.createRadialGradient(half, half, 4, half, half, half);
        grad.addColorStop(0, color);
        grad.addColorStop(0.32, color);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        gctx.globalAlpha = 0.72;
        gctx.fillStyle = grad;
        gctx.fillRect(0, 0, size, size);
        glowSpriteCache.set(color, sprite);
        return sprite;
    }

    function drawGlow(x, y, radius, color, alpha = 0.55) {
        if (alpha <= 0.01) return;
        const prevAlpha = ctx.globalAlpha;
        ctx.globalAlpha = prevAlpha * alpha;
        ctx.drawImage(getGlowSprite(color), x - radius, y - radius, radius * 2, radius * 2);
        ctx.globalAlpha = prevAlpha;
    }

    function buildFloorPatterns() {
        if (typeof ctx.createPattern !== 'function') return;
        if (!floorPatternPrelude) {
            const tile = document.createElement('canvas');
            tile.width = 128;
            tile.height = 128;
            const tctx = tile.getContext('2d');
            if (tctx && typeof tctx.fillRect === 'function') {
                // Промышленный металлический пол Prelude (128x128 плитками 64x64)
                tctx.fillStyle = 'rgba(18, 2, 2, 0.48)';
                tctx.fillRect(0, 0, 128, 128);
                for (let ty = 0; ty < 128; ty += 64) {
                    for (let tx = 0; tx < 128; tx += 64) {
                        const alt = ((tx + ty) / 64) % 2 === 0;
                        // Плита и фаска
                        tctx.fillStyle = alt ? 'rgba(42, 7, 6, 0.54)' : 'rgba(28, 4, 4, 0.54)';
                        tctx.fillRect(tx + 2, ty + 2, 60, 60);
                        tctx.fillStyle = 'rgba(255, 105, 45, 0.11)';
                        tctx.fillRect(tx + 2, ty + 2, 60, 2);
                        tctx.fillRect(tx + 2, ty + 2, 2, 60);
                        tctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
                        tctx.fillRect(tx + 2, ty + 60, 60, 2);
                        tctx.fillRect(tx + 60, ty + 2, 2, 60);
                        // Декоративная решётка в чётных плитах
                        if (alt) {
                            tctx.fillStyle = 'rgba(8, 0, 0, 0.68)';
                            for (let gy = 14; gy < 50; gy += 8) {
                                tctx.fillRect(tx + 14, ty + gy, 36, 4);
                            }
                            tctx.fillStyle = 'rgba(255, 110, 40, 0.12)';
                            tctx.fillRect(tx + 14, ty + 12, 36, 2);
                        } else {
                            // Потёртости и центральный шов
                            tctx.fillStyle = 'rgba(115, 22, 14, 0.22)';
                            tctx.fillRect(tx + 10, ty + 31, 44, 2);
                        }
                        // Угловые заклёпки
                        tctx.fillStyle = 'rgba(255, 135, 65, 0.22)';
                        tctx.fillRect(tx + 6, ty + 6, 3, 3);
                        tctx.fillRect(tx + 55, ty + 6, 3, 3);
                        tctx.fillRect(tx + 6, ty + 55, 3, 3);
                        tctx.fillRect(tx + 55, ty + 55, 3, 3);
                    }
                }
                floorPatternPrelude = ctx.createPattern(tile, 'repeat');
            }
        }
        if (!floorPatternLimbo) {
            const tile = document.createElement('canvas');
            tile.width = 128;
            tile.height = 128;
            const tctx = tile.getContext('2d');
            if (tctx && typeof tctx.fillRect === 'function') {
                // Искусственные храмовые мраморно-изумрудные плиты Limbo
                tctx.fillStyle = 'rgba(4, 18, 18, 0.44)';
                tctx.fillRect(0, 0, 128, 128);
                for (let ty = 0; ty < 128; ty += 64) {
                    for (let tx = 0; tx < 128; tx += 64) {
                        const alt = ((tx + ty) / 64) % 2 === 0;
                        tctx.fillStyle = alt ? 'rgba(14, 52, 47, 0.56)' : 'rgba(8, 35, 37, 0.56)';
                        tctx.fillRect(tx + 2, ty + 2, 60, 60);
                        // Тонкая бирюзово-золотая окантовка
                        tctx.fillStyle = 'rgba(95, 255, 195, 0.15)';
                        tctx.fillRect(tx + 2, ty + 2, 60, 2);
                        tctx.fillRect(tx + 2, ty + 2, 2, 60);
                        tctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
                        tctx.fillRect(tx + 2, ty + 60, 60, 2);
                        tctx.fillRect(tx + 60, ty + 2, 2, 60);
                        // Инкрустация храмового узора
                        tctx.fillStyle = alt ? 'rgba(255, 220, 115, 0.13)' : 'rgba(85, 255, 187, 0.12)';
                        tctx.fillRect(tx + 12, ty + 12, 40, 1);
                        tctx.fillRect(tx + 12, ty + 51, 40, 1);
                        tctx.fillRect(tx + 12, ty + 12, 1, 40);
                        tctx.fillRect(tx + 51, ty + 12, 1, 40);
                        // Центральный ромб/точка
                        tctx.fillStyle = 'rgba(150, 255, 220, 0.24)';
                        tctx.fillRect(tx + 30, ty + 30, 4, 4);
                    }
                }
                floorPatternLimbo = ctx.createPattern(tile, 'repeat');
            }
        }
    }

    function buildGradients() {
        if (WIDTH > 0 && HEIGHT > 0) {
            const maxDim = Math.max(WIDTH, HEIGHT);
            bgRadialGradPrelude = ctx.createRadialGradient(WIDTH / 2, HEIGHT / 2, 70, WIDTH / 2, HEIGHT / 2, maxDim);
            bgRadialGradPrelude.addColorStop(0, 'rgba(255, 55, 0, 0.22)');
            bgRadialGradPrelude.addColorStop(1, 'rgba(90, 0, 0, 0.55)');

            bgRadialGradLimbo = ctx.createRadialGradient(WIDTH / 2, HEIGHT / 2, 70, WIDTH / 2, HEIGHT / 2, maxDim);
            bgRadialGradLimbo.addColorStop(0, 'rgba(105, 225, 175, 0.22)');
            bgRadialGradLimbo.addColorStop(0.55, 'rgba(24, 92, 82, 0.34)');
            bgRadialGradLimbo.addColorStop(1, 'rgba(8, 28, 32, 0.62)');
        }
        if (!punchGrad) {
            punchGrad = ctx.createRadialGradient(0, 0, 15, 0, 0, 125);
            punchGrad.addColorStop(0, 'rgba(51, 204, 255, 0.75)');
            punchGrad.addColorStop(0.4, 'rgba(0, 170, 255, 0.42)');
            punchGrad.addColorStop(1, 'rgba(0, 50, 150, 0)');
        }
        buildFloorPatterns();
    }

    function isBossWave(w) {
        return w > 0 && w % 5 === 0;
    }

    function getRequiredKills(w) {
        if (w === 10 && ENABLE_CERBERUS_TEST) return CERBERUS_TEST_CONFIG.pairCount;
        if (isBossWave(w)) return 1;
        if (w === 1) return 6;
        if (w === 2) return 9;
        if (w === 3) return 11;
        if (w === 4) return 13;
        if (w >= 6 && w <= 9) return 14 + (w - 6) * 2;
        if (w === 11) return 14;
        return Math.floor(14 + (w - 11) * 3.5);
    }

    function clearChapterBanner() {
        if (chapterBannerTimeout !== null) {
            clearTimeout(chapterBannerTimeout);
            chapterBannerTimeout = null;
        }
        if (dom.chapterBanner) {
            dom.chapterBanner.classList.add('hidden');
            dom.chapterBanner.style.animation = 'none';
        }
    }

    function showChapterBanner(title, sub) {
        if (!dom.chapterBanner) return;
        clearChapterBanner();
        if (dom.chapterBannerLayer) dom.chapterBannerLayer.textContent = title;
        if (dom.chapterBannerSub) dom.chapterBannerSub.textContent = sub;
        dom.chapterBanner.classList.remove('hidden');
        void dom.chapterBanner.offsetWidth;
        dom.chapterBanner.style.animation = 'chapterBannerAnim 3.6s ease-out forwards';
        chapterBannerTimeout = setTimeout(() => {
            chapterBannerTimeout = null;
            dom.chapterBanner.classList.add('hidden');
        }, 3650);
    }

    function spawnMaliciousFace(now, forceEnraged = false) {
        // ВРЕМЕННЫЙ ПЛЕЙСХОЛДЕР: на 10-й волне спавнится постоянно ENRAGED Malicious Face,
        // пока в игру не добавлен отдельный босс Cerberus!
        const bossTier = Math.max(1, Math.floor(wave / 5));
        const baseHp = 1550 + (bossTier - 1) * 700;
        const maxHp = forceEnraged ? Math.floor(baseHp * 1.25) : baseHp;
        const bx = WIDTH / 2;
        const by = Math.max(160, HEIGHT * 0.24);
        const boss = {
            x: bx,
            y: by,
            radius: Math.min(76, (56 + (bossTier - 1) * 3) * (forceEnraged ? 1.08 : 1)),
            speed: (1.8 + bossTier * 0.18) * (forceEnraged ? 1.22 : 1),
            health: maxHp,
            maxHealth: maxHp,
            damage: Math.floor((22 + bossTier * 4) * (forceEnraged ? 1.2 : 1)),
            angle: Math.atan2(player.y - by, player.x - bx),
            type: 'boss',
            bossTier,
            buffed: forceEnraged,
            isTempCerberusPlaceholder: forceEnraged, // Временно до добавления Cerberus
            lastShot: now - (forceEnraged ? 700 : 400),
            lastBeam: now - (forceEnraged ? 2600 : 2000),
            beamChargeEnd: 0,
            beamAngle: 0,
            beamLocked: false,
            orbitDir: Math.random() < 0.5 ? -1 : 1,
            hookStun: 0,
            exploded: false
        };
        enemies.push(boss);
        activeBoss = boss;
        createParticles(bx, by, forceEnraged ? 72 : 52, forceEnraged ? '#ff2200' : '#ff6622', 6, 18, 3, 12, 18, 42);
        screenShake = forceEnraged ? 24 : 18;
        sfx.bossRoar();
        spawnFloatingText(
            bx,
            by - boss.radius - 18,
            forceEnraged ? 'MALICIOUS FACE [ENRAGED]' : 'MALICIOUS FACE',
            forceEnraged ? '#ff5522' : '#ffbb66',
            forceEnraged ? 19 : 18,
            78
        );
    }

    function pointToSegmentDist(px, py, x1, y1, x2, y2) {
        const ldx = x2 - x1;
        const ldy = y2 - y1;
        const lenSq = ldx * ldx + ldy * ldy;
        if (lenSq === 0) return Math.hypot(px - x1, py - y1);
        const t = Math.max(0, Math.min(1, ((px - x1) * ldx + (py - y1) * ldy) / lenSq));
        return Math.hypot(px - (x1 + t * ldx), py - (y1 + t * ldy));
    }

    function queueDroneExplosion(d, fromPunch = false) {
        if (!d || d.exploded) return;
        d.exploded = true;
        pendingExplosions.push({
            x: d.x,
            y: d.y,
            radius: 120,
            enemyDamage: 85,
            playerDamage: fromPunch ? 0 : Math.floor(24 + Math.max(0, wave - 10) * 1.2) + (d.buffed ? 8 : 0),
            fromPunch
        });
    }

    function enrageCerberusTest(e, label = 'CERBERUS ENRAGED!') {
        if (!e || e.buffed || e.health <= 0) return false;
        e.buffed = true;
        e.speed *= CERBERUS_TEST_CONFIG.enrageSpeedMult;
        screenShake = Math.max(screenShake, 22);
        flashActive = Math.max(flashActive, 8);
        sfx.bossRoar();
        createParticles(e.x, e.y, 44, '#ff2200', 5, 14, 3, 12, 14, 34);
        spawnFloatingText(e.x, e.y - e.radius - 20, label, '#ff4422', 20, 74);
        return true;
    }

    function spawnCerberusTest(now) {
        // TEST: пара каменных стражей Cerberus как в ULTRAKILL (выключено через ENABLE_CERBERUS_TEST = false)
        const cfg = CERBERUS_TEST_CONFIG;
        const bossTier = Math.max(1, Math.floor(wave / 5));
        const maxHp = cfg.baseHp + (bossTier - 1) * cfg.hpPerTier;
        const by = Math.max(170, HEIGHT * 0.26);
        const spread = Math.min(cfg.pairSpreadX, Math.max(96, WIDTH * 0.22));
        const pairId = `cerberus-w${wave}`;
        const spawned = [];

        for (let i = 0; i < cfg.pairCount; i++) {
            const side = cfg.pairCount === 1 ? 0 : (i === 0 ? -1 : 1);
            const bx = Math.max(cfg.radius + 24, Math.min(WIDTH - cfg.radius - 24, WIDTH / 2 + side * spread));
            const staggerMs = i * 950;
            const boss = {
                x: bx,
                y: by,
                radius: cfg.radius,
                speed: cfg.baseSpeed + bossTier * cfg.speedPerTier,
                health: maxHp,
                maxHealth: maxHp,
                damage: 24 + bossTier * 4,
                angle: Math.atan2(player.y - by, player.x - bx),
                type: 'boss',
                bossKind: 'cerberus',
                pairId,
                pairIndex: i,
                test: true,
                bossTier,
                buffed: false,
                state: 'stalk', // 'stalk' | 'dash_windup' | 'dash' | 'throw_windup' | 'stomp_windup' | 'recover'
                stateEndsAt: 0,
                dashAngle: 0,
                dashHitPlayer: false,
                lastDash: now - 1600 + staggerMs,
                lastOrb: now - 1200 + (i === 0 ? 450 : 0),
                lastStomp: now - 2200 + staggerMs * 0.5,
                hookStun: 0,
                exploded: false
            };
            enemies.push(boss);
            spawned.push(boss);
            createParticles(bx, by, 42, '#ff9944', 5, 16, 3, 12, 16, 40);
            spawnFloatingText(bx, by - boss.radius - 18, `CERBERUS ${i + 1} [TEST]`, '#ffdd88', 16, 70);
        }

        activeBoss = spawned[0] || null;
        screenShake = 22;
        sfx.bossRoar();
        return spawned;
    }

    function stepCerberusTestAI(e, dist, edx, edy, dt, now) {
        const cfg = CERBERUS_TEST_CONFIG;
        // Как в ULTRAKILL, Cerberus НЕ впадает в ярость по порогу HP —
        // он становится ENRAGED, только когда погибает второй страж пары (см. recordEnemyKill).
        const cdMult = e.buffed ? cfg.enrageCooldownMult : 1;
        const nx = edx / dist;
        const ny = edy / dist;

        // Мягкое разведение, чтобы два стража не слипались в одну точку
        for (let i = 0; i < enemies.length; i++) {
            const other = enemies[i];
            if (other === e || other.health <= 0 || other.bossKind !== 'cerberus') continue;
            const sx = e.x - other.x;
            const sy = e.y - other.y;
            const sd = Math.hypot(sx, sy);
            const minSep = e.radius + other.radius + 14;
            if (sd > 0.001 && sd < minSep) {
                const push = ((minSep - sd) / minSep) * 2.1 * dt;
                e.x += (sx / sd) * push;
                e.y += (sy / sd) * push;
            }
        }

        if (e.state === 'stalk') {
            e.x += nx * e.speed * dt;
            e.y += ny * e.speed * dt;

            if (dist <= cfg.stompRange && now - e.lastStomp >= cfg.stompCooldownMs * cdMult) {
                e.state = 'stomp_windup';
                e.stateEndsAt = now + Math.round(cfg.stompWindupMs * cdMult);
                sfx.bossCharge();
            } else if (now - e.lastDash >= cfg.dashCooldownMs * cdMult && dist > 140) {
                e.state = 'dash_windup';
                e.dashAngle = e.angle;
                e.dashHitPlayer = false;
                e.stateEndsAt = now + Math.round(cfg.dashWindupMs * cdMult);
                sfx.bossCharge();
            } else if (now - e.lastOrb >= cfg.orbCooldownMs * cdMult && dist >= 165) {
                e.state = 'throw_windup';
                e.stateEndsAt = now + Math.round(cfg.orbWindupMs * cdMult);
                sfx.bossCharge();
            }
        } else if (e.state === 'dash_windup') {
            e.dashAngle = e.angle;
            if (now >= e.stateEndsAt) {
                e.state = 'dash';
                e.stateEndsAt = now + cfg.dashDurationMs;
                screenShake = Math.max(screenShake, 10);
            }
        } else if (e.state === 'dash') {
            const dashMul = e.buffed ? cfg.enrageDashMult : 1;
            const dSpeed = cfg.dashSpeed * dashMul * dt;
            e.x += Math.cos(e.dashAngle) * dSpeed;
            e.y += Math.sin(e.dashAngle) * dSpeed;
            if (Math.random() < 0.65 * dt) {
                createParticles(e.x, e.y, 1, e.buffed ? '#ff4400' : '#ffaa44', 3, 7, 1, 3, 8, 16);
            }
            if (!e.dashHitPlayer && player.invincible <= 0 && dist < player.radius + e.radius + 10) {
                e.dashHitPlayer = true;
                damagePlayer(32 + e.bossTier * 4, 42);
                sfx.playerHit();
                screenShake = 18;
                createParticles(player.x, player.y, 22, '#ff6622', 4, 12, 3, 10, 10, 24);
            }
            if (now >= e.stateEndsAt) {
                e.lastDash = now;
                e.state = 'recover';
                e.stateEndsAt = now + Math.round(cfg.recoverMs * cdMult);
            }
        } else if (e.state === 'throw_windup') {
            if (now >= e.stateEndsAt) {
                const ang = e.angle;
                enemyBullets.push({
                    x: e.x + Math.cos(ang) * (e.radius * 0.9),
                    y: e.y + Math.sin(ang) * (e.radius * 0.9),
                    vx: Math.cos(ang) * cfg.orbSpeed * (e.buffed ? 1.14 : 1),
                    vy: Math.sin(ang) * cfg.orbSpeed * (e.buffed ? 1.14 : 1),
                    damage: 24 + e.bossTier * 3,
                    size: 16,
                    color: e.buffed ? '#ff4400' : '#ffaa22',
                    life: 160,
                    isCerberusOrb: true,
                    splashRadius: cfg.orbSplashRadius
                });
                e.lastOrb = now;
                e.state = 'recover';
                e.stateEndsAt = now + Math.round(cfg.recoverMs * cdMult);
                createParticles(
                    e.x + Math.cos(ang) * e.radius,
                    e.y + Math.sin(ang) * e.radius,
                    18, '#ffbb33', 4, 10, 2, 8, 10, 20
                );
            }
        } else if (e.state === 'stomp_windup') {
            if (now >= e.stateEndsAt) {
                explosionRings.push({ x: e.x, y: e.y, radius: cfg.stompRadius, life: 24, maxLife: 24, fromPunch: false });
                sfx.droneBoom();
                screenShake = Math.max(screenShake, 20);
                createParticles(e.x, e.y, 34, e.buffed ? '#ff3300' : '#ccaa88', 5, 13, 3, 12, 12, 28);
                if (player.invincible <= 0 && dist <= cfg.stompRadius + player.radius * 0.35) {
                    damagePlayer(28 + e.bossTier * 4, 40);
                    sfx.playerHit();
                    player.x = Math.max(player.radius, Math.min(WIDTH - player.radius, player.x + nx * 36));
                    player.y = Math.max(player.radius, Math.min(HEIGHT - player.radius, player.y + ny * 36));
                }
                e.lastStomp = now;
                e.state = 'recover';
                e.stateEndsAt = now + Math.round(cfg.recoverMs * cdMult);
            }
        } else if (e.state === 'recover') {
            if (now >= e.stateEndsAt) {
                e.state = 'stalk';
            }
        }

        e.x = Math.max(e.radius + 16, Math.min(WIDTH - e.radius - 16, e.x));
        e.y = Math.max(e.radius + 130, Math.min(HEIGHT - e.radius - 16, e.y));
    }

    function recordEnemyKill(e, source, bullet) {
        if (e.type === 'boss') {
            const isCerberus = e.bossKind === 'cerberus';
            if (isCerberus) {
                const survivors = enemies.filter(
                    (other) => other !== e && other.type === 'boss' && other.bossKind === 'cerberus' && other.pairId === e.pairId && other.health > 0
                );
                if (survivors.length > 0) {
                    activeBoss = survivors[0];
                    if (CERBERUS_TEST_CONFIG.enrageOnPartnerDeath) {
                        survivors.forEach((partner) => enrageCerberusTest(partner, 'ENRAGED!'));
                    }
                    score += 900 + wave * 90;
                    killsThisWave++;
                    createExplosion(e.x, e.y, true);
                    createParticles(e.x, e.y, 58, '#ffbb66', 6, 18, 4, 14, 20, 48);
                    spawnBlood(e.x, e.y, 32, 1.8);
                    freezeFrames = 8;
                    flashActive = 12;
                    screenShake = 26;
                    sfx.bossDown();
                    addStylePoints(900, 'CERBERUS DOWN');
                    spawnFloatingText(e.x, e.y - 24, '1 DOWN • ENRAGED!', '#ff6633', 20, 74);
                    return;
                }
                activeBoss = null;
                score += 1200 + wave * 120;
                killsThisWave++;
                createExplosion(e.x, e.y, true);
                createParticles(e.x, e.y, 70, '#ffbb66', 7, 20, 4, 15, 22, 55);
                spawnBlood(e.x, e.y, 38, 2.0);
                freezeFrames = 10;
                flashActive = 16;
                screenShake = 30;
                sfx.bossDown();
                addStylePoints(1400, 'CERBERUS DUO DOWN');
                spawnFloatingText(e.x, e.y - 24, 'CERBERUS DUO DOWN!', '#ffdd66', 22, 72);
                return;
            }
            activeBoss = null;
            score += 1200 + wave * 120;
            killsThisWave++;
            createExplosion(e.x, e.y, true);
            createParticles(e.x, e.y, 70, '#ffaa44', 7, 20, 4, 15, 22, 55);
            spawnBlood(e.x, e.y, 38, 2.0);
            freezeFrames = 10;
            flashActive = 16;
            screenShake = 30;
            sfx.bossDown();
            addStylePoints(1200, 'MALICIOUS DOWN');
            spawnFloatingText(e.x, e.y - 24, 'MALICIOUS DOWN!', '#ffdd66', 22, 72);
            return;
        }

        const bossWaveNow = isBossWave(wave);
        if (source === 'punch') {
            score += 150 + wave * 50;
            if (!bossWaveNow) killsThisWave++;
            createExplosion(e.x, e.y, true);
            spawnBlood(e.x, e.y, 22, 1.6);
            if (e.type === 'drone') {
                addStylePoints(e.buffed ? 450 : 250, e.buffed ? 'DRONE BOMBER + ENRAGED' : 'DRONE BOMBER');
                spawnFloatingText(e.x, e.y - 22, 'BOMBER!', '#44ffcc', 15, 48);
                queueDroneExplosion(e, true);
            } else {
                addStylePoints(250, 'DISRESPECT');
                spawnFloatingText(e.x, e.y - 22, 'DISRESPECT', '#33ccff', 13, 46);
            }
            return;
        }

        if (source === 'whiplash') {
            score += 120 + wave * 45;
            if (!bossWaveNow) killsThisWave++;
            createExplosion(e.x, e.y, true);
            spawnBlood(e.x, e.y, 22, 1.8);
            addStylePoints(e.buffed ? 320 : 120, e.buffed ? 'WHIPLASHED + ENRAGED DOWN' : 'WHIPLASHED');
            if (e.type === 'drone' && e.kamikaze) queueDroneExplosion(e, false);
            return;
        }

        if (source === 'blast') {
            score += 140 + wave * 45;
            if (!bossWaveNow) killsThisWave++;
            createExplosion(e.x, e.y, false);
            spawnBlood(e.x, e.y, 16, 1.5);
            addStylePoints(e.buffed ? 380 : 180, e.buffed ? 'CHAIN KILL + ENRAGED DOWN' : 'CHAIN KILL');
            if (e.type === 'drone') queueDroneExplosion(e, false);
            return;
        }

        // source === 'bullet'
        score += 120 + wave * 45;
        if (!bossWaveNow) killsThisWave++;
        createExplosion(e.x, e.y, true);
        spawnBlood(e.x, e.y, 22, 1.8);
        if (e.type === 'drone' && e.kamikaze) {
            queueDroneExplosion(e, false);
        }

        const now = Date.now();
        if (now - lastKillTime < 900) streakKills++;
        else streakKills = 1;
        lastKillTime = now;

        let killReason = 'KILL';
        let killStyle = 120;
        if (streakKills === 2) { killReason = 'DOUBLE KILL'; killStyle = 220; }
        else if (streakKills === 3) { killReason = 'TRIPLE KILL'; killStyle = 350; }
        else if (streakKills > 3) { killReason = 'MULTIKILL'; killStyle = 500; }

        if (bullet && bullet.isUltraricoshot) {
            killReason = 'ULTRARICOSHOT';
            killStyle += 250;
        } else if (bullet && bullet.isRailgun) {
            killReason = 'CONDUCTOR';
            killStyle += 150;
        } else if (bullet && (bullet.isCoinParried || bullet.isParried)) {
            killReason = 'CHARGE PARRIED';
            killStyle += 300;
        } else if (bullet && bullet.isSplitshot) {
            killReason = 'SPLITSHOT';
            killStyle += 120;
        } else if (bullet && bullet.isCoinRicochet) {
            killReason = (bullet.chainCount || 1) > 1 ? 'COIN CHAIN' : 'RICOSHOT';
            killStyle += (bullet.chainCount || 1) > 1 ? 140 : 90;
        } else if (bullet && bullet.isProBoosted) {
            killReason = 'PROJECTILE BOOST';
            killStyle += 220;
        } else if (bullet && bullet.isShotgun && Math.hypot(e.x - player.x, e.y - player.y) < 75) {
            killReason = 'POINT BLANK';
            killStyle += 120;
        }

        if (e.buffed) {
            killReason += ' + ENRAGED DOWN';
            killStyle += 200;
        }
        addStylePoints(killStyle, killReason);
    }

    function processPendingExplosions(now) {
        let safety = 0;
        while (pendingExplosions.length > 0 && safety < 16) {
            safety++;
            const ex = pendingExplosions.shift();
            explosionRings.push({ x: ex.x, y: ex.y, radius: ex.radius, life: 22, maxLife: 22, fromPunch: ex.fromPunch });
            createParticles(ex.x, ex.y, 32, '#33ffcc', 4, 11, 3, 12, 12, 26);
            createParticles(ex.x, ex.y, 28, '#ff5500', 5, 14, 3, 13, 14, 30);
            screenShake = Math.max(screenShake, ex.fromPunch ? 16 : 14);
            sfx.droneBoom();

            if (ex.playerDamage > 0 && player.invincible <= 0) {
                if (Math.hypot(player.x - ex.x, player.y - ex.y) <= ex.radius + player.radius * 0.4) {
                    damagePlayer(ex.playerDamage, 32);
                    sfx.playerHit();
                }
            }

            for (let j = enemies.length - 1; j >= 0; j--) {
                const other = enemies[j];
                if (other.exploded) continue;
                if (Math.hypot(other.x - ex.x, other.y - ex.y) <= ex.radius + other.radius) {
                    // В ULTRAKILL Malicious Face (Maurice) невосприимчив к урону от взрывов
                    if (other.type === 'boss' && other.bossKind !== 'cerberus') {
                        createParticles(other.x, other.y, 6, '#aaaaaa', 2, 5, 1, 5, 6, 12);
                        continue;
                    }
                    other.health -= ex.enemyDamage;
                    spawnBlood(other.x, other.y, 5, 1.3);
                    if (other.health <= 0) {
                        enemies.splice(j, 1);
                        recordEnemyKill(other, ex.fromPunch ? 'blast' : 'blast', null);
                    }
                }
            }
        }
        pendingExplosions.length = 0;
        void now;
    }

    /* ==================== УТИЛИТЫ ==================== */
    function resize() {
        WIDTH = window.innerWidth;
        HEIGHT = window.innerHeight;
        canvas.width = WIDTH;
        canvas.height = HEIGHT;
        buildGradients();
    }

    function escapeHtml(text) {
        return String(text)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    }

    function angleDiff(a, b) {
        let diff = Math.abs(a - b);
        while (diff > Math.PI) diff = Math.PI * 2 - diff;
        return diff;
    }

    function clearIntroTimers() {
        introTimeouts.forEach((id) => clearTimeout(id));
        introTimeouts = [];
        if (skipIntroHandler) {
            document.removeEventListener('keydown', skipIntroHandler);
            dom.introScreen.removeEventListener('mousedown', skipIntroHandler);
            skipIntroHandler = null;
        }
    }

    function clearCreditTimer() {
        if (creditTimeout !== null) {
            clearTimeout(creditTimeout);
            creditTimeout = null;
        }
        dom.credit.style.animation = 'none';
    }

    function stopLoop() {
        if (animationFrameId !== null) {
            cancelAnimationFrame(animationFrameId);
            animationFrameId = null;
        }
    }

    /* ==================== ЧАСТИЦЫ, КРОВЬ, ВЗРЫВЫ ==================== */
    function createParticles(x, y, count, color, sizeMin, sizeMax, speedMin, speedMax, lifeMin, lifeMax, gravity = 0) {
        for (let i = 0; i < count; i++) {
            if (particles.length >= MAX_PARTICLES) break;
            const angle = Math.random() * Math.PI * 2;
            const speed = speedMin + Math.random() * (speedMax - speedMin);
            const life = lifeMin + Math.random() * (lifeMax - lifeMin);
            particles.push({
                x, y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life,
                maxLife: lifeMax,
                size: sizeMin + Math.random() * (sizeMax - sizeMin),
                color,
                gravity,
                alpha: 1
            });
        }
        if (particles.length > MAX_PARTICLES) {
            particles.splice(0, particles.length - MAX_PARTICLES);
        }
    }

    function createExplosion(x, y, big = false) {
        const count = big ? 90 : 45;
        const power = big ? 18 : 10;
        createParticles(x, y, count, '#ff4400', 7, 18, 4, power, 25, 60);
        createParticles(x, y, Math.floor(count / 1.6), '#ffff00', 3, 14, 7, power + 8, 18, 42);
        createParticles(x, y, 25, '#550000', 9, 26, 1, 5, 40, 90, 0.22);
        createParticles(x, y, big ? 22 : 10, '#aa0000', 6, 15, 3, 11, 28, 65);
        screenShake = big ? 22 : 11;
        sfx.explosion(big);
    }

    function spawnBlood(x, y, count, force = 1) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = (2 + Math.random() * 8) * force;
            bloodDrops.push({
                x, y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - (1 + Math.random() * 3),
                size: 3 + Math.random() * 4,
                life: 140 + Math.random() * 100,
                maxLife: 240,
                onFloor: false,
                floorY: y + (Math.random() - 0.5) * 85
            });
        }
        if (bloodDrops.length > MAX_BLOOD) {
            bloodDrops.splice(0, bloodDrops.length - MAX_BLOOD);
        }
    }

    function addSpawnIndicator() {
        const side = Math.floor(Math.random() * 4);
        const offset = 60 + Math.random() * 80;
        let ex, ey;
        if (side === 0) { ex = Math.random() * WIDTH; ey = -offset; }
        else if (side === 1) { ex = WIDTH + offset; ey = Math.random() * HEIGHT; }
        else if (side === 2) { ex = Math.random() * WIDTH; ey = HEIGHT + offset; }
        else { ex = -offset; ey = Math.random() * HEIGHT; }
        spawnIndicators.push({ x: ex, y: ey, life: 48, maxLife: 48 });
    }

    function getCurrentStyleRank() {
        let current = STYLE_RANKS[0];
        for (const r of STYLE_RANKS) {
            if (stylePoints >= r.min) current = r;
        }
        return current;
    }

    function getHardDamageDecayMult(rankName) {
        if (rankName === 'ULTRAKILL') return Infinity;
        if (rankName === 'SSS') return 3.0;
        if (rankName === 'SS') return 2.5;
        if (rankName === 'S') return 2.0;
        return 1.0;
    }

    function getMaxHealableHealth() {
        return Math.max(0, player.maxHealth - player.hardDamage);
    }

    function damagePlayer(amount, invFrames) {
        player.health -= amount;
        player.invincible = invFrames;
        const rank = getCurrentStyleRank();
        if (rank.name !== 'ULTRAKILL') {
            const maxHard = player.maxHealth * HARD_DAMAGE_MAX_RATIO;
            player.hardDamage = Math.min(maxHard, player.hardDamage + amount * HARD_DAMAGE_RATIO);
            player.hardDamageDelay = Math.min(270, Math.max(player.hardDamageDelay, (0.85 + amount / 25) * 60));
        }
        if (pickedUp) {
            stylePoints = Math.max(0, stylePoints - Math.round(amount * 5));
        }
        if (player.health <= 0) endGame();
    }

    function addStylePoints(points, reason) {
        if (!pickedUp) return;
        stylePoints += points;
        styleLog.push({
            text: `+ ${reason}`,
            points,
            timer: 70,
            maxTimer: 70,
            id: loggedStyleId++
        });
        if (styleLog.length > 6) styleLog.shift();
    }

    /* ==================== ИНТРО, МЕНЮ, ПАУЗА ==================== */
    function startIntroSequence() {
        clearIntroTimers();
        gameState = 'intro';

        dom.introScreen.classList.remove('hidden');
        dom.introScreen.style.transition = '';
        dom.introScreen.style.opacity = '1';

        dom.introFrame1.classList.remove('hidden');
        dom.introFrame1.style.transition = '';
        dom.introFrame1.style.opacity = '1';

        dom.introFrame2.classList.add('hidden');
        dom.introLines.forEach((line) => line.classList.remove('visible'));

        introTimeouts.push(setTimeout(() => dom.introLines[0].classList.add('visible'), 400));
        introTimeouts.push(setTimeout(() => dom.introLines[1].classList.add('visible'), 1800));
        introTimeouts.push(setTimeout(() => dom.introLines[2].classList.add('visible'), 3200));

        introTimeouts.push(setTimeout(() => {
            dom.introFrame1.style.transition = 'opacity 1s';
            dom.introFrame1.style.opacity = '0';
            introTimeouts.push(setTimeout(() => {
                dom.introFrame1.classList.add('hidden');
                dom.introFrame2.classList.remove('hidden');
            }, 900));
        }, 6200));

        introTimeouts.push(setTimeout(() => {
            dom.introScreen.style.transition = 'opacity 1.4s';
            dom.introScreen.style.opacity = '0';
            introTimeouts.push(setTimeout(() => {
                clearIntroTimers();
                dom.introScreen.classList.add('hidden');
                startGame();
            }, 1400));
        }, 10800));

        skipIntroHandler = () => {
            if (gameState !== 'intro') return;
            clearIntroTimers();
            dom.introScreen.classList.add('hidden');
            startGame();
        };
        document.addEventListener('keydown', skipIntroHandler);
        dom.introScreen.addEventListener('mousedown', skipIntroHandler);
    }

    function startGameFromMenu() {
        sfx.uiClick();
        if (menuFadeTimeout !== null) clearTimeout(menuFadeTimeout);
        dom.mainMenu.style.transition = 'opacity 0.6s ease-out';
        dom.mainMenu.style.opacity = '0';
        menuFadeTimeout = setTimeout(() => {
            menuFadeTimeout = null;
            dom.mainMenu.classList.add('hidden');
            dom.mainMenu.style.transition = '';
            dom.mainMenu.style.opacity = '1';
            startIntroSequence();
        }, 600);
    }

    function returnToMenu() {
        stopLoop();
        clearIntroTimers();
        clearCreditTimer();
        gameRunning = false;
        gameOverFlag = false;
        isPaused = false;
        mouse.pressed = false;
        gameState = 'menu';

        dom.gameOver.classList.add('hidden');
        dom.pauseScreen.classList.add('hidden');
        dom.weaponInfo.classList.add('hidden');
        dom.styleMeter.classList.add('hidden');
        dom.introScreen.classList.add('hidden');
        dom.docsScreen.classList.add('hidden');
        dom.mainMenu.classList.remove('hidden');
        dom.mainMenu.style.opacity = '1';
        renderMenuRecords();
        clearChapterBanner();
        if (dom.bossBar) {
            dom.bossBar.classList.add('hidden');
            dom.bossBar.classList.remove('enraged');
        }
        if (dom.bossBar2) {
            dom.bossBar2.classList.add('hidden');
            dom.bossBar2.classList.remove('enraged');
        }
        if (dom.lowHpVignette) dom.lowHpVignette.style.opacity = '0';
        hudCache.lowHpOp = -1;
        hudCache.bossSlots.forEach((slot) => {
            slot.visible = null;
            slot.enraged = null;
            slot.label = '';
            slot.pct = -1;
            slot.text = '';
        });
        applyScanlinesVisibility(false);

        ctx.clearRect(0, 0, WIDTH, HEIGHT);
    }

    function resetGame() {
        clearCreditTimer();
        player.x = WIDTH * 0.22;
        player.y = HEIGHT * 0.65;
        player.vx = 0;
        player.vy = 0;
        player.health = player.maxHealth;
        player.angle = 0;
        player.invincible = 0;
        player.hardDamage = 0;
        player.hardDamageDelay = 0;

        pedestalX = WIDTH * 0.72;
        pedestalY = HEIGHT * 0.48;
        pickedUp = false;

        weapons = createWeapons();
        currentWeapon = 0;
        coinPool.count = COIN_MAX;
        coinPool.rechargeStart = 0;
        coinPool.lastThrow = 0;

        bullets = [];
        enemies = [];
        particles = [];
        powerups = [];
        spawnIndicators = [];
        enemyBullets = [];
        coins = [];
        bloodDrops = [];
        floatingTexts = [];
        beams = [];
        explosionRings = [];
        pendingExplosions = [];
        activeBoss = null;

        hook.active = false;
        hook.state = 'idle';
        hook.target = null;
        hook.cooldownEnd = 0;
        hook.cooldownDuration = 500;
        hook.shortCooldown = false;

        score = 0;
        wave = 1;
        killsThisWave = 0;
        requiredKills = getRequiredKills(1);
        chapter = 'prelude';
        themeBlend = 0;
        themeTarget = 0;
        clearChapterBanner();
        runStartBestScore = records.bestScore;
        runStartBestWave = records.bestWave;
        gameOverFlag = false;
        spawnTimer = 0;
        screenShake = 0;
        isPaused = false;
        mouse.pressed = false;

        freezeFrames = 0;
        flashActive = 0;
        stylePoints = 0;
        styleLog = [];
        cachedStyleLogKey = '';
        loggedStyleId = 0;
        lastKillTime = 0;
        streakKills = 0;
        punchActive = 0;
        punchCooldownEnd = 0;

        dom.styleMeter.classList.add('hidden');
        dom.styleLogBox.innerHTML = '';
        dom.weaponInfo.classList.add('hidden');
        dom.pauseScreen.classList.add('hidden');
        dom.gameOver.classList.add('hidden');
        if (dom.bossBar) {
            dom.bossBar.classList.add('hidden');
            dom.bossBar.classList.remove('enraged');
        }
        if (dom.bossBar2) {
            dom.bossBar2.classList.add('hidden');
            dom.bossBar2.classList.remove('enraged');
        }

        dom.healthFill.style.width = '100%';
        if (dom.hardDamageFill) dom.hardDamageFill.style.width = '0%';
        dom.healthText.textContent = `${player.maxHealth} / ${player.maxHealth}`;
        dom.scoreValue.textContent = '000000';
        dom.waveValue.textContent = '01';
        if (dom.chapterValue) {
            dom.chapterValue.textContent = 'PRELUDE';
            dom.chapterValue.className = 'chapter-label chapter-prelude';
        }

        hudCache.pickedUp = null;
        hudCache.rankName = '';
        hudCache.stylePct = -1;
        hudCache.hpPct = -1;
        hudCache.hardPct = -1;
        hudCache.hpText = '';
        hudCache.scoreText = '';
        hudCache.waveText = '';
        hudCache.chapter = '';
        hudCache.bossSlots.forEach((slot) => {
            slot.visible = null;
            slot.enraged = null;
            slot.label = '';
            slot.pct = -1;
            slot.text = '';
        });
        hudCache.weapon = -1;
        hudCache.variant = -1;
        hudCache.coinCount = -1;
        hudCache.coinPct = -1;
        hudCache.coinCompact = null;
        hudCache.hookPct = -1;
        hudCache.hookReady = null;
        hudCache.railPct = -1;
        hudCache.railReady = null;
        hudCache.lowHpOp = -1;
        if (dom.lowHpVignette) dom.lowHpVignette.style.opacity = '0';
    }

    function startGame() {
        clearIntroTimers();
        gameState = 'game';
        resetGame();
        gameRunning = true;
        lastFrameTime = performance.now();

        creditTimeout = setTimeout(() => {
            if (gameState !== 'game') return;
            dom.credit.style.animation = 'none';
            void dom.credit.offsetWidth;
            dom.credit.style.animation = 'creditAnim 6s forwards ease-out';
        }, 2200);

        stopLoop();
        animationFrameId = requestAnimationFrame(gameLoop);
    }

    function restartGame() {
        dom.gameOver.classList.add('hidden');
        startGame();
    }

    function togglePause() {
        isPaused = !isPaused;
        sfx.uiClick();
        if (isPaused) {
            pauseStartTime = Date.now();
            mouse.pressed = false;
            dom.pauseScreen.classList.remove('hidden');
        } else {
            const pauseDuration = Date.now() - pauseStartTime;
            weapons.forEach((w) => {
                if (w.lastFired > 0) w.lastFired += pauseDuration;
                if (w.lastCoin > 0) w.lastCoin += pauseDuration;
            });
            enemies.forEach((e) => {
                if (e.lastShot) e.lastShot += pauseDuration;
                if (e.hookStun) e.hookStun += pauseDuration;
                if (e.lastBeam) e.lastBeam += pauseDuration;
                if (e.beamChargeEnd) e.beamChargeEnd += pauseDuration;
                if (e.kamikazeReadyAt) e.kamikazeReadyAt += pauseDuration;
                if (e.stateEndsAt) e.stateEndsAt += pauseDuration;
                if (e.lastDash) e.lastDash += pauseDuration;
                if (e.lastOrb) e.lastOrb += pauseDuration;
                if (e.lastStomp) e.lastStomp += pauseDuration;
            });
            if (hook.cooldownEnd) hook.cooldownEnd += pauseDuration;
            if (coinPool.rechargeStart > 0) coinPool.rechargeStart += pauseDuration;
            if (coinPool.lastThrow > 0) coinPool.lastThrow += pauseDuration;
            if (punchCooldownEnd) punchCooldownEnd += pauseDuration;
            if (punchActive) punchActive += pauseDuration;
            if (lastKillTime) lastKillTime += pauseDuration;

            lastFrameTime = performance.now();
            dom.pauseScreen.classList.add('hidden');
        }
    }

    function endGame() {
        if (gameOverFlag) return;
        gameOverFlag = true;
        gameRunning = false;
        mouse.pressed = false;
        clearCreditTimer();

        const result = commitRecords(score, wave);
        const scoreBadge = result.isNewScore ? '<span class="record-badge">НОВЫЙ!</span>' : '';
        const waveBadge = result.isNewWave ? '<span class="record-badge">НОВАЯ!</span>' : '';

        dom.finalScore.innerHTML =
            `ФИНАЛЬНЫЙ СЧЁТ: <span style="color:#00ffff; text-shadow:0 0 20px #00ffff">${result.finalScore}</span>` +
            `<br><span style="color:#ffcc88;">ВОЛНА: ${result.finalWave}</span>` +
            `<div class="game-over-records">` +
            `РЕКОРД: <span style="color:#00ffff; text-shadow:0 0 12px #00ffff">${String(records.bestScore).padStart(6, '0')}</span>${scoreBadge}` +
            `<br>МАКС. ВОЛНА: <span style="color:#ffff00; text-shadow:0 0 12px #ffaa00">${String(records.bestWave).padStart(2, '0')}</span>${waveBadge}` +
            `</div>`;
        dom.gameOver.classList.remove('hidden');
        sfx.gameOver();
    }

    /* ==================== КУЛАК FEEDBACKER И ПАРИРОВАНИЕ ==================== */
    function punch() {
        const now = Date.now();
        if (now < punchCooldownEnd || !pickedUp || isPaused || gameState !== 'game') return;

        punchCooldownEnd = now + PUNCH_COOLDOWN;
        punchActive = now + PUNCH_DURATION;
        punchVisualAngle = player.angle;

        createParticles(
            player.x + Math.cos(player.angle) * 20,
            player.y + Math.sin(player.angle) * 20,
            10, '#33ccff', 2, 6, 2, 7, 8, 18
        );

        let parried = false;

        // 1. Парирование ближайшего вражеского снаряда (ровно 1 за удар — без стака +300/+500 HP с веера)
        let bestBulletIdx = -1;
        let bestBulletDist = Infinity;
        for (let i = enemyBullets.length - 1; i >= 0; i--) {
            const b = enemyBullets[i];
            const d = Math.hypot(b.x - player.x, b.y - player.y);
            if (d <= PUNCH_RADIUS && d < bestBulletDist) {
                if (angleDiff(Math.atan2(b.y - player.y, b.x - player.x), player.angle) < 1.05) {
                    bestBulletDist = d;
                    bestBulletIdx = i;
                }
            }
        }
        if (bestBulletIdx !== -1) {
            const b = enemyBullets[bestBulletIdx];
            parried = true;
            bullets.push({
                x: b.x, y: b.y,
                vx: Math.cos(player.angle) * 34,
                vy: Math.sin(player.angle) * 34,
                damage: 160,
                size: 14,
                color: '#ffffff',
                life: 120,
                trail: true,
                piercing: true,
                hitList: new Set(),
                isParried: true
            });

            enemyBullets.splice(bestBulletIdx, 1);
            const healCap = getMaxHealableHealth();
            const healAmt = Math.max(0, Math.round(healCap - player.health));
            if (healCap > player.health) {
                player.health = healCap;
            }
            screenShake = 22;
            addStylePoints(500, 'PARRY');
            freezeFrames = 7;
            flashActive = 12;
            sfx.parry(false);
            spawnFloatingText(
                (b.x + player.x) * 0.5,
                (b.y + player.y) * 0.5 - 26,
                healAmt > 0 ? `PARRY! +${healAmt}` : 'PARRY!',
                '#ffffff', 22, 56
            );

            createParticles(b.x, b.y, 40, '#ffffff', 5, 14, 4, 16, 15, 30);
            createParticles(b.x, b.y, 25, '#ffff00', 3, 10, 6, 20, 10, 25);
        }

        // 2. Парирование монеты (с цепью по другим монетам и отскоком вверх от врага, как в ULTRAKILL)
        if (!parried) {
            for (let i = coins.length - 1; i >= 0; i--) {
                const c = coins[i];
                if (c.dead) continue;
                if (Math.hypot(c.x - player.x, c.y - player.y) <= PUNCH_RADIUS) {
                    if (angleDiff(Math.atan2(c.y - player.y, c.x - player.x), player.angle) < 1.25) {
                        parried = true;
                        const hitX = c.x;
                        const hitY = c.y;
                        const punchBounces = c.punchBounces || 0;
                        coins.splice(i, 1);

                        let vx = Math.cos(player.angle) * 38;
                        let vy = Math.sin(player.angle) * 38;
                        const nextCoin = findNearestOtherCoin(hitX, hitY, 900);
                        let chained = false;
                        if (nextCoin) {
                            const ang = Math.atan2(nextCoin.y - hitY, nextCoin.x - hitX);
                            vx = Math.cos(ang) * 38;
                            vy = Math.sin(ang) * 38;
                            chained = true;
                        } else {
                            const targetE = findNearestCoinTarget(hitX, hitY, null, 1000);
                            if (targetE) {
                                const ang = Math.atan2(targetE.y - hitY, targetE.x - hitX);
                                vx = Math.cos(ang) * 38;
                                vy = Math.sin(ang) * 38;
                            }
                        }

                        bullets.push({
                            x: hitX, y: hitY,
                            vx, vy,
                            damage: 220,
                            size: 16,
                            color: '#ffffaa',
                            life: 120,
                            trail: true,
                            piercing: true,
                            hitList: new Set(),
                            isCoinParried: true,
                            isCoinRicochet: chained,
                            chainCount: chained ? 1 : 0,
                            skipCoinsOnce: chained,
                            punchBounces,
                            bouncedBack: false
                        });

                        addStylePoints(350, 'FISTFUL OF DOLLAR');
                        screenShake = 18;
                        freezeFrames = 5;
                        flashActive = 8;
                        sfx.parry(true);
                        spawnFloatingText(hitX, hitY - 24, chained ? 'FISTFUL CHAIN!' : 'FISTFUL!', '#ffff55', 20, 56);
                        createParticles(hitX, hitY, 30, '#ffff55', 4, 12, 4, 14, 12, 28);
                        break;
                    }
                }
            }
        }

        // 2.5. PROJECTILE BOOST — удар кулаком по своей картечи дробовика (взрывной выстрел, как в ULTRAKILL)
        if (!parried) {
            for (let i = bullets.length - 1; i >= 0; i--) {
                const b = bullets[i];
                if (!b.isShotgun || b.isProBoosted) continue;
                if (Math.hypot(b.x - player.x, b.y - player.y) <= PUNCH_RADIUS) {
                    if (angleDiff(Math.atan2(b.y - player.y, b.x - player.x), player.angle) < 1.18) {
                        parried = true;
                        b.vx = Math.cos(player.angle) * 32;
                        b.vy = Math.sin(player.angle) * 32;
                        b.damage = 110;
                        b.size = 13;
                        b.color = '#ffaa33';
                        b.life = 90;
                        b.trail = true;
                        b.isProBoosted = true;
                        addStylePoints(220, 'PROJECTILE BOOST');
                        screenShake = 14;
                        freezeFrames = 3;
                        flashActive = 6;
                        sfx.parry(false);
                        spawnFloatingText(b.x, b.y - 22, 'PRO BOOST!', '#ffaa33', 18, 46);
                        createParticles(b.x, b.y, 22, '#ffaa33', 4, 11, 3, 12, 10, 22);
                        break;
                    }
                }
            }
        }

        // 3. Урон врагам кулаком
        let hitEnemy = false;
        for (let j = enemies.length - 1; j >= 0; j--) {
            const e = enemies[j];
            if (Math.hypot(e.x - player.x, e.y - player.y) <= PUNCH_RADIUS) {
                if (angleDiff(Math.atan2(e.y - player.y, e.x - player.x), player.angle) < 1.15) {
                    hitEnemy = true;
                    e.health -= 65;
                    const kb = e.type === 'boss' ? 8 : 38;
                    e.x += Math.cos(player.angle) * kb;
                    e.y += Math.sin(player.angle) * kb;
                    spawnBlood(e.x, e.y, 6, 1.4);
                    createParticles(e.x, e.y, 14, '#00aaff', 3, 8, 3, 9, 8, 18);

                    if (e.health <= 0) {
                        enemies.splice(j, 1);
                        recordEnemyKill(e, 'punch', null);
                    } else if (e.type === 'drone' && e.kamikaze) {
                        // Кулак запускает камикадзе-дрона вперёд как бомбу!
                        enemies.splice(j, 1);
                        recordEnemyKill(e, 'punch', null);
                    } else {
                        addStylePoints(40, 'PUNCH');
                    }
                }
            }
        }
        if (pendingExplosions.length > 0) processPendingExplosions(now);

        if (parried) {
            punchCooldownEnd = now + PARRY_COOLDOWN;
        } else if (hitEnemy) {
            screenShake = Math.max(screenShake, 6);
            sfx.punchHit();
        } else {
            sfx.punchSwing();
        }
    }

    /* ==================== ОБНОВЛЕНИЕ СИМУЛЯЦИИ ==================== */
    function update(dt) {
        if (!gameRunning || gameState !== 'game') return;
        const now = Date.now();

        let dx = 0;
        let dy = 0;
        if (keys['w'] || keys['ц']) dy -= 1;
        if (keys['s'] || keys['ы']) dy += 1;
        if (keys['a'] || keys['ф']) dx -= 1;
        if (keys['d'] || keys['в']) dx += 1;

        if (dx !== 0 || dy !== 0) {
            const len = Math.hypot(dx, dy);
            player.vx = (dx / len) * player.speed;
            player.vy = (dy / len) * player.speed;
            player.x += player.vx * dt;
            player.y += player.vy * dt;
        } else {
            player.vx = 0;
            player.vy = 0;
        }
        player.x = Math.max(player.radius, Math.min(WIDTH - player.radius, player.x));
        player.y = Math.max(player.radius, Math.min(HEIGHT - player.radius, player.y));
        player.angle = Math.atan2(mouse.y - player.y, mouse.x - player.x);

        syncCoinPool(now);

        // Хлыст [E]
        if (pickedUp) {
            if ((keys['e'] || keys['у']) && !hook.active && now > hook.cooldownEnd) {
                hook.active = true;
                hook.state = 'shooting';
                hook.x = player.x;
                hook.y = player.y;
                hook.target = null;
                hook.shortCooldown = false;
                hook.vx = Math.cos(player.angle) * hook.speed;
                hook.vy = Math.sin(player.angle) * hook.speed;
                sfx.whiplashShoot();
                createParticles(player.x, player.y, 12, '#00ff00', 3, 7, 2, 8, 10, 20);
            }

            if (hook.active) {
                if (hook.state === 'shooting') {
                    hook.x += hook.vx * dt;
                    hook.y += hook.vy * dt;
                    if (hook.x < 0 || hook.x > WIDTH || hook.y < 0 || hook.y > HEIGHT) {
                        hook.state = 'returning';
                    } else {
                        // Хлыст по монете: подбрасывает к V1, сбрасывает таймер и открывает SPLITSHOT (без урона и траты монеты)
                        let hitCoin = false;
                        for (let i = 0; i < coins.length; i++) {
                            const c = coins[i];
                            if (c.dead) continue;
                            if (Math.hypot(hook.x - c.x, hook.y - c.y) < c.size + 22) {
                                hitCoin = true;
                                hook.state = 'returning';
                                hook.target = null;
                                hook.shortCooldown = true;

                                const cdx = player.x - c.x;
                                const cdy = player.y - c.y;
                                const cdist = Math.hypot(cdx, cdy) || 1;
                                const pullSpeed = cdist > 110
                                    ? Math.min(7.5, 3.2 + (cdist - 110) * 0.016)
                                    : 1.8;
                                c.vx = (cdx / cdist) * pullSpeed + player.vx * 0.35;
                                c.vy = (cdy / cdist) * (pullSpeed * 0.45) - 5.8;
                                c.life = c.maxLife;
                                c.age = 0;
                                c.juggleSplitEnd = 46;
                                c.splitReady = true;
                                c.splitFlashPlayed = true;
                                c.whiplashCount = (c.whiplashCount || 0) + 1;

                                const juggleLabel = c.whiplashCount > 1 ? `JUGGLE ×${c.whiplashCount}!` : 'LASHED!';
                                addStylePoints(30 + Math.min(40, (c.whiplashCount - 1) * 10), 'COIN JUGGLE');
                                sfx.whiplashCatch();
                                sfx.coinGlint();
                                spawnFloatingText(c.x, c.y - 22, juggleLabel, '#55ff88', 16, 44);
                                createParticles(c.x, c.y, 14, '#00ff88', 3, 8, 2, 10, 8, 20);
                                createParticles(c.x, c.y, 12, '#ffff66', 3, 7, 2, 9, 8, 18);
                                break;
                            }
                        }
                        if (!hitCoin) {
                            for (let i = 0; i < enemies.length; i++) {
                                const e = enemies[i];
                                if (Math.hypot(hook.x - e.x, hook.y - e.y) < e.radius + 15) {
                                    hook.state = 'returning';
                                    if (e.type === 'boss') {
                                        hook.target = null;
                                    } else {
                                        hook.target = e;
                                        e.hookStun = now + 1000;
                                    }
                                    addStylePoints(40, 'WHIPLASHED');
                                    sfx.whiplashCatch();
                                    createParticles(hook.x, hook.y, 18, '#00ff00', 4, 9, 2, 12, 10, 25);
                                    break;
                                }
                            }
                        }
                    }
                } else if (hook.state === 'returning') {
                    const hdx = player.x - hook.x;
                    const hdy = player.y - hook.y;
                    const dist = Math.hypot(hdx, hdy);
                    if (hook.target && hook.target.health > 0) {
                        hook.target.health -= 0.5 * dt;
                        spawnBlood(hook.target.x, hook.target.y, 1, 0.4);
                        createParticles(hook.target.x, hook.target.y, 1, '#ff0000', 2, 6, 1, 3, 5, 15);
                        if (hook.target.health <= 0) {
                            const targetIdx = enemies.indexOf(hook.target);
                            if (targetIdx !== -1) {
                                const dead = hook.target;
                                enemies.splice(targetIdx, 1);
                                recordEnemyKill(dead, 'whiplash', null);
                            }
                            hook.target = null;
                        }
                    }
                    if (dist < hook.speed * dt) {
                        hook.active = false;
                        hook.state = 'idle';
                        hook.cooldownDuration = hook.shortCooldown ? WHIPLASH_COIN_CD_MS : 500;
                        hook.cooldownEnd = now + hook.cooldownDuration;
                        hook.shortCooldown = false;
                        if (hook.target) {
                            hook.target.hookStun = now + 1000;
                            hook.target = null;
                        }
                    } else {
                        hook.x += (hdx / dist) * hook.speed * dt;
                        hook.y += (hdy / dist) * hook.speed * dt;
                        if (hook.target && hook.target.health > 0 && enemies.includes(hook.target)) {
                            hook.target.x = hook.x;
                            hook.target.y = hook.y;
                        } else {
                            hook.target = null;
                        }
                    }
                }
            }
        }

        // Стрельба
        if (pickedUp) {
            const weapon = weapons[currentWeapon];
            if (mouse.pressed && now - weapon.lastFired > weapon.fireRate) {
                weapon.lastFired = now;
                const half = (weapon.count - 1) / 2;
                const curDamage = weapon.variants
                    ? weapon.variants[weapon.currentVariant].damage
                    : weapon.damage;

                for (let i = 0; i < weapon.count; i++) {
                    const spread = (i - half) * weapon.spread;
                    const angle = player.angle + spread;
                    bullets.push({
                        x: player.x + Math.cos(player.angle) * 30,
                        y: player.y + Math.sin(player.angle) * 30,
                        vx: Math.cos(angle) * weapon.speed,
                        vy: Math.sin(angle) * weapon.speed,
                        damage: curDamage,
                        size: weapon.size,
                        color: weapon.color,
                        life: 95,
                        trail: Boolean(weapon.trail),
                        piercing: Boolean(weapon.piercing),
                        isRailgun: weapon.id === 3,
                        isShotgun: weapon.id === 1,
                        hitList: new Set()
                    });
                }

                const muzzleX = player.x + Math.cos(player.angle) * 38;
                const muzzleY = player.y + Math.sin(player.angle) * 38;
                createParticles(muzzleX, muzzleY, 11, weapon.color, 4, 10, 2, 14, 5, 13);
                if (weapon.id === 0) sfx.revolver(weapon.currentVariant === 1);
                if (weapon.id === 1) sfx.shotgun();
                if (weapon.id === 2) {
                    sfx.nailgun();
                    createParticles(player.x, player.y, 14, '#00ffff', 3, 9, 2, 8, 6, 15);
                }
                if (weapon.id === 3) {
                    sfx.railgun();
                    createParticles(muzzleX, muzzleY, 40, '#0088ff', 5, 20, 5, 30, 10, 35);
                    screenShake = 20;
                }
            }
        }

        // Монеты Марксмана (физика, окно SPLITSHOT; при ударе о стену/пол — deadcoin как в ULTRAKILL)
        for (let i = coins.length - 1; i >= 0; i--) {
            const c = coins[i];
            if (c.dead) {
                c.x += c.vx * dt;
                c.y += c.vy * dt;
                c.vx *= Math.pow(0.84, dt);
                c.life -= dt;
                if (c.life <= 0) coins.splice(i, 1);
                continue;
            }
            c.x += c.vx * dt;
            c.y += c.vy * dt;
            let hitSurface = false;
            if (c.x < 24) { c.x = 24; hitSurface = true; }
            if (c.x > WIDTH - 24) { c.x = WIDTH - 24; hitSurface = true; }
            if (c.y < 24) { c.y = 24; hitSurface = true; }
            if (c.y > HEIGHT - 24) { c.y = HEIGHT - 24; hitSurface = true; }
            if (hitSurface) {
                killCoinOnSurface(c);
                continue;
            }
            c.vx *= Math.pow(0.982, dt);
            c.vy *= Math.pow(0.982, dt);
            c.vy += 0.16 * dt;
            c.age = (c.age || 0) + dt;
            c.life -= dt;
            if (c.life <= 0) {
                coins.splice(i, 1);
                continue;
            }
            const inSplit = c.juggleSplitEnd > 0
                ? c.age <= c.juggleSplitEnd
                : (c.age >= COIN_SPLIT_START && c.age <= COIN_SPLIT_END);
            if (inSplit && !c.splitFlashPlayed) {
                c.splitFlashPlayed = true;
                sfx.coinGlint();
                createParticles(c.x, c.y, 6, '#ffffff', 2, 5, 1, 5, 6, 14);
            }
            c.splitReady = inSplit;
            if (Math.random() < (c.splitReady ? 0.55 : 0.25) * dt) {
                createParticles(c.x, c.y, 1, c.splitReady ? '#ffffff' : '#ffffaa', 2, 4, 0, 0.5, 5, 10);
            }
        }

        // Движение пуль и рикошет / SPLITSHOT / цепь от монет
        for (let i = bullets.length - 1; i >= 0; i--) {
            const b = bullets[i];
            const prevX = b.x;
            const prevY = b.y;
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            b.life -= dt;

            let hitCoin = false;
            if (!b.skipCoinsOnce) {
                for (let j = coins.length - 1; j >= 0; j--) {
                    const c = coins[j];
                    if (c.dead) continue;
                    if (pointToSegmentDist(c.x, c.y, prevX, prevY, b.x, b.y) < c.size + b.size + 18) {
                        hitCoin = true;
                        const wasSplitReady = Boolean(c.splitReady);
                        const wasRailgun = Boolean(b.isRailgun);
                        const prevChain = b.isCoinRicochet ? (b.chainCount || 1) : 0;
                        const chainCount = prevChain + 1;
                        b.damage = prevChain > 0
                            ? Math.round(b.damage * 1.5)
                            : (wasRailgun ? Math.round(b.damage * 2.2) : b.damage * 2);
                        b.isCoinRicochet = true;
                        b.chainCount = chainCount;
                        // Сброс hitList при рикошете рейлгана позволяет пробить того же врага повторно (Railcoin!)
                        if (wasRailgun && b.hitList) b.hitList = new Set();
                        b.color = wasRailgun ? '#88ffff' : '#ffffff';
                        b.size += 3;
                        const hitX = c.x;
                        const hitY = c.y;
                        coins.splice(j, 1);

                        const baseSpeed = Math.hypot(b.vx, b.vy);
                        const nextCoin = findNearestOtherCoin(hitX, hitY, 900);
                        if (nextCoin) {
                            const cAng = Math.atan2(nextCoin.y - hitY, nextCoin.x - hitX);
                            const chainSpeed = Math.max(baseSpeed * 1.35, 36);
                            b.x = hitX;
                            b.y = hitY;
                            b.vx = Math.cos(cAng) * chainSpeed;
                            b.vy = Math.sin(cAng) * chainSpeed;
                            b.life = 100;
                            b.skipCoinsOnce = true;
                            if (wasRailgun) b.isUltraricoshot = true;
                            createParticles(hitX, hitY, 26, wasRailgun ? '#88ffff' : '#ffff88', 4, 12, 5, 16, 10, 28);
                            screenShake = Math.max(screenShake, wasRailgun ? 16 : 11);
                            sfx.coinRicochet(true);
                            addStylePoints(wasRailgun ? 250 : 120, wasRailgun ? 'ULTRARICOSHOT' : 'COIN CHAIN');
                            spawnFloatingText(
                                hitX, hitY - 22,
                                wasRailgun ? 'ULTRARICOSHOT!' : (chainCount > 1 ? `CHAIN ×${chainCount}!` : 'CHAIN!'),
                                wasRailgun ? '#88ffff' : '#ffff66',
                                wasRailgun ? 22 : 20, 48
                            );
                        } else if (wasRailgun) {
                            const targetE = findNearestCoinTarget(hitX, hitY, null, 1100);
                            b.x = hitX;
                            b.y = hitY;
                            b.trail = true;
                            b.piercing = true;
                            b.isUltraricoshot = true;
                            if (targetE) {
                                const angle = Math.atan2(targetE.y - hitY, targetE.x - hitX);
                                const speed = Math.max(baseSpeed * 1.15, 65);
                                b.vx = Math.cos(angle) * speed;
                                b.vy = Math.sin(angle) * speed;
                                b.life = 110;
                            }
                            createParticles(hitX, hitY, 38, '#88ffff', 5, 16, 5, 18, 12, 32);
                            createParticles(hitX, hitY, 18, '#ffffaa', 4, 11, 4, 14, 10, 24);
                            screenShake = Math.max(screenShake, 18);
                            freezeFrames = 4;
                            flashActive = Math.max(flashActive, 6);
                            sfx.coinRicochet(true);
                            addStylePoints(250, 'ULTRARICOSHOT');
                            spawnFloatingText(hitX, hitY - 24, 'ULTRARICOSHOT!', '#88ffff', 22, 56);
                        } else if (wasSplitReady) {
                            const speed = Math.max(baseSpeed * 1.6, 36);
                            const target1 = findNearestCoinTarget(hitX, hitY, null, 950);
                            const exclude = new Set();
                            if (target1) exclude.add(target1);
                            const target2 = findNearestCoinTarget(hitX, hitY, exclude, 950) || target1;

                            b.x = hitX;
                            b.y = hitY;
                            b.color = '#ffffdd';
                            b.isSplitshot = true;
                            b.life = 105;
                            b.trail = true;
                            if (target1) {
                                const ang1 = Math.atan2(target1.y - hitY, target1.x - hitX);
                                b.vx = Math.cos(ang1) * speed;
                                b.vy = Math.sin(ang1) * speed;
                            } else {
                                const baseAng = Math.atan2(b.vy, b.vx);
                                b.vx = Math.cos(baseAng - 0.14) * speed;
                                b.vy = Math.sin(baseAng - 0.14) * speed;
                            }

                            let vx2, vy2;
                            if (target2) {
                                const offset = target2 === target1 ? 0.08 : 0;
                                const ang2 = Math.atan2(target2.y - hitY, target2.x - hitX) + offset;
                                vx2 = Math.cos(ang2) * speed;
                                vy2 = Math.sin(ang2) * speed;
                            } else {
                                const baseAng = Math.atan2(b.vy, b.vx);
                                vx2 = Math.cos(baseAng + 0.28) * speed;
                                vy2 = Math.sin(baseAng + 0.28) * speed;
                            }
                            bullets.push({
                                x: hitX, y: hitY,
                                vx: vx2, vy: vy2,
                                damage: b.damage,
                                size: b.size,
                                color: '#ffffdd',
                                life: 105,
                                trail: true,
                                piercing: Boolean(b.piercing),
                                hitList: new Set(),
                                isRailgun: Boolean(b.isRailgun),
                                isShotgun: Boolean(b.isShotgun),
                                isUltraricoshot: Boolean(b.isUltraricoshot),
                                isCoinRicochet: true,
                                isSplitshot: true,
                                chainCount,
                                skipCoinsOnce: true
                            });

                            createParticles(hitX, hitY, 34, '#ffffdd', 5, 14, 5, 18, 12, 30);
                            createParticles(hitX, hitY, 16, '#ffdd33', 4, 10, 4, 14, 10, 24);
                            screenShake = Math.max(screenShake, 14);
                            sfx.coinRicochet(true);
                            addStylePoints(150, 'SPLITSHOT');
                            spawnFloatingText(hitX, hitY - 24, 'SPLITSHOT!', '#ffffff', 22, 54);
                        } else {
                            const targetE = findNearestCoinTarget(hitX, hitY, null, 900);
                            b.x = hitX;
                            b.y = hitY;
                            b.trail = true;
                            if (targetE) {
                                const angle = Math.atan2(targetE.y - hitY, targetE.x - hitX);
                                const speed = Math.max(baseSpeed * 1.5, 32);
                                b.vx = Math.cos(angle) * speed;
                                b.vy = Math.sin(angle) * speed;
                                b.life = 100;
                            }
                            createParticles(hitX, hitY, 25, '#ffffbb', 4, 12, 5, 15, 10, 30);
                            screenShake = Math.max(screenShake, 10);
                            sfx.coinRicochet(false);
                            addStylePoints(chainCount > 1 ? 120 : 100, chainCount > 1 ? 'COIN CHAIN' : 'RICOSHOT');
                            spawnFloatingText(hitX, hitY - 20, chainCount > 1 ? `CHAIN ×${chainCount}!` : '×2!', '#ffffaa', 20, 46);
                        }
                        break;
                    }
                }
            } else {
                b.skipCoinsOnce = false;
            }

            if (!hitCoin && (b.life <= 0 || b.x < -50 || b.x > WIDTH + 50 || b.y < -50 || b.y > HEIGHT + 50)) {
                bullets.splice(i, 1);
                continue;
            }
            if (b.trail && Math.random() < 0.75 * dt) {
                createParticles(b.x - b.vx * 0.65, b.y - b.vy * 0.65, 1, b.color, 3, 8, 0, 0, 7, 16);
            }
        }

        // Подбор оружия с пьедестала
        if (!pickedUp) {
            if (Math.hypot(player.x - pedestalX, player.y - pedestalY) < 88) {
                pickedUp = true;
                sfx.pickup();
                createExplosion(pedestalX, pedestalY, true);
                createParticles(pedestalX, pedestalY, 95, '#ffff00', 13, 30, 7, 20, 35, 80);
                dom.weaponInfo.classList.remove('hidden');
                dom.styleMeter.classList.remove('hidden');
                for (let i = 0; i < 5; i++) addSpawnIndicator();
            }
        }

        if (pickedUp) {
            // Плавный переход темы арены (Prelude -> Limbo)
            if (Math.abs(themeTarget - themeBlend) > 0.002) {
                themeBlend += (themeTarget - themeBlend) * Math.min(1, 0.012 * dt);
            } else {
                themeBlend = themeTarget;
            }

            // Спавн врагов с учётом глав (Prelude 1-10 -> Limbo 11+)
            // На волне 5 — Malicious Face, на волне 10 — временный ENRAGED Malicious Face до добавления Cerberus
            const bossWaveNow = isBossWave(wave);
            spawnTimer += dt;
            if (bossWaveNow) {
                const minionsAlive = enemies.filter((e) => e.type !== 'boss').length;
                if (spawnTimer > 150) {
                    spawnTimer = 0;
                    if (minionsAlive < 3 && spawnIndicators.length < 2) {
                        addSpawnIndicator();
                    }
                }
            } else {
                const spawnRate = wave < 10
                    ? Math.max(40, 92 - (wave - 1) * 6.5)
                    : Math.max(32, 72 - (wave - 10) * 3);
                if (spawnTimer > spawnRate) {
                    spawnTimer = 0;
                    if (enemies.length < 110) {
                        const amount = wave >= 12
                            ? 1 + Math.floor((wave - 6) / 6)
                            : (wave >= 7 ? 2 : 1);
                        for (let i = 0; i < Math.min(3, amount); i++) addSpawnIndicator();
                    }
                }
            }

            for (let i = spawnIndicators.length - 1; i >= 0; i--) {
                const ind = spawnIndicators[i];
                ind.life -= dt;
                if (ind.life <= 0) {
                    const scale = 1 + Math.min(0.45, (wave - 1) * 0.045);
                    let enemyType = 'filth';
                    const randVal = Math.random();

                    if (bossWaveNow) {
                        // На босс-волнах спавнятся лёгкие помощники для крови (в Prelude дронов ещё нет)
                        if (wave >= 15 && randVal < 0.40) enemyType = 'drone';
                        else if (wave === 10 && randVal < 0.25) enemyType = 'stray';
                        else enemyType = 'filth';
                    } else if (wave === 1) {
                        enemyType = 'filth';
                    } else if (wave === 2) {
                        enemyType = randVal < 0.35 ? 'stray' : 'filth';
                    } else if (wave === 3) {
                        if (randVal < 0.38) enemyType = 'stray';
                        else if (randVal < 0.58) enemyType = 'schism';
                        else enemyType = 'filth';
                    } else if (wave === 4) {
                        if (randVal < 0.38) enemyType = 'stray';
                        else if (randVal < 0.64) enemyType = 'schism';
                        else enemyType = 'filth';
                    } else if (wave >= 6 && wave <= 9) {
                        // Вторая половина Prelude: Schism становится чаще, дроны появятся только в Limbo (11+)
                        const strayChance = Math.max(0.34, 0.38 - (wave - 6) * 0.015);
                        const schismChance = Math.min(0.44, 0.30 + (wave - 6) * 0.045);
                        if (randVal < strayChance) enemyType = 'stray';
                        else if (randVal < strayChance + schismChance) enemyType = 'schism';
                        else enemyType = 'filth';
                    } else if (wave === 11) {
                        // Первая волна Limbo: знакомим с дронами, Schism временно отдыхает
                        if (randVal < 0.50) enemyType = 'drone';
                        else if (randVal < 0.70) enemyType = 'stray';
                        else enemyType = 'filth';
                    } else {
                        // Limbo 12+: все враги с упором на дронов
                        if (randVal < 0.36) enemyType = 'drone';
                        else if (randVal < 0.60) enemyType = 'stray';
                        else if (randVal < 0.84) enemyType = 'schism';
                        else enemyType = 'filth';
                    }

                    let buffChance = 0;
                    if (bossWaveNow) {
                        buffChance = wave >= 15 ? 0.15 : (wave === 10 ? 0.10 : 0);
                    } else if (wave < 10) {
                        buffChance = Math.min(0.45, 0.04 + (wave - 1) * 0.04);
                    } else {
                        buffChance = Math.min(0.70, 0.14 + (wave - 10) * 0.035);
                    }
                    const isBuffed = Math.random() < buffChance;
                    let eRadius, eSpeed, eHealth, eDamage;

                    if (enemyType === 'filth') {
                        eRadius = 24 * scale;
                        eSpeed = 3.05 + wave * 0.18;
                        eHealth = 26 + Math.floor(wave * 4.5);
                        eDamage = 12 + Math.floor(wave * 0.85);
                    } else if (enemyType === 'stray') {
                        eRadius = 22 * scale;
                        eSpeed = 2.15 + wave * 0.14;
                        eHealth = 42 + Math.floor(wave * 5.8);
                        eDamage = 12 + Math.floor(wave * 0.85);
                    } else if (enemyType === 'drone') {
                        eRadius = 20 * scale;
                        eSpeed = 3.35 + Math.min(2.8, Math.max(0, wave - 10) * 0.14);
                        eHealth = 56 + Math.floor(Math.max(0, wave - 10) * 5.5);
                        eDamage = 17 + Math.floor(Math.max(0, wave - 10) * 1.0);
                    } else {
                        eRadius = 27 * scale;
                        eSpeed = 2.15 + wave * 0.13;
                        eHealth = 62 + Math.floor(wave * 6.5);
                        eDamage = 14 + Math.floor(wave * 0.9);
                    }

                    if (isBuffed) {
                        eHealth = Math.floor(eHealth * 2.3);
                        eSpeed *= 1.16;
                        eDamage = Math.floor(eDamage * 1.42);
                        eRadius *= 1.09;
                    }

                    enemies.push({
                        x: ind.x, y: ind.y,
                        radius: eRadius,
                        speed: eSpeed,
                        health: eHealth,
                        maxHealth: eHealth,
                        damage: eDamage,
                        angle: 0,
                        type: enemyType,
                        buffed: isBuffed,
                        lastShot: now - 1200,
                        hookStun: 0,
                        orbitDir: Math.random() < 0.5 ? -1 : 1,
                        kamikaze: false,
                        kamikazeReadyAt: 0,
                        exploded: false
                    });
                    spawnIndicators.splice(i, 1);
                    createParticles(ind.x, ind.y, 28, enemyType === 'drone' ? '#33ffcc' : '#ff4400', 6, 18, 2, 9, 15, 35);
                    if (isBuffed && ind.x > 40 && ind.x < WIDTH - 40 && ind.y > 40 && ind.y < HEIGHT - 40) {
                        let activeEnraged = 0;
                        for (let k = 0; k < floatingTexts.length; k++) {
                            if (floatingTexts[k].text === 'ENRAGED') activeEnraged++;
                        }
                        if (activeEnraged < 2) {
                            spawnFloatingText(ind.x, ind.y - eRadius - 10, 'ENRAGED', '#ff8800', 12, 44);
                        }
                    }
                }
            }

            // Поведение врагов
            for (let i = enemies.length - 1; i >= 0; i--) {
                const e = enemies[i];
                const edx = player.x - e.x;
                const edy = player.y - e.y;
                const dist = Math.hypot(edx, edy) || 1;
                e.angle = Math.atan2(edy, edx);

                if (e.type === 'boss' && e.bossKind === 'cerberus') {
                    stepCerberusTestAI(e, dist, edx, edy, dt, now);
                } else if (e.type === 'boss') {
                    // Движение каменного босса по дуге на средней дистанции
                    const idealMin = 240;
                    const idealMax = 380;
                    const nx = edx / dist;
                    const ny = edy / dist;
                    const tx = -ny * e.orbitDir;
                    const ty = nx * e.orbitDir;
                    const moveMul = e.beamChargeEnd > 0 ? 0.25 : 1;

                    if (dist < idealMin) {
                        e.x -= nx * e.speed * 0.9 * moveMul * dt;
                        e.y -= ny * e.speed * 0.9 * moveMul * dt;
                    } else if (dist > idealMax) {
                        e.x += nx * e.speed * 1.1 * moveMul * dt;
                        e.y += ny * e.speed * 1.1 * moveMul * dt;
                    }
                    e.x += tx * e.speed * 0.72 * moveMul * dt;
                    e.y += ty * e.speed * 0.72 * moveMul * dt;
                    e.x = Math.max(e.radius + 16, Math.min(WIDTH - e.radius - 16, e.x));
                    e.y = Math.max(e.radius + 130, Math.min(HEIGHT - e.radius - 16, e.y));

                    // В ULTRAKILL Malicious Face (Maurice) впадает в ENRAGED на низком HP (~45%)
                    if (!e.buffed && e.health > 0 && e.health <= e.maxHealth * 0.45) {
                        e.buffed = true;
                        e.speed *= 1.22;
                        screenShake = Math.max(screenShake, 22);
                        flashActive = Math.max(flashActive, 9);
                        sfx.bossRoar();
                        createParticles(e.x, e.y, 48, '#ff2200', 5, 14, 3, 12, 14, 34);
                        spawnFloatingText(e.x, e.y - e.radius - 22, 'MALICIOUS ENRAGED!', '#ff4422', 20, 74);
                    }

                    // Зарядка и выстрел луча MALICIOUS BEAM
                    const beamCooldown = e.buffed ? 3100 : 4200;
                    const beamChargeDur = e.buffed ? 620 : 800;
                    const volleyCooldown = e.buffed ? 980 : 1380;
                    if (e.beamChargeEnd > 0) {
                        const remain = e.beamChargeEnd - now;
                        if (remain > 220) {
                            e.beamAngle = e.angle;
                        } else if (!e.beamLocked) {
                            e.beamLocked = true;
                            spawnFloatingText(e.x, e.y - e.radius - 16, '!', '#ffff00', 22, 18);
                        }
                        if (now >= e.beamChargeEnd) {
                            e.beamChargeEnd = 0;
                            e.beamLocked = false;
                            e.lastBeam = now;
                            const len = Math.max(WIDTH, HEIGHT) * 1.45;
                            const x2 = e.x + Math.cos(e.beamAngle) * len;
                            const y2 = e.y + Math.sin(e.beamAngle) * len;
                            beams.push({ x1: e.x, y1: e.y, x2, y2, life: 240, maxLife: 240 });
                            sfx.bossBeam();
                            screenShake = e.buffed ? 22 : 18;
                            flashActive = Math.max(flashActive, e.buffed ? 9 : 7);
                            createParticles(e.x + Math.cos(e.beamAngle) * e.radius, e.y + Math.sin(e.beamAngle) * e.radius, 28, e.buffed ? '#ff6622' : '#ffdd55', 5, 13, 3, 14, 10, 26);

                            if (player.invincible <= 0 && pointToSegmentDist(player.x, player.y, e.x, e.y, x2, y2) < player.radius + 14) {
                                damagePlayer(Math.floor((38 + e.bossTier * 6) * (e.buffed ? 1.18 : 1)), 36);
                                sfx.playerHit();
                                createParticles(player.x, player.y, 24, '#ff4422', 4, 12, 3, 11, 10, 26);
                            }
                        }
                    } else if (now - e.lastBeam > beamCooldown) {
                        e.beamChargeEnd = now + beamChargeDur;
                        e.beamAngle = e.angle;
                        e.beamLocked = false;
                        sfx.bossCharge();
                    } else if (now - e.lastShot > volleyCooldown) {
                        e.lastShot = now;
                        const bSpeed = e.buffed ? 12.2 : 10.6;
                        const offsets = e.buffed
                            ? [-0.48, -0.32, -0.16, 0, 0.16, 0.32, 0.48]
                            : [-0.36, -0.18, 0, 0.18, 0.36];
                        for (let k = 0; k < offsets.length; k++) {
                            const ang = e.angle + offsets[k];
                            enemyBullets.push({
                                x: e.x + Math.cos(ang) * (e.radius * 0.9),
                                y: e.y + Math.sin(ang) * (e.radius * 0.9),
                                vx: Math.cos(ang) * bSpeed,
                                vy: Math.sin(ang) * bSpeed,
                                damage: Math.floor((18 + e.bossTier * 3.5) * (e.buffed ? 1.15 : 1)),
                                size: e.buffed ? 14 : 13,
                                color: e.buffed ? '#ff2200' : '#ff5522',
                                life: 145
                            });
                        }
                        createParticles(
                            e.x + Math.cos(e.angle) * e.radius * 0.9,
                            e.y + Math.sin(e.angle) * e.radius * 0.9,
                            16, e.buffed ? '#ff2200' : '#ff6622', 4, 10, 2, 8, 8, 18
                        );
                    }
                } else if (e.type === 'drone') {
                    // Проверка перехода дрона в режим камикадзе на малом HP
                    if (!e.kamikaze && e.health > 0 && e.health <= e.maxHealth * 0.42) {
                        e.kamikaze = true;
                        e.kamikazeReadyAt = now + 240;
                        sfx.droneWarn();
                        spawnFloatingText(e.x, e.y - e.radius - 10, '!', '#ff3333', 18, 28);
                        createParticles(e.x, e.y, 12, '#ff4400', 3, 7, 2, 7, 8, 18);
                    }

                    if (e.kamikaze) {
                        if (now >= e.kamikazeReadyAt) {
                            const dashSpeed = e.speed * 1.95 * dt;
                            e.x += (edx / dist) * dashSpeed;
                            e.y += (edy / dist) * dashSpeed;
                            if (Math.random() < 0.55 * dt) {
                                createParticles(e.x, e.y, 1, '#ff6600', 3, 6, 0.5, 2, 6, 12);
                            }
                        }
                        if (dist < player.radius + e.radius + 14) {
                            queueDroneExplosion(e, false);
                            enemies.splice(i, 1);
                            if (!isBossWave(wave)) killsThisWave++;
                            continue;
                        }
                    } else {
                        // Полёт по кругу вокруг V1
                        const nx = edx / dist;
                        const ny = edy / dist;
                        const tx = -ny * e.orbitDir;
                        const ty = nx * e.orbitDir;
                        const idealMin = 185;
                        const idealMax = 290;
                        let moveX = tx * e.speed;
                        let moveY = ty * e.speed;
                        if (dist < idealMin) {
                            moveX -= nx * e.speed * 0.9;
                            moveY -= ny * e.speed * 0.9;
                        } else if (dist > idealMax) {
                            moveX += nx * e.speed * 0.9;
                            moveY += ny * e.speed * 0.9;
                        }
                        e.x += moveX * dt;
                        e.y += moveY * dt;
                        e.x = Math.max(e.radius + 6, Math.min(WIDTH - e.radius - 6, e.x));
                        e.y = Math.max(e.radius + 6, Math.min(HEIGHT - e.radius - 6, e.y));

                        if (now - e.lastShot > 1200 && (!e.hookStun || e.hookStun < now)) {
                            e.lastShot = now;
                            const bSpeed = 11.4;
                            enemyBullets.push({
                                x: e.x + Math.cos(e.angle) * (e.radius * 0.9),
                                y: e.y + Math.sin(e.angle) * (e.radius * 0.9),
                                vx: Math.cos(e.angle) * bSpeed,
                                vy: Math.sin(e.angle) * bSpeed,
                                damage: Math.floor(13 + wave * 1.25),
                                size: 9,
                                color: '#ff66ee',
                                life: 120
                            });
                            createParticles(
                                e.x + Math.cos(e.angle) * e.radius * 0.9,
                                e.y + Math.sin(e.angle) * e.radius * 0.9,
                                6, '#33ffcc', 2, 6, 2, 5, 6, 14
                            );
                        }
                    }
                } else if (e.type === 'stray' || e.type === 'schism') {
                    const idealMin = e.type === 'schism' ? 220 : 265;
                    const idealMax = e.type === 'schism' ? 420 : 460;
                    if (dist < idealMin) {
                        const push = e.speed * 1.35 * dt;
                        e.x -= (edx / dist) * push;
                        e.y -= (edy / dist) * push;
                    } else if (dist > idealMax) {
                        const approach = e.speed * 0.65 * dt;
                        e.x += (edx / dist) * approach;
                        e.y += (edy / dist) * approach;
                    }

                    const shootInterval = e.type === 'schism' ? 1120 : 1020;
                    if (now - e.lastShot > shootInterval && (!e.hookStun || e.hookStun < now)) {
                        e.lastShot = now;
                        if (e.type === 'stray') {
                            const bSpeed = 10.6;
                            const ebAngle = e.angle + (Math.random() - 0.5) * 0.16;
                            enemyBullets.push({
                                x: e.x + Math.cos(ebAngle) * (e.radius * 0.9),
                                y: e.y + Math.sin(ebAngle) * (e.radius * 0.9),
                                vx: Math.cos(ebAngle) * bSpeed,
                                vy: Math.sin(ebAngle) * bSpeed,
                                damage: Math.floor(16 + wave * 1.6),
                                size: 10,
                                color: '#11ffee',
                                life: 115
                            });
                            createParticles(
                                e.x + Math.cos(e.angle) * e.radius * 0.9,
                                e.y + Math.sin(e.angle) * e.radius * 0.9,
                                7, '#11ffee', 3, 8, 2, 6, 7, 16
                            );
                        } else {
                            const bSpeed = 9.6;
                            const angles = [e.angle - 0.28, e.angle, e.angle + 0.28];
                            angles.forEach((ang) => {
                                enemyBullets.push({
                                    x: e.x + Math.cos(ang) * (e.radius * 0.9),
                                    y: e.y + Math.sin(ang) * (e.radius * 0.9),
                                    vx: Math.cos(ang) * bSpeed,
                                    vy: Math.sin(ang) * bSpeed,
                                    damage: Math.floor(14 + wave * 1.4),
                                    size: 11,
                                    color: '#ff22ff',
                                    life: 130
                                });
                            });
                            createParticles(
                                e.x + Math.cos(e.angle) * e.radius * 0.9,
                                e.y + Math.sin(e.angle) * e.radius * 0.9,
                                12, '#ff22ff', 3, 9, 2, 7, 8, 18
                            );
                        }
                    }
                } else {
                    e.x += (edx / dist) * e.speed * dt;
                    e.y += (edy / dist) * e.speed * dt;
                }

                if (dist < player.radius + e.radius && player.invincible <= 0) {
                    if (!e.hookStun || e.hookStun < now) {
                        damagePlayer(e.damage, 34);
                        sfx.playerHit();
                        createExplosion(e.x, e.y);
                        player.x = Math.max(player.radius, Math.min(WIDTH - player.radius, player.x + (edx / dist) * 20));
                        player.y = Math.max(player.radius, Math.min(HEIGHT - player.radius, player.y + (edy / dist) * 20));
                    }
                }
            }

            // Попадания пуль по врагам
            for (let i = bullets.length - 1; i >= 0; i--) {
                const b = bullets[i];
                let removeBullet = false;

                for (let j = enemies.length - 1; j >= 0; j--) {
                    const e = enemies[j];
                    if (Math.hypot(b.x - e.x, b.y - e.y) < e.radius + b.size + 4) {
                        if (b.piercing && b.hitList.has(e)) continue;
                        if (b.piercing) b.hitList.add(e);

                        e.health -= b.damage;
                        spawnBlood(b.x, b.y, 4, 1.2);
                        createParticles(b.x, b.y, 18, b.color, 4, 12, 2, 10, 10, 28);
                        if (e.health > 0) sfx.enemyHit();

                        if (b.isProBoosted) {
                            pendingExplosions.push({
                                x: b.x, y: b.y,
                                radius: 115,
                                enemyDamage: 90,
                                playerDamage: 0,
                                fromPunch: true
                            });
                        }

                        // Отскок пробитой кулаком монеты вверх от врага (высота падает при повторах, как в ULTRAKILL)
                        if (b.isCoinParried && !b.bouncedBack) {
                            b.bouncedBack = true;
                            const nextBounces = (b.punchBounces || 0) + 1;
                            if (nextBounces <= 3) {
                                const bounceVy = -Math.max(4.4, 7.6 - nextBounces * 1.1);
                                const bdx = player.x - e.x;
                                const bounceVx = Math.max(-2.6, Math.min(2.6, bdx * 0.008));
                                coins.push({
                                    x: e.x,
                                    y: Math.max(30, e.y - e.radius * 0.5),
                                    vx: bounceVx,
                                    vy: bounceVy,
                                    life: 115,
                                    maxLife: 115,
                                    age: 0,
                                    juggleSplitEnd: 40,
                                    splitReady: true,
                                    splitFlashPlayed: true,
                                    whiplashCount: 0,
                                    punchBounces: nextBounces,
                                    dead: false,
                                    size: 8
                                });
                                createParticles(e.x, e.y, 10, '#ffff88', 3, 7, 2, 8, 8, 16);
                            }
                        }

                        if (e.health <= 0) {
                            enemies.splice(j, 1);
                            recordEnemyKill(e, 'bullet', b);
                        }

                        if (!b.piercing) {
                            removeBullet = true;
                            break;
                        }
                    }
                }

                if (removeBullet) bullets.splice(i, 1);
            }

            // Безопасная обработка взрывов дронов и цепных реакций
            if (pendingExplosions.length > 0) {
                processPendingExplosions(now);
            }

            // Обновление визуальных лучей босса и колец взрыва
            for (let i = beams.length - 1; i >= 0; i--) {
                beams[i].life -= dt * 16.667;
                if (beams[i].life <= 0) beams.splice(i, 1);
            }
            for (let i = explosionRings.length - 1; i >= 0; i--) {
                explosionRings[i].life -= dt;
                if (explosionRings[i].life <= 0) explosionRings.splice(i, 1);
            }

            // Вражеские пули
            for (let i = enemyBullets.length - 1; i >= 0; i--) {
                const b = enemyBullets[i];
                b.x += b.vx * dt;
                b.y += b.vy * dt;
                b.life -= dt;
                if (b.life <= 0 || b.x < -100 || b.x > WIDTH + 100 || b.y < -100 || b.y > HEIGHT + 100) {
                    enemyBullets.splice(i, 1);
                    continue;
                }
                if (Math.hypot(b.x - player.x, b.y - player.y) < player.radius + b.size + 5 && player.invincible <= 0) {
                    if (b.isCerberusOrb && b.splashRadius) {
                        explosionRings.push({ x: b.x, y: b.y, radius: b.splashRadius, life: 20, maxLife: 20, fromPunch: false });
                        sfx.droneBoom();
                    }
                    damagePlayer(b.damage, 26);
                    sfx.playerHit();
                    createParticles(b.x, b.y, 16, b.isCerberusOrb ? '#ffaa22' : '#ff2266', 4, 11, 2, 9, 10, 25);
                    enemyBullets.splice(i, 1);
                }
            }

            // Следующая волна
            if (killsThisWave >= requiredKills) {
                const prevWave = wave;
                wave++;
                killsThisWave = 0;
                requiredKills = getRequiredKills(wave);
                spawnTimer = 0;
                commitRecords(score, wave);

                if (prevWave === 10 && chapter === 'prelude') {
                    chapter = 'limbo';
                    themeTarget = 1;
                    sfx.themeShift();
                    showChapterBanner('ГЛАВА II: LIMBO', 'ТЕМА СМЕНЯЕТСЯ • ПОЯВЛЯЮТСЯ ДРОНЫ');
                    spawnIndicators = [];
                    for (let i = 0; i < 4; i++) addSpawnIndicator();
                } else if (isBossWave(wave)) {
                    spawnIndicators = [];
                    // TEST: Cerberus подключится на 10-й волне только при ENABLE_CERBERUS_TEST = true
                    if (wave === 10 && ENABLE_CERBERUS_TEST) {
                        spawnCerberusTest(now);
                        spawnFloatingText(player.x, player.y - player.radius - 26, `ВОЛНА ${String(wave).padStart(2, '0')} • CERBERUS DUO`, '#ffdd88', 20, 72);
                    } else {
                        // ВРЕМЕННЫЙ ПЛЕЙСХОЛДЕР: на 10-й волне спавнится ENRAGED Malicious Face, пока не включим Cerberus
                        const isTempEnragedBoss = (wave === 10);
                        spawnMaliciousFace(now, isTempEnragedBoss);
                        spawnFloatingText(
                            player.x,
                            player.y - player.radius - 26,
                            isTempEnragedBoss
                                ? `ВОЛНА ${String(wave).padStart(2, '0')} • ENRAGED БОСС`
                                : `ВОЛНА ${String(wave).padStart(2, '0')} • БОСС`,
                            isTempEnragedBoss ? '#ff5522' : '#ffbb66',
                            20,
                            72
                        );
                    }
                } else {
                    sfx.waveUp();
                    spawnFloatingText(player.x, player.y - player.radius - 26, `ВОЛНА ${String(wave).padStart(2, '0')}`, chapter === 'limbo' ? '#55ffbb' : '#ffff00', 22, 68);
                    for (let i = 0; i < 3; i++) addSpawnIndicator();
                }
            }
        }

        // Частицы
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vy += (p.gravity || 0) * dt;
            p.life -= dt;
            p.alpha = Math.max(0, p.life / p.maxLife);
            if (p.life <= 0) particles.splice(i, 1);
        }

        // Кровь (лечение)
        for (let i = bloodDrops.length - 1; i >= 0; i--) {
            const b = bloodDrops[i];
            b.life -= dt;
            if (b.life <= 0) {
                bloodDrops.splice(i, 1);
                continue;
            }
            if (!b.onFloor) {
                b.x += b.vx * dt;
                b.y += b.vy * dt;
                b.vy += 0.28 * dt;
                if (b.y >= b.floorY) {
                    b.y = b.floorY;
                    b.vx = 0;
                    b.vy = 0;
                    b.onFloor = true;
                }
            }
            const distToPlayer = Math.hypot(b.x - player.x, b.y - player.y);
            if (distToPlayer < 110) {
                const angle = Math.atan2(player.y - b.y, player.x - b.x);
                b.x += Math.cos(angle) * 10.5 * dt;
                b.y += Math.sin(angle) * 10.5 * dt;
                b.onFloor = false;
                if (distToPlayer < player.radius + 8) {
                    const healCap = getMaxHealableHealth();
                    if (player.health < healCap) {
                        player.health = Math.min(healCap, player.health + 2.5);
                    }
                    bloodDrops.splice(i, 1);
                    if (Math.random() < 0.15) {
                        createParticles(player.x, player.y, 1, '#ff3333', 1, 3, 0, 0, 2, 5);
                    }
                }
            }
        }

        // Паверапы (как в оригинале)
        for (let i = powerups.length - 1; i >= 0; i--) {
            const p = powerups[i];
            if (Math.hypot(p.x - player.x, p.y - player.y) < 58) {
                const healCap = getMaxHealableHealth();
                const healed = Math.max(0, Math.round(Math.min(healCap, player.health + 75) - player.health));
                if (healCap > player.health) {
                    player.health = Math.min(healCap, player.health + 75);
                }
                powerups.splice(i, 1);
                sfx.pickup();
                spawnFloatingText(p.x, p.y - 20, healed > 0 ? `+${healed} HP` : 'MAX (HARD DMG)', '#00ff88', 16, 48);
                createParticles(p.x, p.y, 34, '#00ff88', 6, 15, 1, 8, 14, 38);
            }
        }

        // Всплывающий текст событий
        for (let i = floatingTexts.length - 1; i >= 0; i--) {
            const ft = floatingTexts[i];
            ft.y += ft.vy * dt;
            ft.vy *= Math.pow(0.95, dt);
            ft.life -= dt;
            if (ft.life <= 0) floatingTexts.splice(i, 1);
        }

        if (player.invincible > 0) player.invincible = Math.max(0, player.invincible - dt);

        // Спад Hard Damage (зависит от ранга стиля, на ULTRAKILL снимается мгновенно)
        if (player.hardDamage > 0) {
            const decayMult = getHardDamageDecayMult(getCurrentStyleRank().name);
            if (decayMult === Infinity) {
                player.hardDamage = 0;
                player.hardDamageDelay = 0;
            } else if (player.hardDamageDelay > 0) {
                player.hardDamageDelay = Math.max(0, player.hardDamageDelay - dt * decayMult);
            } else {
                player.hardDamage = Math.max(0, player.hardDamage - 0.18 * decayMult * dt);
            }
        }

        // Спад стиля
        if (pickedUp && stylePoints > 0) {
            stylePoints = Math.max(0, stylePoints - 1.15 * dt);
        }
        for (let i = styleLog.length - 1; i >= 0; i--) {
            styleLog[i].timer -= dt;
            if (styleLog[i].timer <= 0) styleLog.splice(i, 1);
        }

        updateHud(now);
        if (player.health <= 0) endGame();
    }

    function updateHud(now) {
        if (hudCache.pickedUp !== pickedUp) {
            hudCache.pickedUp = pickedUp;
            dom.styleMeter.classList.toggle('hidden', !pickedUp);
            if (!pickedUp) hudCache.rankName = '';
        }

        if (pickedUp) {
            let currentRank = STYLE_RANKS[0];
            for (const r of STYLE_RANKS) {
                if (stylePoints >= r.min) currentRank = r;
            }
            const percent = currentRank.name === 'ULTRAKILL'
                ? 100
                : Math.min(100, Math.max(0, ((stylePoints - currentRank.min) / (currentRank.max - currentRank.min)) * 100));
            const roundedPct = Math.round(percent * 2) / 2;

            if (hudCache.rankName !== currentRank.name) {
                hudCache.rankName = currentRank.name;
                dom.styleTitle.textContent = currentRank.title;
                dom.styleTitle.style.color = currentRank.color;
                dom.styleTitle.style.fontSize = currentRank.titleSize;
                dom.styleTitle.style.letterSpacing = currentRank.titleTrack;

                dom.styleRankText.textContent = currentRank.name;
                dom.styleRankText.style.color = currentRank.color;
                dom.styleRankText.style.fontSize = currentRank.rankSize;
                dom.styleRankText.style.textShadow = `0 0 20px ${currentRank.color}, 0 0 40px ${currentRank.color}`;

                dom.styleBarFill.style.backgroundColor = currentRank.color;
                dom.styleBarFill.style.boxShadow = `0 0 10px ${currentRank.color}`;
                dom.styleBarFill.parentElement.style.borderColor = currentRank.color;
            }

            if (hudCache.stylePct !== roundedPct) {
                hudCache.stylePct = roundedPct;
                dom.styleBarFill.style.width = `${roundedPct}%`;
            }

            const logKey = styleLog.map((s) => `${s.id}:${Math.floor(s.timer / 4)}`).join('|');
            if (logKey !== cachedStyleLogKey) {
                cachedStyleLogKey = logKey;
                dom.styleLogBox.innerHTML = styleLog.slice().reverse().map((sl) => {
                    const op = Math.min(1, sl.timer / 25).toFixed(2);
                    return `<div class="sys-text-sub style-log-entry" style="opacity:${op}">${escapeHtml(sl.text)}<span class="style-log-points">+${sl.points}</span></div>`;
                }).join('');
            }
        }

        const healthPercent = Math.max(0, Math.floor((player.health / player.maxHealth) * 100));
        if (hudCache.hpPct !== healthPercent) {
            hudCache.hpPct = healthPercent;
            dom.healthFill.style.width = `${healthPercent}%`;
        }
        const hardPercent = Math.min(100, Math.max(0, Math.round((player.hardDamage / player.maxHealth) * 100)));
        if (hudCache.hardPct !== hardPercent) {
            hudCache.hardPct = hardPercent;
            if (dom.hardDamageFill) dom.hardDamageFill.style.width = `${hardPercent}%`;
        }
        const hpText = `${Math.floor(player.health)} / ${Math.floor(getMaxHealableHealth())}`;
        if (hudCache.hpText !== hpText) {
            hudCache.hpText = hpText;
            dom.healthText.textContent = hpText;
        }
        const scoreText = String(Math.floor(score)).padStart(6, '0');
        if (hudCache.scoreText !== scoreText) {
            hudCache.scoreText = scoreText;
            dom.scoreValue.textContent = scoreText;
        }
        const waveText = String(wave).padStart(2, '0');
        if (hudCache.waveText !== waveText) {
            hudCache.waveText = waveText;
            dom.waveValue.textContent = waveText;
        }
        if (hudCache.chapter !== chapter) {
            hudCache.chapter = chapter;
            if (dom.chapterValue) {
                dom.chapterValue.textContent = chapter === 'limbo' ? 'LIMBO' : 'PRELUDE';
                dom.chapterValue.className = `chapter-label ${chapter === 'limbo' ? 'chapter-limbo' : 'chapter-prelude'}`;
            }
        }

        const livingBosses = enemies.filter((en) => en.type === 'boss' && en.health > 0);
        const cerberusPairAlive = livingBosses
            .filter((en) => en.bossKind === 'cerberus')
            .sort((a, b) => (a.pairIndex || 0) - (b.pairIndex || 0));

        const slotElements = [
            { bar: dom.bossBar, name: dom.bossName, hpText: dom.bossHpText, fill: dom.bossFill },
            { bar: dom.bossBar2, name: dom.bossName2, hpText: dom.bossHpText2, fill: dom.bossFill2 }
        ];

        const updateBossSlot = (idx, boss, labelOverride) => {
            const els = slotElements[idx];
            const cache = hudCache.bossSlots[idx];
            const visible = Boolean(boss && boss.health > 0);
            if (cache.visible !== visible) {
                cache.visible = visible;
                if (els.bar) els.bar.classList.toggle('hidden', !visible);
            }
            if (!visible) return;
            const enraged = Boolean(boss.buffed);
            const baseLabel = labelOverride || (boss.bossKind === 'cerberus' ? 'CERBERUS' : 'MALICIOUS FACE');
            const label = enraged ? `${baseLabel} [ENRAGED]` : baseLabel;
            if (cache.enraged !== enraged || cache.label !== label) {
                cache.enraged = enraged;
                cache.label = label;
                if (els.bar) els.bar.classList.toggle('enraged', enraged);
                if (els.name) els.name.textContent = label;
            }
            const curHp = Math.max(0, boss.health);
            const maxHp = Math.max(1, boss.maxHealth);
            const pct = Math.max(0, Math.round((curHp / maxHp) * 200) / 2);
            if (cache.pct !== pct) {
                cache.pct = pct;
                if (els.fill) els.fill.style.width = `${pct}%`;
            }
            const text = `${Math.max(0, Math.ceil(curHp))} / ${boss.maxHealth}`;
            if (cache.text !== text) {
                cache.text = text;
                if (els.hpText) els.hpText.textContent = text;
            }
        };

        if (cerberusPairAlive.length > 0) {
            const c0 = cerberusPairAlive.find((en) => (en.pairIndex || 0) === 0) || null;
            const c1 = cerberusPairAlive.find((en) => (en.pairIndex || 0) === 1) || null;
            updateBossSlot(0, c0, 'CERBERUS I');
            updateBossSlot(1, c1, 'CERBERUS II');
        } else {
            const singleBoss = activeBoss && activeBoss.health > 0 && enemies.includes(activeBoss) ? activeBoss : null;
            updateBossSlot(0, singleBoss, null);
            updateBossSlot(1, null, null);
        }

        const activeWeapon = weapons[currentWeapon];
        const activeVariant = activeWeapon.variants ? activeWeapon.currentVariant : -1;
        if (hudCache.weapon !== currentWeapon || hudCache.variant !== activeVariant) {
            hudCache.weapon = currentWeapon;
            hudCache.variant = activeVariant;
            dom.weaponSlots.forEach((slot, i) => slot.classList.toggle('active', i === currentWeapon));
            if (activeWeapon.variants) {
                dom.variantDisplay.textContent = `ПРОТОКОЛ: ${activeWeapon.variants[activeWeapon.currentVariant].name}`;
                dom.variantDisplay.style.color = currentWeapon === 0 && activeWeapon.currentVariant === 1 ? '#ffff00' : '#ffffff';
            } else {
                dom.variantDisplay.textContent = activeWeapon.name;
                dom.variantDisplay.style.color = '#ffffff';
            }
        }

        // Индикатор 4 последовательных монет Марксмана
        const coinProgress = syncCoinPool(now);
        const coinPct = Math.round(coinProgress * 100);
        const isMarksman = currentWeapon === 0 && weapons[0].currentVariant === 1;
        const coinCompact = !isMarksman;
        if (hudCache.coinCount !== coinPool.count || hudCache.coinPct !== coinPct || hudCache.coinCompact !== coinCompact) {
            hudCache.coinCount = coinPool.count;
            hudCache.coinPct = coinPct;
            hudCache.coinCompact = coinCompact;
            if (dom.coinHud) {
                dom.coinHud.classList.toggle('compact', coinCompact);
                dom.coinHud.classList.toggle('empty', coinPool.count === 0);
            }
            if (dom.coinCountText) {
                dom.coinCountText.textContent = `${coinPool.count}/${COIN_MAX}`;
            }
            for (let i = 0; i < COIN_MAX; i++) {
                const isReady = i < coinPool.count;
                const isCharging = i === coinPool.count && coinPool.count < COIN_MAX;
                const pip = dom.coinPips[i];
                const fill = dom.coinPipFills[i];
                const mini = dom.miniCoinPips[i];
                if (pip) {
                    pip.classList.toggle('ready', isReady);
                    pip.classList.toggle('recharging', isCharging);
                }
                if (fill) {
                    fill.style.width = isReady ? '100%' : (isCharging ? `${coinPct}%` : '0%');
                }
                if (mini) {
                    mini.classList.toggle('ready', isReady);
                    mini.classList.toggle('recharging', isCharging);
                }
            }
        }

        let hookCharge = Math.min(1, Math.max(0, 1 - (hook.cooldownEnd - now) / hook.cooldownDuration));
        if (hook.active) hookCharge = 0;
        const hookPct = Math.round(hookCharge * 100);
        if (hudCache.hookPct !== hookPct) {
            hudCache.hookPct = hookPct;
            dom.whiplashChargeTop.style.width = `${hookPct}%`;
            dom.whiplashChargeBottom.style.width = `${hookPct}%`;
        }
        const hookReady = hookCharge >= 1;
        if (hudCache.hookReady !== hookReady) {
            hudCache.hookReady = hookReady;
            dom.whiplashHudTop.style.opacity = hookReady ? '1' : '0.4';
            dom.whiplashHudTop.style.boxShadow = hookReady ? '0 0 15px #00ff00, inset 0 0 10px #005500' : 'none';
            dom.whiplashSlot.style.opacity = hookReady ? '1' : '0.4';
            dom.whiplashSlot.style.filter = hookReady ? 'grayscale(0%)' : 'grayscale(100%)';
            dom.whiplashSlot.style.boxShadow = hookReady ? '0 0 15px #00ff00, inset 0 0 10px #005500' : 'none';
        }

        const railgun = weapons[3];
        const charge = Math.min(Math.max(0, (now - railgun.lastFired) / railgun.fireRate), 1);
        const railPct = Math.round(charge * 100);
        if (hudCache.railPct !== railPct) {
            hudCache.railPct = railPct;
            dom.railgunChargeFill.style.width = `${railPct}%`;
        }
        const railReady = charge >= 1;
        if (hudCache.railReady !== railReady) {
            hudCache.railReady = railReady;
            dom.railgunChargeFill.style.backgroundColor = railReady ? '#00ffff' : '#ff0000';
            dom.railgunChargeFill.style.boxShadow = railReady ? '0 0 16px #00ffff' : 'none';
            dom.railgunChargeFill.parentElement.style.borderColor = railReady ? '#00aaff' : '#550000';
            dom.railgunChargeFill.parentElement.style.borderLeftColor = railReady ? '#00ffff' : '#ff0000';
        }

        const hpRatio = player.health / player.maxHealth;
        const lowHpOp = pickedUp && hpRatio < 0.35
            ? Math.round(Math.min(1, (0.35 - hpRatio) / 0.3) * 100) / 100
            : 0;
        if (hudCache.lowHpOp !== lowHpOp) {
            hudCache.lowHpOp = lowHpOp;
            if (dom.lowHpVignette) dom.lowHpVignette.style.opacity = String(lowHpOp);
        }
    }

    /* ==================== ОТРИСОВКА (УЛУЧШЕННЫЙ ПИКСЕЛЬНЫЙ ВИЗУАЛ И ТЕКСТУРЫ) ==================== */
    function drawPedestal(now) {
        const activeGlow = !pickedUp;
        const pulse = activeGlow ? (0.75 + Math.sin(now / 260) * 0.25) : 0.25;
        drawGlow(pedestalX, pedestalY - 26, activeGlow ? 215 : 105, '#ffaa22', activeGlow ? 0.52 * pulse : 0.22);
        if (activeGlow) {
            drawGlow(pedestalX, pedestalY - 84, 130, '#00eeff', 0.35 * pulse);
        }

        ctx.save();
        ctx.translate(pedestalX, pedestalY);

        // 1. Напольная платформа с предупредительной полосой и болтами
        ctx.fillStyle = '#18110e';
        ctx.beginPath();
        ctx.moveTo(-64, 42);
        ctx.lineTo(64, 42);
        ctx.lineTo(76, 58);
        ctx.lineTo(64, 74);
        ctx.lineTo(-64, 74);
        ctx.lineTo(-76, 58);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = activeGlow ? '#aa6611' : '#4a2e1b';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Жёлто-чёрная разметка по кромке площадки
        ctx.fillStyle = activeGlow ? '#d89b14' : '#4f3a18';
        for (let hx = -54; hx <= 42; hx += 18) {
            ctx.fillRect(hx, 67, 10, 4);
        }
        // Тень основания и заклёпки
        ctx.fillStyle = '#2d1c14';
        ctx.fillRect(-52, 46, 104, 18);
        ctx.fillStyle = '#5a3a28';
        ctx.fillRect(-50, 46, 100, 3);
        ctx.fillStyle = activeGlow ? '#ffcc55' : '#665544';
        ctx.fillRect(-46, 50, 4, 4);
        ctx.fillRect(42, 50, 4, 4);
        ctx.fillRect(-46, 58, 4, 4);
        ctx.fillRect(42, 58, 4, 4);

        // 2. Нижний цоколь пьедестала (обсидиан + бронзовые грани)
        ctx.fillStyle = '#1c120d';
        ctx.fillRect(-42, 26, 84, 22);
        ctx.fillStyle = '#4a2b19';
        ctx.fillRect(-38, 28, 76, 18);
        ctx.fillStyle = '#7c4b28';
        ctx.fillRect(-38, 28, 14, 18);
        ctx.fillStyle = '#24130c';
        ctx.fillRect(22, 28, 16, 18);
        ctx.fillStyle = activeGlow ? '#ffaa33' : '#553322';
        ctx.fillRect(-38, 28, 76, 2);

        // 3. Рифлёная колонна с энергоканалом посередине
        ctx.fillStyle = '#191311';
        ctx.fillRect(-26, -46, 52, 74);
        ctx.fillStyle = '#3f2e25';
        ctx.fillRect(-22, -44, 44, 70);
        // Левый блик, правая тень
        ctx.fillStyle = '#6f5242';
        ctx.fillRect(-22, -44, 10, 70);
        ctx.fillStyle = '#231712';
        ctx.fillRect(10, -44, 12, 70);
        // Горизонтальные рёбра жёсткости
        ctx.fillStyle = '#160d09';
        for (let ry = -34; ry <= 14; ry += 12) {
            ctx.fillRect(-24, ry, 48, 3);
        }
        // Светящийся вертикальный канал энергии
        ctx.fillStyle = '#0c0808';
        ctx.fillRect(-5, -42, 10, 66);
        if (activeGlow) {
            ctx.fillStyle = `rgba(0, 238, 255, ${0.55 + Math.sin(now / 160) * 0.35})`;
            ctx.fillRect(-2, -40, 4, 62);
            ctx.fillStyle = '#ffff77';
            ctx.fillRect(-2, -40 + ((now / 18) % 52), 4, 8);
        } else {
            ctx.fillStyle = '#29201d';
            ctx.fillRect(-2, -40, 4, 62);
        }

        // 4. Верхняя алтарная плита и проектор
        ctx.fillStyle = '#221510';
        ctx.fillRect(-58, -68, 116, 24);
        ctx.fillStyle = activeGlow ? '#996018' : '#3d2c20';
        ctx.fillRect(-54, -65, 108, 18);
        ctx.fillStyle = activeGlow ? '#e5ae30' : '#554132';
        ctx.fillRect(-54, -65, 108, 4);
        ctx.fillRect(-50, -61, 22, 14);
        ctx.fillStyle = activeGlow ? '#59330c' : '#261a12';
        ctx.fillRect(28, -61, 22, 14);
        // Тонкая неоновая кромка и крепления
        ctx.fillStyle = activeGlow ? '#ffff66' : '#554433';
        ctx.fillRect(-44, -56, 88, 3);
        ctx.fillStyle = activeGlow ? '#00ffff' : '#334444';
        ctx.fillRect(-26, -72, 52, 4);

        if (activeGlow) {
            // Голографический луч витрины вверх
            const beamAlpha = 0.16 + Math.sin(now / 210) * 0.05;
            ctx.fillStyle = `rgba(0, 240, 255, ${beamAlpha})`;
            ctx.beginPath();
            ctx.moveTo(-24, -72);
            ctx.lineTo(24, -72);
            ctx.lineTo(38, -124);
            ctx.lineTo(-38, -124);
            ctx.closePath();
            ctx.fill();

            const bob = Math.sin(now / 240) * 4;
            const ringRot = now / 900;
            drawGlow(0, -92 + bob, 86, '#ffff88', 0.65);

            // Вращающееся пиксельное прицельное кольцо вокруг револьвера
            ctx.save();
            ctx.translate(0, -92 + bob);
            ctx.rotate(ringRot);
            ctx.strokeStyle = 'rgba(0, 255, 255, 0.72)';
            ctx.lineWidth = 2;
            ctx.setLineDash([10, 7]);
            ctx.beginPath();
            ctx.arc(0, 0, 31, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();

            // Детализированный пиксель-арт Piercer Револьвер V1
            ctx.save();
            ctx.translate(0, -92 + bob);
            ctx.rotate(-0.08 + Math.sin(now / 420) * 0.04);

            // Тёмный контур-подложка
            ctx.fillStyle = '#09090c';
            ctx.fillRect(-26, -15, 55, 16);
            ctx.fillRect(-26, -3, 14, 19);

            // Рукоятка (тёмное дерево + металлическая пятка)
            ctx.save();
            ctx.translate(-17, 6);
            ctx.rotate(0.28);
            ctx.fillStyle = '#5a2d14';
            ctx.fillRect(-5, -6, 10, 17);
            ctx.fillStyle = '#8b4b24';
            ctx.fillRect(-4, -5, 4, 14);
            ctx.fillStyle = '#d4aa3b';
            ctx.fillRect(-5, 9, 10, 3);
            ctx.restore();

            // Спусковая скоба и курок
            ctx.fillStyle = '#55606e';
            ctx.fillRect(-10, 1, 11, 7);
            ctx.fillStyle = '#12151c';
            ctx.fillRect(-7, 2, 6, 4);
            ctx.fillStyle = '#ffcc33';
            ctx.fillRect(-5, 2, 2, 4);

            // Рамка и рифлёный барабан
            ctx.fillStyle = '#3c4654';
            ctx.fillRect(-21, -11, 20, 13);
            ctx.fillStyle = '#708094';
            ctx.fillRect(-15, -13, 12, 13);
            ctx.fillStyle = '#aeb9c7';
            ctx.fillRect(-13, -12, 8, 3);
            ctx.fillStyle = '#1c222b';
            ctx.fillRect(-13, -7, 8, 2);
            // Взведённый курок сзади
            ctx.fillStyle = '#ffcc44';
            ctx.fillRect(-24, -14, 5, 5);

            // Тяжёлый ствол Piercer + светящийся энергостержень
            ctx.fillStyle = '#2d3542';
            ctx.fillRect(-1, -13, 29, 12);
            ctx.fillStyle = '#8d9bae';
            ctx.fillRect(-1, -13, 29, 4);
            // Энергетический циановый сердечник в прорези ствола
            ctx.fillStyle = '#00ffff';
            ctx.fillRect(2, -7, 22, 3);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(5, -7, 10, 1);
            // Мушка и дульный срез
            ctx.fillStyle = '#ffff55';
            ctx.fillRect(23, -16, 4, 3);
            ctx.fillStyle = '#14171d';
            ctx.fillRect(26, -12, 3, 9);

            ctx.restore();
        } else {
            // Потухшие осколки голограммы после подбора
            ctx.fillStyle = '#3a2216';
            ctx.fillRect(-18, -74, 36, 3);
        }
        ctx.restore();

        if (!pickedUp) {
            ctx.save();
            ctx.textAlign = 'center';
            ctx.lineJoin = 'round';
            ctx.font = 'bold 18px "Press Start 2P"';
            ctx.lineWidth = 6;
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.92)';
            ctx.strokeText('РЕВОЛЬВЕР V1', pedestalX, pedestalY - 144);
            ctx.fillStyle = '#ffff44';
            ctx.fillText('РЕВОЛЬВЕР V1', pedestalX, pedestalY - 144);

            ctx.font = '9px "Press Start 2P"';
            ctx.lineWidth = 4;
            ctx.strokeText('[ ПОДОЙТИ ]', pedestalX, pedestalY - 124);
            ctx.fillStyle = '#66ffff';
            ctx.fillText('[ ПОДОЙТИ ]', pedestalX, pedestalY - 124);
            ctx.restore();
        }
    }

    function drawV1WeaponInHand() {
        if (!pickedUp) return;
        const w = currentWeapon;
        if (w === 0) {
            // Револьвер (жёлто-синий ствол)
            ctx.fillStyle = '#12161e';
            ctx.fillRect(16, -6, 32, 12);
            ctx.fillStyle = '#6b7b8e';
            ctx.fillRect(18, -5, 28, 9);
            ctx.fillStyle = weapons[0].currentVariant === 1 ? '#ffff33' : '#00ffff';
            ctx.fillRect(24, -2, 18, 4);
            ctx.fillStyle = '#e5eef8';
            ctx.fillRect(19, -5, 24, 2);
        } else if (w === 1) {
            // Дробовик (массивная двустволка с красным/жёлтым кожухом)
            ctx.fillStyle = '#121418';
            ctx.fillRect(14, -9, 36, 18);
            ctx.fillStyle = '#681e18';
            ctx.fillRect(15, -7, 16, 14);
            ctx.fillStyle = '#5c6674';
            ctx.fillRect(28, -7, 21, 6);
            ctx.fillRect(28, 1, 21, 6);
            ctx.fillStyle = weapons[1].currentVariant === 1 ? '#ff4444' : '#ffaa22';
            ctx.fillRect(18, -4, 9, 8);
        } else if (w === 2) {
            // Гвоздомёт (барабан + радиаторы)
            ctx.fillStyle = '#161414';
            ctx.fillRect(14, -10, 38, 20);
            ctx.fillStyle = '#8b4e1e';
            ctx.fillRect(16, -8, 14, 16);
            ctx.fillStyle = '#3c4552';
            ctx.fillRect(29, -6, 22, 12);
            ctx.fillStyle = '#ff9933';
            ctx.fillRect(32, -4, 16, 2);
            ctx.fillRect(32, 2, 16, 2);
            ctx.fillStyle = '#00ffff';
            ctx.fillRect(31, -1, 18, 2);
        } else {
            // Рельсотрон (длинные сияющие катушки)
            ctx.fillStyle = '#0d1522';
            ctx.fillRect(14, -9, 46, 18);
            ctx.fillStyle = '#1c446e';
            ctx.fillRect(16, -7, 42, 14);
            ctx.fillStyle = '#00ffff';
            ctx.fillRect(20, -6, 36, 3);
            ctx.fillRect(20, 3, 36, 3);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(24, -2, 34, 4);
        }
    }

    function drawV1(now) {
        drawGlow(player.x, player.y, 82, '#00ffff', pickedUp ? 0.45 : 0.34);
        ctx.save();
        ctx.translate(player.x, player.y);
        ctx.rotate(player.angle);
        const alphaBase = pickedUp ? 1 : 0.85;
        ctx.globalAlpha = alphaBase;

        // 1. Знаковые золотые крылья V1 (4-перьевой V-силуэт сзади)
        const wingFlick = Math.sin(now / 150) * 1.4;
        ctx.fillStyle = '#3a2200';
        // Верхнее и нижнее крыло (внешний контур)
        ctx.beginPath();
        ctx.moveTo(-12, -14);
        ctx.lineTo(-42, -36 - wingFlick);
        ctx.lineTo(-26, -12);
        ctx.lineTo(-44, -22 - wingFlick * 0.6);
        ctx.lineTo(-20, -6);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(-12, 14);
        ctx.lineTo(-42, 36 + wingFlick);
        ctx.lineTo(-26, 12);
        ctx.lineTo(-44, 22 + wingFlick * 0.6);
        ctx.lineTo(-20, 6);
        ctx.closePath();
        ctx.fill();

        // Золотые перья крыльев
        ctx.fillStyle = '#ffcc11';
        ctx.beginPath();
        ctx.moveTo(-14, -15);
        ctx.lineTo(-39, -33 - wingFlick);
        ctx.lineTo(-24, -14);
        ctx.lineTo(-40, -21 - wingFlick * 0.6);
        ctx.lineTo(-19, -8);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(-14, 15);
        ctx.lineTo(-39, 33 + wingFlick);
        ctx.lineTo(-24, 14);
        ctx.lineTo(-40, 21 + wingFlick * 0.6);
        ctx.lineTo(-19, 8);
        ctx.closePath();
        ctx.fill();

        // 2. Тёмно-синий бронированный корпус и наплечники
        ctx.fillStyle = '#071a30';
        ctx.fillRect(-26, -24, 48, 48);
        ctx.fillStyle = '#0055aa';
        ctx.fillRect(-23, -21, 42, 42);
        // Фаски и грудные пластины
        ctx.fillStyle = '#0099ee';
        ctx.fillRect(-20, -19, 36, 11);
        ctx.fillRect(-20, 8, 36, 11);
        ctx.fillStyle = '#66ddff';
        ctx.fillRect(-18, -17, 26, 3);
        ctx.fillRect(-18, 14, 26, 3);
        // Вентиляция спины
        ctx.fillStyle = '#0d2238';
        ctx.fillRect(-19, -7, 14, 14);
        ctx.fillStyle = '#00ffff';
        ctx.fillRect(-16, -4, 3, 8);
        ctx.fillRect(-11, -4, 3, 8);

        // 3. Зелёный модуль Feedbacker / Whiplash на левом плече
        ctx.fillStyle = '#093012';
        ctx.fillRect(-10, -30, 18, 12);
        ctx.fillStyle = '#18aa33';
        ctx.fillRect(-8, -28, 14, 8);
        ctx.fillStyle = '#66ff77';
        ctx.fillRect(-6, -27, 8, 3);

        // 4. Оружие в руке (или пустой захват до подбора)
        if (pickedUp) {
            drawV1WeaponInHand();
        } else {
            ctx.fillStyle = '#183044';
            ctx.fillRect(14, -6, 16, 12);
        }

        // 5. Голова-камера V1 с золотым/белым оптическим объективом
        ctx.fillStyle = '#0b1420';
        ctx.beginPath();
        ctx.arc(8, 0, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0077cc';
        ctx.fillRect(-4, -12, 20, 24);
        ctx.fillStyle = '#00bbff';
        ctx.fillRect(-2, -10, 14, 6);
        // Объектив-глаз
        ctx.fillStyle = '#111111';
        ctx.beginPath();
        ctx.arc(15, 0, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffdd22';
        ctx.beginPath();
        ctx.arc(16, 0, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(16, -3, 3, 3);

        ctx.restore();
    }

    function draw() {
        if (gameState !== 'game') return;
        const now = Date.now();

        ctx.save();
        if (screenShake > 0.6) {
            ctx.translate(Math.random() * screenShake - screenShake / 2, Math.random() * screenShake - screenShake / 2);
            screenShake *= 0.83;
        }

        let baseColor = pickedUp ? '#140000' : '#080101';
        if (pickedUp) {
            const pulse = Math.sin(now / 1500) * 10 + 22;
            const r = Math.floor(pulse * (1 - themeBlend) + pulse * 0.24 * themeBlend);
            const g = Math.floor(pulse * 0.35 * (1 - themeBlend) + pulse * 0.92 * themeBlend);
            const b = Math.floor(2 * (1 - themeBlend) + pulse * 0.72 * themeBlend);
            baseColor = `rgb(${r}, ${g}, ${b})`;
        }
        ctx.fillStyle = baseColor;
        ctx.fillRect(0, 0, WIDTH, HEIGHT);

        // Кэшированная текстура пола арены (Prelude металл -> Limbo храмовые плиты)
        if (floorPatternPrelude && themeBlend < 0.998) {
            ctx.globalAlpha = (pickedUp ? 0.92 : 0.42) * (1 - themeBlend);
            ctx.fillStyle = floorPatternPrelude;
            ctx.fillRect(0, 0, WIDTH, HEIGHT);
        }
        if (floorPatternLimbo && themeBlend > 0.002) {
            ctx.globalAlpha = (pickedUp ? 0.94 : 0.42) * themeBlend;
            ctx.fillStyle = floorPatternLimbo;
            ctx.fillRect(0, 0, WIDTH, HEIGHT);
        }
        ctx.globalAlpha = 1;

        if (pickedUp) {
            if (bgRadialGradPrelude && themeBlend < 0.998) {
                ctx.globalAlpha = 1 - themeBlend;
                ctx.fillStyle = bgRadialGradPrelude;
                ctx.fillRect(0, 0, WIDTH, HEIGHT);
            }
            if (bgRadialGradLimbo && themeBlend > 0.002) {
                ctx.globalAlpha = themeBlend;
                ctx.fillStyle = bgRadialGradLimbo;
                ctx.fillRect(0, 0, WIDTH, HEIGHT);
            }
            ctx.globalAlpha = 1;
        } else {
            // Затемнённый зал пробуждения ДО подбора револьвера (свет остаётся на стенде и V1!)
            ctx.globalAlpha = 0.64;
            ctx.fillStyle = '#000000';
            ctx.fillRect(0, 0, WIDTH, HEIGHT);
            ctx.globalAlpha = 1;
        }

        drawPedestal(now);

        if (pickedUp) {
            for (const ind of spawnIndicators) {
                const progress = ind.life / ind.maxLife;
                const pulse = 28 + Math.sin(now / 60) * 13;
                ctx.globalAlpha = progress * 0.9;
                drawGlow(ind.x, ind.y, 78, '#ff2200', 0.68);
                ctx.strokeStyle = '#ff4400';
                ctx.lineWidth = 8 * progress;
                ctx.beginPath();
                ctx.arc(ind.x, ind.y, pulse, 0, Math.PI * 2);
                ctx.stroke();
                ctx.strokeStyle = '#ffff55';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(ind.x, ind.y, pulse * 0.6, 0, Math.PI * 2);
                ctx.stroke();
                drawGlow(ind.x, ind.y, 38, '#ffff00', 0.55);
                ctx.fillStyle = '#ff1100';
                ctx.beginPath();
                ctx.arc(ind.x, ind.y, 13, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;
        }

        drawV1(now);

        // Хлыст
        if (pickedUp && hook.active) {
            ctx.save();
            ctx.strokeStyle = 'rgba(0, 255, 0, 0.28)';
            ctx.lineWidth = 10;
            ctx.beginPath();
            ctx.moveTo(player.x, player.y);
            ctx.lineTo(hook.x, hook.y);
            ctx.stroke();
            ctx.strokeStyle = '#00ff00';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(player.x, player.y);
            ctx.lineTo(hook.x, hook.y);
            ctx.stroke();
            drawGlow(hook.x, hook.y, 34, '#00ff00', 0.6);
            ctx.translate(hook.x, hook.y);
            ctx.rotate(Math.atan2(hook.y - player.y, hook.x - player.x));
            ctx.fillStyle = '#00ff00';
            ctx.beginPath();
            ctx.moveTo(20, 0);
            ctx.lineTo(-12, 14);
            ctx.lineTo(-5, 0);
            ctx.lineTo(-12, -14);
            ctx.fill();
            ctx.fillStyle = '#ccffcc';
            ctx.fillRect(-4, -3, 14, 6);
            ctx.restore();
        }

        // Капли и лужицы крови (пиксельные пятна с объёмом)
        if (bloodDrops.length > 0) {
            for (const b of bloodDrops) {
                if (b.onFloor) {
                    drawGlow(b.x, b.y, b.size * 2.2, '#ff1111', 0.16);
                    ctx.fillStyle = '#6e0000';
                    ctx.beginPath();
                    ctx.ellipse(b.x, b.y, b.size * 1.75, b.size * 0.85, 0, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = '#cc0808';
                    ctx.beginPath();
                    ctx.ellipse(b.x - b.size * 0.18, b.y - b.size * 0.1, b.size * 1.2, b.size * 0.52, 0, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = '#ff3322';
                    ctx.fillRect(b.x - b.size * 0.4, b.y - b.size * 0.25, Math.max(2, b.size * 0.45), 2);
                } else {
                    drawGlow(b.x, b.y, b.size * 3.1, '#ff1111', 0.36);
                    ctx.fillStyle = '#cc0000';
                    ctx.beginPath();
                    ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = '#ff5544';
                    ctx.fillRect(b.x - b.size * 0.35, b.y - b.size * 0.35, Math.max(2, b.size * 0.45), Math.max(2, b.size * 0.45));
                }
            }
        }

        // Волна удара кулаком Feedbacker
        if (now < punchActive && punchGrad) {
            ctx.save();
            ctx.translate(player.x, player.y);
            ctx.rotate(punchVisualAngle);
            ctx.fillStyle = punchGrad;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.arc(0, 0, 125, -0.92, 0.92);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = 'rgba(0, 170, 255, 0.35)';
            ctx.lineWidth = 10;
            ctx.beginPath();
            ctx.arc(0, 0, 115, -0.92, 0.92);
            ctx.stroke();
            ctx.strokeStyle = '#33ccff';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(0, 0, 115, -0.92, 0.92);
            ctx.stroke();
            ctx.restore();
        }

        if (pickedUp) {
            // Враги (кэшированные спрайты свечения вместо 5x shadowBlur на каждого врага)
            const wobble = Math.sin(now / 110) * 0.18;
            for (const e of enemies) {
                let bodyColor = e.buffed ? '#ee3311' : '#aa1100';
                let eyeColor = e.buffed ? '#ffcc22' : '#ffdd00';
                let shadowColor = e.buffed ? '#ff8800' : '#ff0000';

                if (e.type === 'stray') {
                    bodyColor = e.buffed ? '#6622aa' : '#441188';
                    eyeColor = e.buffed ? '#ff2244' : '#00ffff';
                    shadowColor = e.buffed ? '#ff00aa' : '#00ffff';
                } else if (e.type === 'schism') {
                    bodyColor = e.buffed ? '#cc00cc' : '#880088';
                    eyeColor = e.buffed ? '#ffdd00' : '#ffaaff';
                    shadowColor = e.buffed ? '#ff00ff' : '#aa00aa';
                } else if (e.type === 'drone') {
                    const blink = e.kamikaze && Math.floor(now / 65) % 2 === 0;
                    bodyColor = e.kamikaze ? (blink ? '#ff2200' : '#ffaa00') : (e.buffed ? '#00ccaa' : '#116666');
                    eyeColor = e.kamikaze ? '#ffff88' : (e.buffed ? '#ff4488' : '#ff55ee');
                    shadowColor = e.kamikaze ? '#ff3300' : (e.buffed ? '#55ffaa' : '#33ffcc');
                } else if (e.type === 'boss') {
                    bodyColor = e.buffed ? '#8e382e' : '#6e5c52';
                    eyeColor = e.beamChargeEnd > 0 ? '#ffff66' : (e.buffed ? '#ffee22' : '#ff3311');
                    shadowColor = e.beamChargeEnd > 0 ? '#ffcc33' : (e.buffed ? '#ff1100' : '#ff4400');
                }

                // Телеграф атак TEST Cerberus (выключен в игре, пока ENABLE_CERBERUS_TEST === false)
                if (e.type === 'boss' && e.bossKind === 'cerberus') {
                    if (e.state === 'dash_windup') {
                        const tx = e.x + Math.cos(e.dashAngle) * 260;
                        const ty = e.y + Math.sin(e.dashAngle) * 260;
                        ctx.save();
                        ctx.strokeStyle = e.buffed ? '#ff4422' : '#ffaa44';
                        ctx.lineWidth = 6;
                        ctx.setLineDash([14, 10]);
                        ctx.beginPath();
                        ctx.moveTo(e.x, e.y);
                        ctx.lineTo(tx, ty);
                        ctx.stroke();
                        ctx.restore();
                    } else if (e.state === 'stomp_windup') {
                        ctx.save();
                        ctx.strokeStyle = e.buffed ? 'rgba(255, 50, 0, 0.8)' : 'rgba(255, 170, 68, 0.72)';
                        ctx.lineWidth = 4;
                        ctx.setLineDash([10, 8]);
                        ctx.beginPath();
                        ctx.arc(e.x, e.y, CERBERUS_TEST_CONFIG.stompRadius, 0, Math.PI * 2);
                        ctx.stroke();
                        ctx.restore();
                    }
                }

                // Телеграф луча MALICIOUS FACE
                if (e.type === 'boss' && e.bossKind !== 'cerberus' && e.beamChargeEnd > 0) {
                    const len = Math.max(WIDTH, HEIGHT) * 1.45;
                    const tx = e.x + Math.cos(e.beamAngle) * len;
                    const ty = e.y + Math.sin(e.beamAngle) * len;
                    const chargeDur = e.buffed ? 740 : 950;
                    const chargeProg = 1 - Math.max(0, e.beamChargeEnd - now) / chargeDur;
                    ctx.save();
                    ctx.strokeStyle = e.beamLocked ? '#ffff55' : (e.buffed ? 'rgba(255, 70, 30, 0.85)' : 'rgba(255, 170, 50, 0.72)');
                    ctx.lineWidth = e.beamLocked ? 7 + Math.sin(now / 25) * 3 : 2 + chargeProg * 4;
                    ctx.setLineDash(e.beamLocked ? [] : [18, 12]);
                    ctx.beginPath();
                    ctx.moveTo(e.x, e.y);
                    ctx.lineTo(tx, ty);
                    ctx.stroke();
                    ctx.restore();
                }

                drawGlow(e.x, e.y, e.radius * (e.type === 'boss' ? 2.4 : 2.15), shadowColor, e.type === 'boss' ? 0.62 : (e.buffed || e.kamikaze ? 0.58 : 0.42));

                ctx.save();
                ctx.translate(e.x, e.y);
                ctx.rotate(e.type === 'boss' ? e.angle + Math.sin(now / 180) * 0.06 : e.angle + wobble);

                if (e.type === 'boss' && e.bossKind === 'cerberus') {
                    const r = e.radius;
                    // Каменный страж Cerberus (скульптурный камень + трещины + Яблоко)
                    ctx.fillStyle = '#1e1916';
                    ctx.fillRect(-r * 0.9, -r, r * 1.72, r * 2);
                    ctx.fillStyle = e.buffed ? '#68241d' : '#575049';
                    ctx.fillRect(-r * 0.8, -r * 0.9, r * 1.52, r * 1.8);
                    // Световые грани камня
                    ctx.fillStyle = e.buffed ? '#8e382e' : '#7a7167';
                    ctx.fillRect(-r * 0.76, -r * 0.86, r * 0.95, r * 0.3);
                    ctx.fillRect(-r * 0.76, -r * 0.86, r * 0.24, r * 1.3);
                    // Массивные наплечники статуи
                    ctx.fillStyle = e.buffed ? '#993e30' : '#8c8379';
                    ctx.fillRect(-r * 0.68, -r * 0.84, r * 0.62, r * 0.34);
                    ctx.fillRect(-r * 0.68, r * 0.5, r * 0.62, r * 0.34);
                    // Трещины ярости на груди
                    ctx.strokeStyle = e.buffed ? '#ff4411' : '#2a221d';
                    ctx.lineWidth = e.buffed ? 3.5 : 2.5;
                    ctx.beginPath();
                    ctx.moveTo(-r * 0.38, -r * 0.45);
                    ctx.lineTo(-r * 0.12, -r * 0.1);
                    ctx.lineTo(-r * 0.32, r * 0.36);
                    ctx.moveTo(r * 0.02, -r * 0.6);
                    ctx.lineTo(r * 0.14, r * 0.45);
                    ctx.stroke();
                    // Шлем / корона головы
                    ctx.fillStyle = '#332b26';
                    ctx.fillRect(-r * 0.2, -r * 0.46, r * 0.62, r * 0.92);
                    ctx.fillStyle = e.buffed ? '#8b3228' : '#70675e';
                    ctx.fillRect(-r * 0.14, -r * 0.4, r * 0.5, r * 0.8);
                    // Пылающие глаза
                    ctx.fillStyle = eyeColor;
                    ctx.fillRect(r * 0.1, -r * 0.3, r * 0.24, r * 0.17);
                    ctx.fillRect(r * 0.1, r * 0.13, r * 0.24, r * 0.17);
                    // Яблоко-сфера в правой руке
                    ctx.fillStyle = '#aa4400';
                    ctx.beginPath();
                    ctx.arc(r * 0.72, r * 0.42, r * 0.31, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = e.state === 'throw_windup' ? '#ffff99' : '#ffaa22';
                    ctx.beginPath();
                    ctx.arc(r * 0.72, r * 0.42, r * 0.24, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(r * 0.66, r * 0.34, 6, 6);
                } else if (e.type === 'boss') {
                    const r = e.radius;
                    // Монолитная каменная голова Malicious Face
                    ctx.fillStyle = '#241c18';
                    ctx.fillRect(-r * 0.96, -r * 0.96, r * 1.92, r * 1.92);
                    ctx.fillStyle = '#3d302a';
                    ctx.fillRect(-r * 0.88, -r * 0.88, r * 1.76, r * 1.76);
                    ctx.fillStyle = bodyColor;
                    ctx.fillRect(-r * 0.78, -r * 0.78, r * 1.56, r * 1.56);
                    // Светлые скошенные грани камня
                    ctx.fillStyle = e.buffed ? '#b55644' : '#968274';
                    ctx.fillRect(-r * 0.78, -r * 0.78, r * 1.15, r * 0.22);
                    ctx.fillRect(-r * 0.78, -r * 0.78, r * 0.22, r * 1.15);
                    ctx.fillStyle = '#2c201b';
                    ctx.fillRect(r * 0.56, -r * 0.68, r * 0.22, r * 1.46);
                    // Магматические трещины в камне
                    ctx.strokeStyle = e.buffed || e.beamChargeEnd > 0 ? '#ff5511' : '#251a15';
                    ctx.lineWidth = e.buffed || e.beamChargeEnd > 0 ? 4.5 : 3.5;
                    ctx.beginPath();
                    ctx.moveTo(-r * 0.4, -r * 0.76);
                    ctx.lineTo(-r * 0.14, -r * 0.22);
                    ctx.lineTo(-r * 0.48, r * 0.38);
                    ctx.moveTo(r * 0.24, -r * 0.74);
                    ctx.lineTo(r * 0.08, r * 0.16);
                    ctx.lineTo(r * 0.46, r * 0.62);
                    ctx.stroke();
                    // Углублённые надбровья, пылающие глаза и пушка-рот
                    ctx.fillStyle = '#1c120e';
                    ctx.fillRect(r * 0.06, -r * 0.55, r * 0.42, r * 0.36);
                    ctx.fillRect(r * 0.06, r * 0.19, r * 0.42, r * 0.36);
                    ctx.fillStyle = eyeColor;
                    ctx.fillRect(r * 0.12, -r * 0.47, r * 0.32, r * 0.22);
                    ctx.fillRect(r * 0.12, r * 0.25, r * 0.32, r * 0.22);
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(r * 0.26, -r * 0.43, 6, 6);
                    ctx.fillRect(r * 0.26, r * 0.29, 6, 6);
                    // Рот-пушка
                    ctx.fillStyle = '#150805';
                    ctx.fillRect(r * 0.36, -r * 0.2, r * 0.46, r * 0.4);
                    ctx.fillStyle = e.beamChargeEnd > 0 ? '#ffff99' : (e.buffed ? '#ff4411' : '#3d140a');
                    ctx.fillRect(r * 0.44, -r * 0.12, r * 0.34, r * 0.24);
                } else if (e.type === 'drone') {
                    const r = e.radius;
                    // Боковые двигатели дрона + реактивное свечение
                    ctx.fillStyle = '#0e2224';
                    ctx.fillRect(-r * 0.62, -r * 1.24, r * 0.96, r * 0.44);
                    ctx.fillRect(-r * 0.62, r * 0.8, r * 0.96, r * 0.44);
                    ctx.fillStyle = '#225555';
                    ctx.fillRect(-r * 0.5, -r * 1.16, r * 0.72, r * 0.28);
                    ctx.fillRect(-r * 0.5, r * 0.88, r * 0.72, r * 0.28);
                    ctx.fillStyle = e.kamikaze ? '#ff5500' : '#33ffcc';
                    ctx.fillRect(-r * 0.68, -r * 1.1, 6, 5);
                    ctx.fillRect(-r * 0.68, r * 0.94, 6, 5);
                    // Бронированный ромб-корпус с фаской
                    ctx.fillStyle = '#0c2426';
                    ctx.beginPath();
                    ctx.moveTo(r * 1.14, 0);
                    ctx.lineTo(0, r * 0.9);
                    ctx.lineTo(-r * 1.04, 0);
                    ctx.lineTo(0, -r * 0.9);
                    ctx.closePath();
                    ctx.fill();
                    ctx.fillStyle = bodyColor;
                    ctx.beginPath();
                    ctx.moveTo(r * 1.02, 0);
                    ctx.lineTo(0, r * 0.78);
                    ctx.lineTo(-r * 0.92, 0);
                    ctx.lineTo(0, -r * 0.78);
                    ctx.closePath();
                    ctx.fill();
                    ctx.strokeStyle = e.kamikaze ? '#ffff55' : '#66ffee';
                    ctx.lineWidth = 2.5;
                    ctx.stroke();
                    // Швы брони
                    ctx.strokeStyle = 'rgba(0, 20, 22, 0.75)';
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.moveTo(-r * 0.6, 0);
                    ctx.lineTo(0, 0);
                    ctx.stroke();
                    // Линза глаза
                    ctx.fillStyle = '#11161c';
                    ctx.beginPath();
                    ctx.arc(r * 0.28, 0, r * 0.4, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = eyeColor;
                    ctx.beginPath();
                    ctx.arc(r * 0.28, 0, r * 0.3, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(r * 0.32, -3, 5, 5);
                } else if (e.type === 'schism') {
                    const r = e.radius;
                    // Сросшийся двухголовый силуэт Schism (+X вперёд)
                    ctx.fillStyle = '#38003e';
                    ctx.beginPath();
                    ctx.arc(-r * 0.1, -r * 0.45, r * 0.74, 0, Math.PI * 2);
                    ctx.arc(-r * 0.1, r * 0.45, r * 0.74, 0, Math.PI * 2);
                    ctx.arc(-r * 0.35, 0, r * 0.88, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = bodyColor;
                    ctx.beginPath();
                    ctx.arc(-r * 0.1, -r * 0.42, r * 0.62, 0, Math.PI * 2);
                    ctx.arc(-r * 0.1, r * 0.42, r * 0.62, 0, Math.PI * 2);
                    ctx.arc(-r * 0.32, 0, r * 0.76, 0, Math.PI * 2);
                    ctx.fill();
                    // Костяные щитки на плечах и швы плоти
                    ctx.fillStyle = '#c899c8';
                    ctx.fillRect(-r * 0.65, -r * 0.8, 9, 12);
                    ctx.fillRect(-r * 0.65, r * 0.48, 9, 12);
                    ctx.fillStyle = '#3a003a';
                    ctx.fillRect(-r * 0.6, -2.5, r * 1.1, 5);
                    // Пульсирующая пушка на правом плече (+X вперёд)
                    ctx.fillStyle = '#220028';
                    ctx.fillRect(r * 0.12, r * 0.44, r * 0.88, 12);
                    ctx.fillStyle = '#ff66ff';
                    ctx.fillRect(r * 0.38, r * 0.47, r * 0.56, 6);
                    // Четыре глаза, смотрящих вперёд (+X)
                    ctx.fillStyle = eyeColor;
                    ctx.fillRect(r * 0.18, -r * 0.64, 6, 6);
                    ctx.fillRect(r * 0.24, -r * 0.28, 6, 6);
                    ctx.fillRect(r * 0.24, r * 0.18, 6, 6);
                    ctx.fillRect(r * 0.18, r * 0.54, 6, 6);
                } else {
                    // Filth и Stray (+X вперёд: плечи/рога сзади и по бокам, глаза симметричны по Y)
                    const r = e.radius;
                    ctx.fillStyle = e.type === 'stray' ? '#1c0638' : '#4a0600';
                    ctx.beginPath();
                    ctx.arc(0, 0, r + 3, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = bodyColor;
                    ctx.beginPath();
                    ctx.arc(0, 0, r, 0, Math.PI * 2);
                    ctx.fill();

                    // Симметричные плечевые рога / костяные гребни (вверх/вниз и назад)
                    ctx.fillStyle = e.type === 'stray' ? '#7b44b8' : (e.buffed ? '#ffcc22' : '#d6a428');
                    ctx.beginPath();
                    ctx.moveTo(-r * 0.35, -r * 0.72);
                    ctx.lineTo(-r * 1.15, -r * 1.18);
                    ctx.lineTo(-r * 0.78, -r * 0.4);
                    ctx.moveTo(-r * 0.35, r * 0.72);
                    ctx.lineTo(-r * 1.15, r * 1.18);
                    ctx.lineTo(-r * 0.78, r * 0.4);
                    ctx.fill();

                    // Полосы рёбер на спине/груди (поперечные по Y)
                    ctx.fillStyle = e.type === 'stray' ? '#8c55cc' : '#dd3b1a';
                    ctx.fillRect(-r * 0.52, -r * 0.5, 4, r);
                    ctx.fillRect(-r * 0.22, -r * 0.42, 4, r * 0.84);

                    if (e.type === 'stray') {
                        // Вытянутая вперёд рука Stray со сферой энергии
                        ctx.fillStyle = '#320d66';
                        ctx.fillRect(r * 0.42, r * 0.18, 20, 11);
                        ctx.fillStyle = e.buffed ? '#ff44aa' : '#00ddff';
                        ctx.beginPath();
                        ctx.arc(r * 1.05, r * 0.35, 7, 0, Math.PI * 2);
                        ctx.fill();
                        ctx.fillStyle = '#ffffff';
                        ctx.fillRect(r * 0.98, r * 0.28, 4, 4);
                    } else {
                        // Зубастая безчелюстная пасть Filth строго спереди (+X)
                        ctx.fillStyle = '#240000';
                        ctx.fillRect(r * 0.48, -r * 0.34, r * 0.48, r * 0.68);
                        ctx.fillStyle = '#f2e4c4';
                        ctx.fillRect(r * 0.78, -r * 0.28, 6, 4);
                        ctx.fillRect(r * 0.82, -2, 6, 4);
                        ctx.fillRect(r * 0.78, r * 0.28 - 4, 6, 4);
                    }

                    // Два глаза симметрично по бокам головы (смотрят в +X)
                    ctx.fillStyle = eyeColor;
                    ctx.fillRect(r * 0.16, -r * 0.48, 7, 7);
                    ctx.fillRect(r * 0.16, r * 0.48 - 7, 7, 7);
                }

                if (e.buffed) {
                    if (e.type === 'boss') {
                        ctx.strokeStyle = Math.floor(now / 90) % 2 === 0 ? '#ff3300' : '#ffaa00';
                        ctx.lineWidth = 5;
                        ctx.strokeRect(-e.radius * 0.98, -e.radius * 0.98, e.radius * 1.96, e.radius * 1.96);
                    } else {
                        ctx.globalAlpha = 0.65;
                        ctx.fillStyle = '#ffff00';
                        ctx.fillRect(-e.radius * 0.65, -e.radius * 0.82, e.radius * 1.3, 6);
                        ctx.globalAlpha = 1;
                    }
                }
                ctx.restore();
            }

            // Активные лучи MALICIOUS FACE
            if (beams.length > 0) {
                for (const bm of beams) {
                    const p = Math.max(0, bm.life / bm.maxLife);
                    ctx.globalAlpha = p;
                    ctx.strokeStyle = '#ff6600';
                    ctx.lineWidth = 34 * p;
                    ctx.beginPath();
                    ctx.moveTo(bm.x1, bm.y1);
                    ctx.lineTo(bm.x2, bm.y2);
                    ctx.stroke();
                    ctx.strokeStyle = '#ffffaa';
                    ctx.lineWidth = 14 * p;
                    ctx.beginPath();
                    ctx.moveTo(bm.x1, bm.y1);
                    ctx.lineTo(bm.x2, bm.y2);
                    ctx.stroke();
                }
                ctx.globalAlpha = 1;
            }

            // Ударные волны взрыва дронов
            if (explosionRings.length > 0) {
                for (const ring of explosionRings) {
                    const prog = 1 - ring.life / ring.maxLife;
                    const rad = ring.radius * (0.2 + 0.85 * prog);
                    ctx.globalAlpha = Math.max(0, ring.life / ring.maxLife);
                    ctx.strokeStyle = ring.fromPunch ? '#33ffcc' : '#ff6622';
                    ctx.lineWidth = 10 * (1 - prog) + 2;
                    ctx.beginPath();
                    ctx.arc(ring.x, ring.y, rad, 0, Math.PI * 2);
                    ctx.stroke();
                }
                ctx.globalAlpha = 1;
            }

            // Пули игрока (с трассером и ядром)
            for (const b of bullets) {
                drawGlow(b.x, b.y, b.piercing ? b.size * 5.2 : b.size * 3.1, b.color, 0.52);
                const ang = Math.atan2(b.vy, b.vx);
                ctx.save();
                ctx.translate(b.x, b.y);
                ctx.rotate(ang);
                if (b.piercing) {
                    ctx.fillStyle = b.color;
                    ctx.fillRect(-48, -b.size, 96, b.size * 2);
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(-38, -b.size * 0.48, 78, b.size * 0.96);
                } else {
                    ctx.fillStyle = b.color;
                    ctx.fillRect(-b.size * 2.1, -b.size * 0.55, b.size * 2.6, b.size * 1.1);
                    ctx.beginPath();
                    ctx.arc(0, 0, b.size, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = '#ffffff';
                    ctx.beginPath();
                    ctx.arc(b.size * 0.25, 0, b.size * 0.45, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.restore();
            }

            // Адские сферы врагов (контрастная кайма + раскалённое ядро)
            for (const b of enemyBullets) {
                drawGlow(b.x, b.y, b.size * 3.2, b.color, 0.55);
                ctx.fillStyle = '#180008';
                ctx.beginPath();
                ctx.arc(b.x, b.y, b.size + 2, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = b.color;
                ctx.beginPath();
                ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#ffffcc';
                ctx.beginPath();
                ctx.arc(b.x, b.y, b.size * 0.48, 0, Math.PI * 2);
                ctx.fill();
            }

            // Монеты Marksman (гранёный золотой жетон + вспышка SPLITSHOT + зелёный ореол хлыста + тусклый deadcoin)
            const coinAngle = now / 50;
            for (const c of coins) {
                if (c.dead) {
                    ctx.save();
                    ctx.globalAlpha = Math.max(0, Math.min(1, c.life / 28)) * 0.72;
                    ctx.translate(c.x, c.y);
                    ctx.fillStyle = '#332814';
                    ctx.beginPath();
                    ctx.ellipse(0, 0, c.size + 1, c.size * 0.44, 0, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = '#6e5c38';
                    ctx.beginPath();
                    ctx.ellipse(0, 0, c.size - 1, c.size * 0.34, 0, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.restore();
                    continue;
                }
                if (c.life < 32 && Math.floor(now / 65) % 2 === 0) continue;
                const isSplit = Boolean(c.splitReady);
                drawGlow(c.x, c.y, c.size * (isSplit ? 4.6 : 3.2), isSplit ? '#ffffff' : '#ffffaa', isSplit ? 0.85 : 0.55);
                if (c.whiplashCount > 0) {
                    ctx.save();
                    ctx.strokeStyle = 'rgba(0, 255, 136, 0.72)';
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.arc(c.x, c.y, c.size + 7 + Math.sin(now / 60) * 1.5, 0, Math.PI * 2);
                    ctx.stroke();
                    ctx.restore();
                }
                ctx.save();
                ctx.translate(c.x, c.y);
                ctx.rotate(coinAngle);
                ctx.fillStyle = '#885500';
                ctx.beginPath();
                ctx.ellipse(0, 0, c.size + 2, c.size * 0.48 + 1, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = isSplit ? '#ffffaa' : '#ffdd33';
                ctx.beginPath();
                ctx.ellipse(0, 0, c.size, c.size * 0.42, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(-c.size * 0.45, -1.5, c.size * 0.9, 3);
                ctx.restore();

                if (isSplit) {
                    const pulse = 1 + Math.sin(now / 35) * 0.28;
                    const r = (c.size + 11) * pulse;
                    ctx.save();
                    ctx.translate(c.x, c.y);
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(-r, -1.5, r * 2, 3);
                    ctx.fillRect(-1.5, -r, 3, r * 2);
                    ctx.strokeStyle = '#ffdd33';
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.arc(0, 0, c.size + 5 * pulse, 0, Math.PI * 2);
                    ctx.stroke();
                    ctx.restore();
                }
            }
        }

        // Частицы (без shadowBlur, прямой fillRect)
        for (const p of particles) {
            ctx.globalAlpha = p.alpha * 0.92;
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        }
        ctx.globalAlpha = 1;

        // Паверапы (аптечка-сфера со знаком креста/сердца и рамкой)
        if (pickedUp) {
            for (const p of powerups) {
                const pulse = Math.sin(now / 75) * 4 + 17;
                drawGlow(p.x, p.y, 62, '#00ff88', 0.58);
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.fillStyle = '#063320';
                ctx.beginPath();
                ctx.arc(0, 0, pulse + 3, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#00ee77';
                ctx.beginPath();
                ctx.arc(0, 0, pulse, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#aaffcc';
                ctx.lineWidth = 2;
                ctx.stroke();
                ctx.fillStyle = '#ffff44';
                ctx.fillRect(-3, -9, 6, 18);
                ctx.fillRect(-9, -3, 18, 6);
                ctx.restore();
            }
        }

        // Всплывающий текст событий (без shadowBlur, чёткая обводка)
        if (floatingTexts.length > 0) {
            ctx.textAlign = 'center';
            ctx.lineJoin = 'round';
            for (const ft of floatingTexts) {
                const progress = ft.life / ft.maxLife;
                const fade = progress < 0.4 ? progress / 0.4 : 1;
                const pop = progress > 0.84 ? 1 + (progress - 0.84) * 2.2 : 1;
                ctx.globalAlpha = fade;
                ctx.font = `bold ${Math.round(ft.size * pop)}px "Press Start 2P"`;
                ctx.lineWidth = 5;
                ctx.strokeStyle = 'rgba(0, 0, 0, 0.88)';
                ctx.strokeText(ft.text, ft.x, ft.y);
                ctx.fillStyle = ft.color;
                ctx.fillText(ft.text, ft.x, ft.y);
            }
            ctx.globalAlpha = 1;
        }
        ctx.restore();
    }

    /* ==================== ИГРОВОЙ ЦИКЛ ==================== */
    function gameLoop(now) {
        if (!lastFrameTime) lastFrameTime = now;
        const dt = Math.min(2.5, Math.max(0.2, (now - lastFrameTime) / 16.667));
        lastFrameTime = now;

        if (freezeFrames > 0) {
            freezeFrames--;
            if (flashActive > 0) {
                ctx.save();
                ctx.fillStyle = flashActive > 6 ? 'rgba(255,255,255,0.78)' : 'rgba(255,0,0,0.32)';
                ctx.fillRect(0, 0, WIDTH, HEIGHT);
                ctx.restore();
                flashActive--;
            }
            if (gameRunning) animationFrameId = requestAnimationFrame(gameLoop);
            return;
        }

        if (!isPaused) {
            update(dt);
            draw();
        }

        if (flashActive > 0) {
            ctx.save();
            ctx.fillStyle = `rgba(255,255,255,${flashActive * 0.05})`;
            ctx.fillRect(0, 0, WIDTH, HEIGHT);
            ctx.restore();
            flashActive--;
        }

        if (gameRunning) {
            animationFrameId = requestAnimationFrame(gameLoop);
        } else {
            animationFrameId = null;
        }
    }

    /* ==================== АРХИВ ==================== */
    let currentDocsTab = 0;

    function showDocsTab(tabIndex) {
        const count = dom.tabBtns.length;
        if (!count) return;
        const safeIndex = ((tabIndex % count) + count) % count;
        currentDocsTab = safeIndex;
        dom.tabContents.forEach((c, i) => c.classList.toggle('active', i === safeIndex));
        dom.tabBtns.forEach((btn, i) => {
            const isActive = i === safeIndex;
            btn.classList.toggle('active', isActive);
            btn.setAttribute('aria-selected', String(isActive));
        });
        if (dom.docsScroll) dom.docsScroll.scrollTop = 0;
    }

    function openDocs() {
        sfx.uiClick();
        if (docsFadeTimeout !== null) clearTimeout(docsFadeTimeout);
        dom.mainMenu.style.transition = 'opacity 0.35s ease-out';
        dom.mainMenu.style.opacity = '0';
        applyScanlinesVisibility(true);
        docsFadeTimeout = setTimeout(() => {
            docsFadeTimeout = null;
            dom.mainMenu.classList.add('hidden');
            dom.mainMenu.style.transition = '';
            dom.mainMenu.style.opacity = '1';
            dom.docsScreen.classList.remove('hidden');
            dom.docsScreen.style.opacity = '1';
            showDocsTab(0);
        }, 350);
    }

    function closeDocs() {
        sfx.uiClick();
        if (docsFadeTimeout !== null) clearTimeout(docsFadeTimeout);
        dom.docsScreen.style.transition = 'opacity 0.35s ease-out';
        dom.docsScreen.style.opacity = '0';
        applyScanlinesVisibility(false);
        docsFadeTimeout = setTimeout(() => {
            docsFadeTimeout = null;
            dom.docsScreen.classList.add('hidden');
            dom.docsScreen.style.transition = '';
            dom.docsScreen.style.opacity = '1';
            dom.mainMenu.classList.remove('hidden');
            dom.mainMenu.style.opacity = '1';
        }, 350);
    }

    function openSettings() {
        sfx.uiClick();
        if (!dom.settingsScreen) return;
        updateSettingsUI();
        if (settingsFadeTimeout !== null) clearTimeout(settingsFadeTimeout);
        dom.mainMenu.style.transition = 'opacity 0.25s ease-out';
        dom.mainMenu.style.opacity = '0';
        settingsFadeTimeout = setTimeout(() => {
            settingsFadeTimeout = null;
            dom.mainMenu.classList.add('hidden');
            dom.mainMenu.style.transition = '';
            dom.mainMenu.style.opacity = '1';
            dom.settingsScreen.classList.remove('hidden');
            dom.settingsScreen.style.opacity = '1';
        }, 250);
    }

    function closeSettings() {
        sfx.uiClick();
        if (!dom.settingsScreen) return;
        if (settingsFadeTimeout !== null) clearTimeout(settingsFadeTimeout);
        dom.settingsScreen.style.transition = 'opacity 0.25s ease-out';
        dom.settingsScreen.style.opacity = '0';
        settingsFadeTimeout = setTimeout(() => {
            settingsFadeTimeout = null;
            dom.settingsScreen.classList.add('hidden');
            dom.settingsScreen.style.transition = '';
            dom.settingsScreen.style.opacity = '1';
            dom.mainMenu.classList.remove('hidden');
            dom.mainMenu.style.opacity = '1';
        }, 250);
    }

    /* ==================== УПРАВЛЕНИЕ И ИНИЦИАЛИЗАЦИЯ ==================== */
    function initControls() {
        window.addEventListener('resize', resize);
        resize();

        document.addEventListener('keydown', (e) => {
            const keyStr = e.key.toLowerCase();
            keys[keyStr] = true;

            if (!dom.docsScreen.classList.contains('hidden')) {
                if (e.key === 'Escape') {
                    closeDocs();
                    return;
                }
                if (e.key === 'ArrowRight') {
                    sfx.uiClick();
                    showDocsTab(currentDocsTab + 1);
                    return;
                }
                if (e.key === 'ArrowLeft') {
                    sfx.uiClick();
                    showDocsTab(currentDocsTab - 1);
                    return;
                }
                if (['1', '2', '3', '4'].includes(e.key)) {
                    const idx = Number(e.key) - 1;
                    if (idx < dom.tabBtns.length) {
                        sfx.uiClick();
                        showDocsTab(idx);
                    }
                    return;
                }
            }
            if (dom.settingsScreen && !dom.settingsScreen.classList.contains('hidden') && e.key === 'Escape') {
                closeSettings();
                return;
            }
            if ((keyStr === 'm' || keyStr === 'ь') && !e.repeat) {
                toggleMute();
                return;
            }
            if ((keyStr === 'p' || keyStr === 'з') && gameState === 'game' && !gameOverFlag) {
                togglePause();
                return;
            }
            if (keyStr === 'f' || keyStr === 'а') {
                punch();
            }
            if (pickedUp && gameState === 'game' && !isPaused) {
                if (e.key === '1') {
                    if (currentWeapon === 0) {
                        weapons[0].currentVariant = (weapons[0].currentVariant + 1) % 2;
                        sfx.weaponSwitch(true);
                    } else {
                        sfx.weaponSwitch(false);
                    }
                    currentWeapon = 0;
                }
                if (e.key === '2' && currentWeapon !== 1) { currentWeapon = 1; sfx.weaponSwitch(false); }
                if (e.key === '3' && currentWeapon !== 2) { currentWeapon = 2; sfx.weaponSwitch(false); }
                if (e.key === '4' && currentWeapon !== 3) { currentWeapon = 3; sfx.weaponSwitch(false); }
            }
            if (e.key === 'Escape' && gameOverFlag) {
                returnToMenu();
            }
        });

        document.addEventListener('keyup', (e) => {
            keys[e.key.toLowerCase()] = false;
        });

        window.addEventListener('blur', () => {
            mouse.pressed = false;
            Object.keys(keys).forEach((k) => { keys[k] = false; });
        });

        document.addEventListener('mousemove', (e) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
        });

        document.addEventListener('mousedown', (e) => {
            if (e.target.closest('button') || e.target.closest('#docs-screen') || e.target.closest('#settings-screen')) return;
            if (e.button === 0 && gameState === 'game' && !isPaused) mouse.pressed = true;
            if (
                e.button === 2 &&
                gameState === 'game' &&
                !isPaused &&
                pickedUp &&
                currentWeapon === 0 &&
                weapons[0].currentVariant === 1
            ) {
                tryThrowCoin(Date.now());
            }
        });

        document.addEventListener('mouseup', (e) => {
            if (e.button === 0) mouse.pressed = false;
        });

        document.addEventListener('contextmenu', (e) => e.preventDefault());

        // Привязка кнопок
        dom.startBtn.addEventListener('click', startGameFromMenu);
        dom.docsBtn.addEventListener('click', openDocs);
        dom.docsCloseBtn.addEventListener('click', closeDocs);
        if (dom.settingsBtn) dom.settingsBtn.addEventListener('click', openSettings);
        if (dom.settingsCloseBtn) dom.settingsCloseBtn.addEventListener('click', closeSettings);
        if (dom.volumeSlider) {
            dom.volumeSlider.addEventListener('input', (e) => {
                setVolume(Number(e.target.value), false);
            });
            dom.volumeSlider.addEventListener('change', (e) => {
                setVolume(Number(e.target.value), true);
            });
        }
        if (dom.scanlinesToggleBtn) {
            dom.scanlinesToggleBtn.addEventListener('click', toggleScanlines);
        }
        dom.restartBtn.addEventListener('click', restartGame);
        if (dom.soundToggleBtn) {
            dom.soundToggleBtn.addEventListener('click', toggleMute);
        }

        dom.tabBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                sfx.uiClick();
                showDocsTab(Number(btn.dataset.tab));
            });
        });

        dom.weaponSlots.forEach((slot) => {
            slot.addEventListener('click', () => {
                if (!pickedUp || gameState !== 'game' || isPaused) return;
                const id = Number(slot.dataset.weapon);
                if (id === 0 && currentWeapon === 0) {
                    weapons[0].currentVariant = (weapons[0].currentVariant + 1) % 2;
                    sfx.weaponSwitch(true);
                } else if (id !== currentWeapon) {
                    sfx.weaponSwitch(false);
                }
                currentWeapon = id;
            });
        });
        window.addEventListener('pagehide', () => {
            if (gameState === 'game' && pickedUp) commitRecords(score, wave);
        });
    }

    initControls();
    updateSettingsUI();
    applyScanlinesVisibility(false);
    renderMenuRecords();
    dom.mainMenu.classList.remove('hidden');
})();