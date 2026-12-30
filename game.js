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
        healthText: document.getElementById('health-text'),
        scoreValue: document.getElementById('score-value'),
        waveValue: document.getElementById('wave-value'),
        styleMeter: document.getElementById('style-meter'),
        styleTitle: document.getElementById('style-title'),
        styleRankText: document.getElementById('style-rank-text'),
        styleBarFill: document.getElementById('style-bar-fill'),
        styleLogBox: document.getElementById('style-log-box'),
        weaponInfo: document.getElementById('weapon-info'),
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
        soundToggleBtn: document.getElementById('sound-toggle-btn'),
        lowHpVignette: document.getElementById('low-hp-vignette'),
        scanlines: document.querySelector('.scanlines')
    };

    /* ==================== КОНСТАНТЫ И КОНФИГ ==================== */
    const MAX_PARTICLES = 420;
    const PUNCH_COOLDOWN = 320;
    const PUNCH_DURATION = 160;
    const PUNCH_RADIUS = 135;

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
    let animationFrameId = null;
    let lastFrameTime = 0;

    const player = {
        x: 0, y: 0,
        radius: 32,
        speed: 9.2,
        health: 280,
        maxHealth: 280,
        angle: 0,
        invincible: 0
    };

    const hook = {
        active: false,
        x: 0, y: 0,
        vx: 0, vy: 0,
        speed: 50,
        state: 'idle',
        target: null,
        cooldownEnd: 0,
        cooldownDuration: 500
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
    let requiredKills = 7;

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

    /* ==================== ЗВУК (Web Audio API) И ВСПОМОГАТЕЛЬНЫЙ СОК ==================== */
    const MUTE_STORAGE_KEY = 'v1_hellcleaner_muted_v1';
    const MAX_FLOATING_TEXTS = 24;
    let floatingTexts = [];

    let soundMuted = false;
    try {
        soundMuted = window.localStorage.getItem(MUTE_STORAGE_KEY) === '1';
    } catch (_err) {
        soundMuted = false;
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
                masterGain.gain.value = soundMuted ? 0 : 0.42;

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

    function updateSoundButton() {
        if (!dom.soundToggleBtn) return;
        dom.soundToggleBtn.classList.toggle('muted', soundMuted);
        dom.soundToggleBtn.setAttribute('aria-pressed', soundMuted ? 'true' : 'false');
        const label = dom.soundToggleBtn.querySelector('.sound-toggle-label');
        if (label) label.textContent = soundMuted ? 'ЗВУК: ВЫКЛ' : 'ЗВУК: ВКЛ';
    }

    function toggleMute() {
        soundMuted = !soundMuted;
        try {
            window.localStorage.setItem(MUTE_STORAGE_KEY, soundMuted ? '1' : '0');
        } catch (_err) {
            // Игнорируем ошибку, если хранилище недоступно
        }
        if (masterGain && audioCtx) {
            masterGain.gain.setTargetAtTime(soundMuted ? 0 : 0.42, audioCtx.currentTime, 0.015);
        }
        updateSoundButton();
        if (!soundMuted) {
            ensureAudio();
            sfx.uiClick();
        }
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
        coinRicochet() {
            playTone(2460, 2980, 0.16, 'sine', 0.26);
            playTone(3690, 4200, 0.22, 'sine', 0.14, 0.02);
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
    let bgRadialGrad = null;
    let punchGrad = null;
    const hudCache = {
        pickedUp: null,
        rankName: '',
        stylePct: -1,
        hpPct: -1,
        hpText: '',
        scoreText: '',
        waveText: '',
        weapon: -1,
        variant: -1,
        hookPct: -1,
        hookReady: null,
        railPct: -1,
        railReady: null,
        lowHpOp: -1
    };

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

    function buildGradients() {
        if (WIDTH > 0 && HEIGHT > 0) {
            bgRadialGrad = ctx.createRadialGradient(WIDTH / 2, HEIGHT / 2, 70, WIDTH / 2, HEIGHT / 2, Math.max(WIDTH, HEIGHT));
            bgRadialGrad.addColorStop(0, 'rgba(255, 55, 0, 0.22)');
            bgRadialGrad.addColorStop(1, 'rgba(90, 0, 0, 0.55)');
        }
        if (!punchGrad) {
            punchGrad = ctx.createRadialGradient(0, 0, 15, 0, 0, 125);
            punchGrad.addColorStop(0, 'rgba(51, 204, 255, 0.75)');
            punchGrad.addColorStop(0.4, 'rgba(0, 170, 255, 0.42)');
            punchGrad.addColorStop(1, 'rgba(0, 50, 150, 0)');
        }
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
        if (dom.lowHpVignette) dom.lowHpVignette.style.opacity = '0';
        hudCache.lowHpOp = -1;
        if (dom.scanlines) dom.scanlines.style.display = 'block';

        ctx.clearRect(0, 0, WIDTH, HEIGHT);
    }

    function resetGame() {
        clearCreditTimer();
        player.x = WIDTH * 0.22;
        player.y = HEIGHT * 0.65;
        player.health = player.maxHealth;
        player.angle = 0;
        player.invincible = 0;

        pedestalX = WIDTH * 0.72;
        pedestalY = HEIGHT * 0.48;
        pickedUp = false;

        weapons = createWeapons();
        currentWeapon = 0;

        bullets = [];
        enemies = [];
        particles = [];
        powerups = [];
        spawnIndicators = [];
        enemyBullets = [];
        coins = [];
        bloodDrops = [];
        floatingTexts = [];

        hook.active = false;
        hook.state = 'idle';
        hook.target = null;
        hook.cooldownEnd = 0;

        score = 0;
        wave = 1;
        killsThisWave = 0;
        requiredKills = 7;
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

        dom.healthFill.style.width = '100%';
        dom.healthText.textContent = `${player.maxHealth} / ${player.maxHealth}`;
        dom.scoreValue.textContent = '000000';
        dom.waveValue.textContent = '01';

        hudCache.pickedUp = null;
        hudCache.rankName = '';
        hudCache.stylePct = -1;
        hudCache.hpPct = -1;
        hudCache.hpText = '';
        hudCache.scoreText = '';
        hudCache.waveText = '';
        hudCache.weapon = -1;
        hudCache.variant = -1;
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
            });
            if (hook.cooldownEnd) hook.cooldownEnd += pauseDuration;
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

        // 1. Парирование вражеских снарядов
        for (let i = enemyBullets.length - 1; i >= 0; i--) {
            const b = enemyBullets[i];
            if (Math.hypot(b.x - player.x, b.y - player.y) <= PUNCH_RADIUS) {
                if (angleDiff(Math.atan2(b.y - player.y, b.x - player.x), player.angle) < 1.45) {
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

                    enemyBullets.splice(i, 1);
                    player.health = Math.min(player.maxHealth, player.health + 100);
                    screenShake = 22;
                    addStylePoints(500, 'PARRY');
                    freezeFrames = 7;
                    flashActive = 12;
                    sfx.parry(false);
                    spawnFloatingText((b.x + player.x) * 0.5, (b.y + player.y) * 0.5 - 26, 'PARRY!', '#ffffff', 22, 56);

                    createParticles(b.x, b.y, 40, '#ffffff', 5, 14, 4, 16, 15, 30);
                    createParticles(b.x, b.y, 25, '#ffff00', 3, 10, 6, 20, 10, 25);
                }
            }
        }

        // 2. Парирование монеты
        if (!parried) {
            for (let i = coins.length - 1; i >= 0; i--) {
                const c = coins[i];
                if (Math.hypot(c.x - player.x, c.y - player.y) <= PUNCH_RADIUS) {
                    if (angleDiff(Math.atan2(c.y - player.y, c.x - player.x), player.angle) < 1.45) {
                        parried = true;
                        coins.splice(i, 1);

                        let vx = Math.cos(player.angle) * 38;
                        let vy = Math.sin(player.angle) * 38;
                        let minDist = Infinity;
                        let targetE = null;
                        for (let e of enemies) {
                            const d = Math.hypot(e.x - c.x, e.y - c.y);
                            if (d < minDist && d < 1000) {
                                minDist = d;
                                targetE = e;
                            }
                        }
                        if (targetE) {
                            const ang = Math.atan2(targetE.y - c.y, targetE.x - c.x);
                            vx = Math.cos(ang) * 38;
                            vy = Math.sin(ang) * 38;
                        }

                        bullets.push({
                            x: c.x, y: c.y,
                            vx, vy,
                            damage: 220,
                            size: 16,
                            color: '#ffffaa',
                            life: 120,
                            trail: true,
                            piercing: true,
                            hitList: new Set(),
                            isCoinParried: true
                        });

                        addStylePoints(350, 'FISTFUL OF DOLLAR');
                        screenShake = 18;
                        freezeFrames = 5;
                        flashActive = 8;
                        sfx.parry(true);
                        spawnFloatingText(c.x, c.y - 24, 'FISTFUL!', '#ffff55', 20, 56);
                        createParticles(c.x, c.y, 30, '#ffff55', 4, 12, 4, 14, 12, 28);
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
                if (angleDiff(Math.atan2(e.y - player.y, e.x - player.x), player.angle) < 1.3) {
                    hitEnemy = true;
                    e.health -= 65;
                    e.x += Math.cos(player.angle) * 38;
                    e.y += Math.sin(player.angle) * 38;
                    spawnBlood(e.x, e.y, 6, 1.4);
                    createParticles(e.x, e.y, 14, '#00aaff', 3, 8, 3, 9, 8, 18);

                    if (e.health <= 0) {
                        enemies.splice(j, 1);
                        score += 150 + wave * 50;
                        killsThisWave++;
                        createExplosion(e.x, e.y, true);
                        spawnBlood(e.x, e.y, 22, 1.6);
                        addStylePoints(250, 'DISRESPECT');
                        spawnFloatingText(e.x, e.y - 22, 'DISRESPECT', '#33ccff', 13, 46);
                    } else {
                        addStylePoints(40, 'PUNCH');
                    }
                }
            }
        }

        if (hitEnemy && !parried) {
            screenShake = Math.max(screenShake, 6);
            sfx.punchHit();
        } else if (!parried) {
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
            player.x += (dx / len) * player.speed * dt;
            player.y += (dy / len) * player.speed * dt;
        }
        player.x = Math.max(player.radius, Math.min(WIDTH - player.radius, player.x));
        player.y = Math.max(player.radius, Math.min(HEIGHT - player.radius, player.y));
        player.angle = Math.atan2(mouse.y - player.y, mouse.x - player.x);

        // Хлыст [E]
        if (pickedUp) {
            if ((keys['e'] || keys['у']) && !hook.active && now > hook.cooldownEnd) {
                hook.active = true;
                hook.state = 'shooting';
                hook.x = player.x;
                hook.y = player.y;
                hook.target = null;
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
                        for (let i = 0; i < enemies.length; i++) {
                            const e = enemies[i];
                            if (Math.hypot(hook.x - e.x, hook.y - e.y) < e.radius + 15) {
                                hook.state = 'returning';
                                hook.target = e;
                                e.hookStun = now + 1000;
                                addStylePoints(40, 'WHIPLASHED');
                                sfx.whiplashCatch();
                                createParticles(hook.x, hook.y, 18, '#00ff00', 4, 9, 2, 12, 10, 25);
                                break;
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
                                score += 120 + wave * 45;
                                killsThisWave++;
                                createExplosion(dead.x, dead.y, true);
                                spawnBlood(dead.x, dead.y, 22, 1.8);
                                addStylePoints(dead.buffed ? 320 : 120, dead.buffed ? 'WHIPLASHED + ENRAGED DOWN' : 'WHIPLASHED');
                            }
                            hook.target = null;
                        }
                    }
                    if (dist < hook.speed * dt) {
                        hook.active = false;
                        hook.state = 'idle';
                        hook.cooldownEnd = now + hook.cooldownDuration;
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

        // Монеты Марксмана
        for (let i = coins.length - 1; i >= 0; i--) {
            const c = coins[i];
            c.x += c.vx * dt;
            c.y += c.vy * dt;
            c.vx *= Math.pow(0.98, dt);
            c.vy *= Math.pow(0.98, dt);
            c.vy += 0.22 * dt;
            c.life -= dt;
            if (c.life <= 0) {
                coins.splice(i, 1);
                continue;
            }
            if (Math.random() < 0.3 * dt) {
                createParticles(c.x, c.y, 1, '#ffffaa', 2, 4, 0, 0.5, 5, 10);
            }
        }

        // Движение пуль и рикошет от монет
        for (let i = bullets.length - 1; i >= 0; i--) {
            const b = bullets[i];
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            b.life -= dt;

            let hitCoin = false;
            for (let j = coins.length - 1; j >= 0; j--) {
                if (Math.hypot(b.x - coins[j].x, b.y - coins[j].y) < coins[j].size + b.size + 18) {
                    hitCoin = true;
                    b.damage *= 2;
                    b.color = '#ffffff';
                    b.size += 4;
                    coins.splice(j, 1);
                    createParticles(b.x, b.y, 25, '#ffffbb', 4, 12, 5, 15, 10, 30);
                    screenShake = Math.max(screenShake, 10);
                    sfx.coinRicochet();
                    spawnFloatingText(b.x, b.y - 20, '×2!', '#ffffaa', 20, 46);

                    let minDist = Infinity;
                    let targetE = null;
                    for (let e of enemies) {
                        const d = Math.hypot(e.x - b.x, e.y - b.y);
                        if (d < minDist && d < 900) {
                            minDist = d;
                            targetE = e;
                        }
                    }
                    if (targetE) {
                        const angle = Math.atan2(targetE.y - b.y, targetE.x - b.x);
                        const speed = Math.hypot(b.vx, b.vy) * 1.5;
                        b.vx = Math.cos(angle) * speed;
                        b.vy = Math.sin(angle) * speed;
                        b.life = 100;
                    }
                    break;
                }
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
            // Спавн врагов
            spawnTimer += dt;
            const spawnRate = Math.max(58, 128 - wave * 1.55);
            if (spawnTimer > spawnRate) {
                spawnTimer = 0;
                if (enemies.length < 110) {
                    const amount = 1 + Math.floor(wave / 10);
                    for (let i = 0; i < amount; i++) addSpawnIndicator();
                }
            }

            for (let i = spawnIndicators.length - 1; i >= 0; i--) {
                const ind = spawnIndicators[i];
                ind.life -= dt;
                if (ind.life <= 0) {
                    const scale = 1 + (wave - 1) * 0.08;
                    let enemyType = 'melee';
                    const randVal = Math.random();
                    if (wave >= 3) {
                        if (randVal < 0.35) enemyType = 'ranged';
                        else if (randVal < 0.62) enemyType = 'schism';
                    } else if (wave >= 2) {
                        if (randVal < 0.38) enemyType = 'ranged';
                    }

                    const buffChance = Math.min(0.78, 0.06 + (wave - 1) * 0.037);
                    const isBuffed = Math.random() < buffChance;
                    let eRadius, eSpeed, eHealth, eDamage;

                    if (enemyType === 'melee') {
                        eRadius = 24 * scale;
                        eSpeed = 2.45 + wave * 0.21;
                        eHealth = 19 + Math.floor(wave * 3.7);
                        eDamage = 8 + Math.floor(wave * 0.7);
                    } else if (enemyType === 'ranged') {
                        eRadius = 22 * scale;
                        eSpeed = 1.8 + wave * 0.17;
                        eHealth = 33 + Math.floor(wave * 5.4);
                        eDamage = 10 + Math.floor(wave * 0.85);
                    } else {
                        eRadius = 27 * scale;
                        eSpeed = 1.95 + wave * 0.14;
                        eHealth = 48 + Math.floor(wave * 5.8);
                        eDamage = 12 + Math.floor(wave * 0.8);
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
                        damage: eDamage,
                        angle: 0,
                        type: enemyType,
                        buffed: isBuffed,
                        lastShot: now - 1800,
                        hookStun: 0
                    });
                    spawnIndicators.splice(i, 1);
                    createParticles(ind.x, ind.y, 28, '#ff4400', 6, 18, 2, 9, 15, 35);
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

                if (e.type === 'ranged' || e.type === 'schism') {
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

                    const shootInterval = e.type === 'schism' ? 1400 : 1250;
                    if (now - e.lastShot > shootInterval && (!e.hookStun || e.hookStun < now)) {
                        e.lastShot = now;
                        if (e.type === 'ranged') {
                            const bSpeed = 9.2;
                            const ebAngle = e.angle + (Math.random() - 0.5) * 0.18;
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
                            const bSpeed = 8.4;
                            const angles = [e.angle - 0.28, e.angle, e.angle + 0.28];
                            angles.forEach((ang) => {
                                enemyBullets.push({
                                    x: e.x + Math.cos(ang) * (e.radius * 0.9),
                                    y: e.y + Math.sin(ang) * (e.radius * 0.9),
                                    vx: Math.cos(ang) * bSpeed,
                                    vy: Math.sin(ang) * bSpeed,
                                    damage: Math.floor(13 + wave * 1.3),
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
                        player.health -= e.damage;
                        player.invincible = 55;
                        sfx.playerHit();
                        createExplosion(e.x, e.y);
                        player.x += (edx / dist) * 20;
                        player.y += (edy / dist) * 20;
                        if (player.health <= 0) endGame();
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

                        if (e.health <= 0) {
                            enemies.splice(j, 1);
                            score += 120 + wave * 45;
                            killsThisWave++;
                            createExplosion(e.x, e.y, true);
                            spawnBlood(e.x, e.y, 22, 1.8);

                            if (now - lastKillTime < 900) streakKills++;
                            else streakKills = 1;
                            lastKillTime = now;

                            let killReason = 'KILL';
                            let killStyle = 120;
                            if (streakKills === 2) { killReason = 'DOUBLE KILL'; killStyle = 220; }
                            else if (streakKills === 3) { killReason = 'TRIPLE KILL'; killStyle = 350; }
                            else if (streakKills > 3) { killReason = 'MULTIKILL'; killStyle = 500; }

                            if (currentWeapon === 3) {
                                killReason = 'CONDUCTOR';
                                killStyle += 150;
                            } else if (b.isCoinParried || b.isParried) {
                                killReason = 'CHARGE PARRIED';
                                killStyle += 300;
                            } else if (currentWeapon === 1 && Math.hypot(e.x - player.x, e.y - player.y) < 75) {
                                killReason = 'PROJECTILE BOOST';
                                killStyle += 180;
                            }

                            if (e.buffed) {
                                killReason += ' + ENRAGED DOWN';
                                killStyle += 200;
                            }
                            addStylePoints(killStyle, killReason);
                        }

                        if (!b.piercing) {
                            removeBullet = true;
                            break;
                        }
                    }
                }

                if (removeBullet) bullets.splice(i, 1);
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
                    player.health -= b.damage;
                    player.invincible = 42;
                    sfx.playerHit();
                    createParticles(b.x, b.y, 16, '#ff2266', 4, 11, 2, 9, 10, 25);
                    enemyBullets.splice(i, 1);
                    if (player.health <= 0) endGame();
                }
            }

            // Следующая волна
            if (killsThisWave >= requiredKills) {
                wave++;
                killsThisWave = 0;
                requiredKills = Math.floor(5 + wave * 3.8);
                commitRecords(score, wave);
                sfx.waveUp();
                spawnFloatingText(player.x, player.y - player.radius - 26, `ВОЛНА ${String(wave).padStart(2, '0')}`, '#ffff00', 22, 68);
                for (let i = 0; i < 3; i++) addSpawnIndicator();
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
                    if (player.health < player.maxHealth) {
                        player.health = Math.min(player.maxHealth, player.health + 2.5);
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
                player.health = Math.min(player.maxHealth, player.health + 75);
                powerups.splice(i, 1);
                sfx.pickup();
                spawnFloatingText(p.x, p.y - 20, '+75 HP', '#00ff88', 16, 48);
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
        const hpText = `${Math.floor(player.health)} / ${player.maxHealth}`;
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

    /* ==================== ОТРИСОВКА (100% ОРИГИНАЛЬНЫЙ ПИКСЕЛЬНЫЙ ВИЗУАЛ, КЭШИРОВАННОЕ СВЕЧЕНИЕ) ==================== */
    function drawPedestal() {
        drawGlow(pedestalX, pedestalY - 24, pickedUp ? 110 : 190, '#ffff00', pickedUp ? 0.32 : 0.58);
        ctx.save();
        ctx.translate(pedestalX, pedestalY);
        ctx.fillStyle = '#663300';
        ctx.fillRect(-45, 35, 90, 30);
        ctx.fillStyle = '#aa5500';
        ctx.fillRect(-22, -45, 44, 80);
        ctx.fillStyle = '#ddaa00';
        ctx.fillRect(-52, -62, 104, 22);
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = '#ffff00';
        ctx.fillRect(-58, -68, 116, 32);
        ctx.globalAlpha = 1;

        if (!pickedUp) {
            drawGlow(0, -78, 95, '#ffff88', 0.72);
            ctx.fillStyle = '#ffff00';
            ctx.beginPath();
            ctx.arc(0, -78, 24, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#222222';
            ctx.fillRect(-18, -90, 36, 9);
            ctx.fillRect(12, -88, 12, 5);
        }
        ctx.restore();

        if (!pickedUp) {
            ctx.save();
            ctx.shadowBlur = 24;
            ctx.shadowColor = '#ffff00';
            ctx.fillStyle = '#ffff00';
            ctx.font = 'bold 19px "Press Start 2P"';
            ctx.textAlign = 'center';
            ctx.fillText('РЕВОЛЬВЕР V1', pedestalX, pedestalY - 125);
            ctx.restore();
        }
    }

    function draw() {
        if (gameState !== 'game') return;
        const now = Date.now();

        ctx.save();
        if (screenShake > 0.6) {
            ctx.translate(Math.random() * screenShake - screenShake / 2, Math.random() * screenShake - screenShake / 2);
            screenShake *= 0.83;
        }

        let baseColor = pickedUp ? '#140000' : '#050000';
        if (pickedUp) {
            const pulse = Math.sin(now / 1500) * 10 + 22;
            baseColor = `rgb(${Math.floor(pulse)}, ${Math.floor(pulse * 0.35)}, 2)`;
        }
        ctx.fillStyle = baseColor;
        ctx.fillRect(0, 0, WIDTH, HEIGHT);

        if (pickedUp && bgRadialGrad) {
            ctx.fillStyle = bgRadialGrad;
            ctx.fillRect(0, 0, WIDTH, HEIGHT);
        }

        drawPedestal();

        if (pickedUp) {
            for (const ind of spawnIndicators) {
                const progress = ind.life / ind.maxLife;
                const pulse = 28 + Math.sin(now / 60) * 13;
                ctx.globalAlpha = progress * 0.9;
                drawGlow(ind.x, ind.y, 78, '#ff2200', 0.68);
                ctx.strokeStyle = '#ff4400';
                ctx.lineWidth = 10 * progress;
                ctx.beginPath();
                ctx.arc(ind.x, ind.y, pulse, 0, Math.PI * 2);
                ctx.stroke();
                drawGlow(ind.x, ind.y, 38, '#ffff00', 0.55);
                ctx.fillStyle = '#ff0000';
                ctx.beginPath();
                ctx.arc(ind.x, ind.y, 15, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;
        }

        // V1 (с кэшированным свечением)
        drawGlow(player.x, player.y, 76, '#00ffff', pickedUp ? 0.45 : 0.25);
        ctx.save();
        ctx.translate(player.x, player.y);
        ctx.rotate(player.angle);
        ctx.globalAlpha = pickedUp ? 0.45 : 0.22;
        ctx.fillStyle = '#00aaff';
        ctx.fillRect(-33, -24, 66, 48);
        ctx.globalAlpha = pickedUp ? 1 : 0.55;
        ctx.fillStyle = '#00aaff';
        ctx.fillRect(-28, -20, 56, 40);
        ctx.fillStyle = '#ff4400';
        ctx.beginPath();
        ctx.arc(20, 0, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#222222';
        ctx.fillRect(18, -7, 38, 14);
        ctx.fillStyle = '#111111';
        ctx.fillRect(-33, -27, 16, 12);
        ctx.fillRect(-33, 15, 16, 12);
        ctx.strokeStyle = '#00ffff';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-25, -14);
        ctx.lineTo(15, -14);
        ctx.moveTo(-25, 14);
        ctx.lineTo(15, 14);
        ctx.stroke();
        ctx.fillStyle = '#115511';
        ctx.fillRect(-10, -32, 18, 14);
        ctx.restore();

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
            ctx.restore();
        }

        // Капли крови (батчами, без shadowBlur на каждую каплю)
        if (bloodDrops.length > 0) {
            ctx.fillStyle = '#cc0000';
            for (const b of bloodDrops) {
                if (b.onFloor) {
                    drawGlow(b.x, b.y, b.size * 2.4, '#ff1111', 0.2);
                    ctx.beginPath();
                    ctx.ellipse(b.x, b.y, b.size * 1.6, b.size * 0.72, 0, 0, Math.PI * 2);
                    ctx.fill();
                } else {
                    drawGlow(b.x, b.y, b.size * 3.1, '#ff1111', 0.38);
                    ctx.beginPath();
                    ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
                    ctx.fill();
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

                if (e.type === 'ranged') {
                    bodyColor = e.buffed ? '#6622aa' : '#441188';
                    eyeColor = e.buffed ? '#ff2244' : '#00ffff';
                    shadowColor = e.buffed ? '#ff00aa' : '#00ffff';
                } else if (e.type === 'schism') {
                    bodyColor = e.buffed ? '#cc00cc' : '#880088';
                    eyeColor = e.buffed ? '#ffdd00' : '#ffaaff';
                    shadowColor = e.buffed ? '#ff00ff' : '#aa00aa';
                }

                drawGlow(e.x, e.y, e.radius * 2.15, shadowColor, e.buffed ? 0.56 : 0.42);

                ctx.save();
                ctx.translate(e.x, e.y);
                ctx.rotate(e.angle + wobble);

                if (e.type === 'schism') {
                    ctx.fillStyle = bodyColor;
                    ctx.beginPath();
                    ctx.arc(-e.radius * 0.45, -e.radius * 0.2, e.radius * 0.7, 0, Math.PI * 2);
                    ctx.arc(e.radius * 0.45, -e.radius * 0.2, e.radius * 0.7, 0, Math.PI * 2);
                    ctx.arc(0, e.radius * 0.2, e.radius * 0.9, 0, Math.PI * 2);
                    ctx.fill();

                    ctx.fillStyle = eyeColor;
                    ctx.fillRect(-e.radius * 0.7, -e.radius * 0.35, 6, 6);
                    ctx.fillRect(-e.radius * 0.25, -e.radius * 0.35, 6, 6);
                    ctx.fillRect(e.radius * 0.25, -e.radius * 0.35, 6, 6);
                    ctx.fillRect(e.radius * 0.7, -e.radius * 0.35, 6, 6);

                    ctx.fillStyle = '#222222';
                    ctx.fillRect(-e.radius * 0.6, -e.radius * 0.7, 10, 10);
                    ctx.fillRect(e.radius * 0.3, -e.radius * 0.7, 10, 10);
                } else {
                    ctx.fillStyle = bodyColor;
                    ctx.beginPath();
                    ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = e.buffed ? '#ffcc22' : '#ffdd00';
                    ctx.beginPath();
                    ctx.moveTo(-e.radius * 0.7, -e.radius * 0.6);
                    ctx.lineTo(-e.radius * 1.35, -e.radius * 1.45);
                    ctx.lineTo(-e.radius * 0.4, -e.radius * 0.9);
                    ctx.moveTo(e.radius * 0.7, -e.radius * 0.6);
                    ctx.lineTo(e.radius * 1.35, -e.radius * 1.45);
                    ctx.lineTo(e.radius * 0.4, -e.radius * 0.9);
                    ctx.fill();
                    ctx.fillStyle = eyeColor;
                    ctx.fillRect(-e.radius * 0.48, -9, 8, 8);
                    ctx.fillRect(e.radius * 0.32, -9, 8, 8);
                    if (e.type === 'ranged') {
                        ctx.fillStyle = e.buffed ? '#ff77dd' : '#00bbff';
                        ctx.fillRect(e.radius * 0.55, -8, 26, 15);
                    }
                }

                if (e.buffed) {
                    ctx.globalAlpha = 0.5;
                    ctx.fillStyle = '#ffff00';
                    ctx.fillRect(-e.radius * 0.65, -e.radius * 0.75, e.radius * 1.3, 7);
                    ctx.globalAlpha = 1;
                }
                ctx.restore();
            }

            // Пули игрока
            for (const b of bullets) {
                drawGlow(b.x, b.y, b.piercing ? b.size * 5.2 : b.size * 3.1, b.color, 0.5);
                if (b.piercing) {
                    ctx.save();
                    ctx.translate(b.x, b.y);
                    ctx.rotate(Math.atan2(b.vy, b.vx));
                    ctx.fillStyle = b.color;
                    ctx.fillRect(-45, -b.size, 90, b.size * 2);
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(-35, -b.size / 2, 70, b.size);
                    ctx.restore();
                } else {
                    ctx.fillStyle = b.color;
                    ctx.beginPath();
                    ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            // Пули врагов
            for (const b of enemyBullets) {
                drawGlow(b.x, b.y, b.size * 3.1, b.color, 0.55);
                ctx.fillStyle = b.color;
                ctx.beginPath();
                ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
                ctx.fill();
            }

            // Монеты
            const coinAngle = now / 50;
            for (const c of coins) {
                drawGlow(c.x, c.y, c.size * 3, '#ffffaa', 0.52);
                ctx.save();
                ctx.translate(c.x, c.y);
                ctx.rotate(coinAngle);
                ctx.fillStyle = '#ffff55';
                ctx.beginPath();
                ctx.ellipse(0, 0, c.size, c.size * 0.4, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
        }

        // Частицы (без shadowBlur, прямой fillRect)
        for (const p of particles) {
            ctx.globalAlpha = p.alpha * 0.92;
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        }
        ctx.globalAlpha = 1;

        // Паверапы
        if (pickedUp) {
            for (const p of powerups) {
                const pulse = Math.sin(now / 75) * 5 + 17;
                drawGlow(p.x, p.y, 58, '#00ff88', 0.58);
                ctx.fillStyle = '#00ff88';
                ctx.beginPath();
                ctx.arc(p.x, p.y, pulse, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#ffff00';
                ctx.font = 'bold 23px "Press Start 2P"';
                ctx.textAlign = 'center';
                ctx.fillText('♥', p.x, p.y + 9);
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

        if (!pickedUp) {
            ctx.globalAlpha = 0.72;
            ctx.fillStyle = '#000000';
            ctx.fillRect(0, 0, WIDTH, HEIGHT);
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
    function showDocsTab(tabIndex) {
        dom.tabContents.forEach((c, i) => c.classList.toggle('active', i === tabIndex));
        dom.tabBtns.forEach((btn, i) => btn.classList.toggle('active', i === tabIndex));
        if (dom.docsScroll) dom.docsScroll.scrollTop = 0;
    }

    function openDocs() {
        sfx.uiClick();
        if (docsFadeTimeout !== null) clearTimeout(docsFadeTimeout);
        dom.mainMenu.style.transition = 'opacity 0.35s ease-out';
        dom.mainMenu.style.opacity = '0';
        if (dom.scanlines) dom.scanlines.style.display = 'none';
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
        if (dom.scanlines) dom.scanlines.style.display = 'block';
        docsFadeTimeout = setTimeout(() => {
            docsFadeTimeout = null;
            dom.docsScreen.classList.add('hidden');
            dom.docsScreen.style.transition = '';
            dom.docsScreen.style.opacity = '1';
            dom.mainMenu.classList.remove('hidden');
            dom.mainMenu.style.opacity = '1';
        }, 350);
    }

    /* ==================== УПРАВЛЕНИЕ И ИНИЦИАЛИЗАЦИЯ ==================== */
    function initControls() {
        window.addEventListener('resize', resize);
        resize();

        document.addEventListener('keydown', (e) => {
            const keyStr = e.key.toLowerCase();
            keys[keyStr] = true;

            if (!dom.docsScreen.classList.contains('hidden') && e.key === 'Escape') {
                closeDocs();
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
            if (e.target.closest('button') || e.target.closest('#docs-screen')) return;
            if (e.button === 0 && gameState === 'game' && !isPaused) mouse.pressed = true;
            if (
                e.button === 2 &&
                gameState === 'game' &&
                !isPaused &&
                pickedUp &&
                currentWeapon === 0 &&
                weapons[0].currentVariant === 1 &&
                Date.now() - (weapons[0].lastCoin || 0) > 800
            ) {
                weapons[0].lastCoin = Date.now();
                sfx.coinThrow();
                const cx = player.x + Math.cos(player.angle) * 45;
                const cy = player.y + Math.sin(player.angle) * 45;
                coins.push({
                    x: cx, y: cy,
                    vx: Math.cos(player.angle) * 16,
                    vy: Math.sin(player.angle) * 16,
                    life: 50,
                    maxLife: 50,
                    size: 8
                });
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
    updateSoundButton();
    renderMenuRecords();
    dom.mainMenu.classList.remove('hidden');
})();