// === JS остался абсолютно без изменений, чтобы сохранить логику игры ===
        const canvas = document.getElementById('canvas')
        const ctx = canvas.getContext('2d', { alpha: true })
        
        let WIDTH = 0
        let HEIGHT = 0

// ============================================================================
// ПАТЧ-ФИКС: ГЛОБАЛЬНЫЕ СИСТЕМНЫЕ ПЕРЕМЕННЫЕ
// ============================================================================
// Хранилище всех таймеров интро, чтобы мы могли убить их при пропуске
let introTimeouts = []; 
// ID текущего кадра анимации, чтобы предотвратить эффект "скорость x100"
let animationFrameId = null; 
        
        function resize() {
            WIDTH = window.innerWidth
            HEIGHT = window.innerHeight
            canvas.width = WIDTH
            canvas.height = HEIGHT
        }
        
        let player = {
            x: 0, y: 0, radius: 32, speed: 9.2, health: 280, maxHealth: 280, angle: 0, invincible: 0
        }
        
        let hook = { active: false, x: 0, y: 0, vx: 0, vy: 0, speed: 50, state: 'idle', target: null, cooldownEnd: 0, cooldownDuration: 500 };
        
        let pedestalX = 0, pedestalY = 0, pickedUp = false
        
        let weapons =[
            { id: 0, name: "РЕВОЛЬВЕР", color: "#ffff00", damage: 48, speed: 23, fireRate: 195, count: 1, spread: 0.05, size: 12, lastFired: 0, trail: true,
              variants: [{name: "БАЗОВЫЙ", damage: 48}, {name: "МАРКСМАН", damage: 32}], currentVariant: 0 },
            { id: 1, name: "ДРОБОВИК", color: "#ff4400", damage: 26, speed: 17, fireRate: 480, count: 8, spread: 0.15, size: 8, lastFired: 0, trail: false },
            { id: 2, name: "ГВОЗДЕМЁТ", color: "#00ffff", damage: 14, speed: 26, fireRate: 38, count: 1, spread: 0.22, size: 9, lastFired: 0, trail: true },
            { id: 3, name: "РЕЙЛГАН", color: "#0088ff", damage: 200, speed: 75, fireRate: 12000, count: 1, spread: 0, size: 8.1, lastFired: -12000, trail: true, piercing: true }
        ]
        
        let currentWeapon = 0
        let bullets = [], enemies = [], particles =[], powerups = [], spawnIndicators = [], enemyBullets =[], coins = []
        let keys = {}, mouse = { x: 0, y: 0, pressed: false }
        
        // Переменные для глобального обновления (Стиль, Кровь, Парирование, Кулак, Стоп-кадр)
        let bloodDrops = []
        let freezeFrames = 0
        let flashActive = 0
        let stylePoints = 0
        let styleLog = []
        let loggedStyleId = 0
        let lastKillTime = 0
        let streakKills = 0
        
        let punchActive = 0
        let punchCooldownEnd = 0
        let punchVisualAngle = 0
        const PUNCH_COOLDOWN = 320
        
        const STYLE_RANKS = [
            { name: "D", title: "DESTRUCTIVE", color: "#888888", min: 0, max: 1000 },
            { name: "C", title: "CHAOTIC", color: "#00ff00", min: 1000, max: 2000 },
            { name: "B", title: "BRUTAL", color: "#0088ff", min: 2000, max: 3500 },
            { name: "A", title: "ANARCHIC", color: "#ffff00", min: 3500, max: 5000 },
            { name: "S", title: "SUPREME", color: "#ff8800", min: 5000, max: 7000 },
            { name: "SS", title: "SSADISTIC", color: "#ff2222", min: 7000, max: 9500 },
            { name: "SSS", title: "SSSHIELDBREAKER", color: "#ff00ff", min: 9500, max: 12500 },
            { name: "ULTRAKILL", title: "ULTRAKILL", color: "#ffff00", min: 12500, max: 999999 }
        ]
        
        let score = 0, wave = 1, killsThisWave = 0, requiredKills = 7
        let gameRunning = false, gameOverFlag = false, gameState = 'menu'
        let isPaused = false, pauseStartTime = 0
        let lastTime = 0, spawnTimer = 0, screenShake = 0
        const MAX_PARTICLES = 420
        
        function createParticles(x, y, count, color, sizeMin, sizeMax, speedMin, speedMax, lifeMin, lifeMax, gravity = 0) {
            for (let i = 0; i < count; i++) {
                if (particles.length >= MAX_PARTICLES) break
                const angle = Math.random() * Math.PI * 2
                const speed = speedMin + Math.random() * (speedMax - speedMin)
                particles.push({
                    x: x, y: y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
                    life: lifeMin + Math.random() * (lifeMax - lifeMin), maxLife: lifeMax,
                    size: sizeMin + Math.random() * (sizeMax - sizeMin), color: color, gravity: gravity, alpha: 1
                })
            }
            if (particles.length > MAX_PARTICLES) particles.splice(0, particles.length - MAX_PARTICLES)
        }
        
        function createExplosion(x, y, big = false) {
            const count = big ? 90 : 45; const power = big ? 18 : 10
            createParticles(x, y, count, '#ff4400', 7, 18, 4, power, 25, 60)
            createParticles(x, y, Math.floor(count / 1.6), '#ffff00', 3, 14, 7, power + 8, 18, 42)
            createParticles(x, y, 25, '#550000', 9, 26, 1, 5, 40, 90, 0.22)
            createParticles(x, y, big ? 22 : 10, '#aa0000', 6, 15, 3, 11, 28, 65)
            screenShake = big ? 22 : 11
        }
        
        function addSpawnIndicator() {
            const side = Math.floor(Math.random() * 4)
            let ex, ey; const offset = 60 + Math.random() * 80
            if (side === 0) { ex = Math.random() * WIDTH; ey = -offset }
            else if (side === 1) { ex = WIDTH + offset; ey = Math.random() * HEIGHT }
            else if (side === 2) { ex = Math.random() * WIDTH; ey = HEIGHT + offset }
            else { ex = -offset; ey = Math.random() * HEIGHT }
            spawnIndicators.push({ x: ex, y: ey, life: 48, maxLife: 48 })
        }
        
        function drawPedestal() {
            ctx.save(); ctx.translate(pedestalX, pedestalY)
            ctx.shadowBlur = pickedUp ? 35 : 110; ctx.shadowColor = '#ffff00'
            ctx.fillStyle = '#663300'; ctx.fillRect(-45, 35, 90, 30)
            ctx.fillStyle = '#aa5500'; ctx.fillRect(-22, -45, 44, 80)
            ctx.fillStyle = '#ddaa00'; ctx.fillRect(-52, -62, 104, 22)
            ctx.shadowBlur = 160; ctx.shadowColor = '#ffff88'; ctx.globalAlpha = 0.35
            ctx.fillStyle = '#ffff00'; ctx.fillRect(-58, -68, 116, 32); ctx.globalAlpha = 1
            if (!pickedUp) {
                ctx.shadowBlur = 140; ctx.shadowColor = '#ffff88'; ctx.fillStyle = '#ffff00'
                ctx.beginPath(); ctx.arc(0, -78, 24, 0, Math.PI * 2); ctx.fill()
                ctx.shadowBlur = 0; ctx.fillStyle = '#222222'
                ctx.fillRect(-18, -90, 36, 9); ctx.fillRect(12, -88, 12, 5)
            }
            ctx.restore()
            if (!pickedUp) {
                ctx.shadowBlur = 30; ctx.shadowColor = '#ffff00'; ctx.fillStyle = '#ffff00'
                ctx.font = 'bold 19px Press Start 2P'; ctx.textAlign = 'center'
                ctx.fillText('РЕВОЛЬВЕР V1', pedestalX, pedestalY - 125)
            }
        }
        
// ============================================================================
// ФИКС БАГА №2: УМНОЕ ИНТРО С УНИЧТОЖЕНИЕМ ТАЙМЕРОВ
// ============================================================================
function startIntroSequence() {
    gameState = 'intro';
    const introScreen = document.getElementById('intro-screen');
    introScreen.style.display = 'flex';
    
    const frame1 = document.getElementById('intro-frame-1');
    const frame2 = document.getElementById('intro-frame-2');
    
    // Сбрасываем состояния на случай повторного запуска интро
    frame1.style.display = 'block';
    frame1.style.opacity = '1';
    frame2.style.display = 'none';
    frame2.style.opacity = '0';
    document.getElementById('line-1').classList.remove('visible');
    document.getElementById('line-2').classList.remove('visible');
    document.getElementById('line-3').classList.remove('visible');
    introScreen.style.opacity = '1';
    
    // Очищаем старые таймеры, если они вдруг остались
    introTimeouts.forEach(id => clearTimeout(id));
    introTimeouts = [];
    
    // Запускаем новые таймеры и СОХРАНЯЕМ ИХ ID в массив
    introTimeouts.push(setTimeout(() => document.getElementById('line-1').classList.add('visible'), 400));
    introTimeouts.push(setTimeout(() => document.getElementById('line-2').classList.add('visible'), 1800));
    introTimeouts.push(setTimeout(() => document.getElementById('line-3').classList.add('visible'), 3200));
    
    introTimeouts.push(setTimeout(() => {
        frame1.style.transition = 'opacity 1s';
        frame1.style.opacity = '0';
        introTimeouts.push(setTimeout(() => {
            frame1.style.display = 'none';
            frame2.style.display = 'flex';
            frame2.style.opacity = '1';
        }, 900));
    }, 6200));
    
    // Тот самый коварный таймер, который сбрасывал игру через 10.8 сек
    introTimeouts.push(setTimeout(() => {
        introScreen.style.transition = 'opacity 1.4s';
        introScreen.style.opacity = '0';
        introTimeouts.push(setTimeout(() => {
            introScreen.style.display = 'none';
            startGame();
        }, 1400));
    }, 10800));
    
    // Функция пропуска интро (теперь с полной зачисткой таймеров)
    const skip = (e) => {
        if (gameState === 'intro') {
            // ЖЕСТОКО УБИВАЕМ ВСЕ ФОНОВЫЕ ТАЙМЕРЫ
            introTimeouts.forEach(id => clearTimeout(id));
            introTimeouts = []; // Очищаем массив
            
            introScreen.style.display = 'none';
            document.removeEventListener('keydown', skip);
            startGame();
        }
    };
    document.addEventListener('keydown', skip);
}
        
        function startGameFromMenu() {
            const mainMenu = document.getElementById('main-menu')
            mainMenu.style.transition = 'opacity 0.9s ease-out'; mainMenu.style.opacity = '0'
            setTimeout(() => { mainMenu.style.display = 'none'; mainMenu.style.opacity = '1'; startIntroSequence() }, 900)
        }
        
// ============================================================================
// ФИКС БАГА №2 (ЧАСТЬ 2): БЕЗОПАСНЫЙ ЗАПУСК ИГРЫ
// ============================================================================
function startGame() {
    gameState = 'game';
    resetGame();
    gameRunning = true;
    lastTime = Date.now();
    
    setTimeout(() => {
        const creditEl = document.getElementById('credit');
        if(creditEl) {
            creditEl.style.animation = 'none';
            void creditEl.offsetWidth; // Trigger reflow
            creditEl.style.animation = 'creditAnim 6s forwards ease-out';
        }
    }, 2200);
    
    // ПРОВЕРКА БЕЗОПАСНОСТИ: Если цикл уже работает, убиваем его!
    // Это на 100% гарантирует, что игра никогда не ускорится в 2-100 раз.
    if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
    }
    
    // Запускаем чистый, единственный цикл
    animationFrameId = requestAnimationFrame(gameLoop);
}
        
// ============================================================================
// НОВЫЕ СИСТЕМЫ: КРОВЬ, СТИЛЬ И ПUNCH
// ============================================================================
function spawnBlood(x, y, count, force = 1) {
    for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (2 + Math.random() * 8) * force;
        bloodDrops.push({
            x: x, y: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - (1 + Math.random() * 3),
            size: 3 + Math.random() * 4,
            life: 140 + Math.random() * 100,
            maxLife: 240,
            onFloor: false,
            floorY: y + (Math.random() - 0.5) * 85
        });
    }
}

function addStylePoints(points, reason) {
    if (!pickedUp) return;
    stylePoints += points;
    
    styleLog.push({
        text: `+ ${reason}`,
        points: points,
        timer: 70,
        maxTimer: 70,
        id: loggedStyleId++
    });
    
    if (styleLog.length > 6) {
        styleLog.shift();
    }
}

function punch() {
    const now = Date.now();
    if (now < punchCooldownEnd || !pickedUp) return;
    punchCooldownEnd = now + PUNCH_COOLDOWN;
    punchActive = now + 160;
    punchVisualAngle = player.angle;
    
    createParticles(player.x + Math.cos(player.angle) * 20, player.y + Math.sin(player.angle) * 20, 10, '#33ccff', 2, 6, 2, 7, 8, 18);
    
    const punchRadius = 135;
    let parried = false;
    
    // 1. Парирование снарядов
    for (let i = enemyBullets.length - 1; i >= 0; i--) {
        const b = enemyBullets[i];
        const dist = Math.hypot(b.x - player.x, b.y - player.y);
        if (dist <= punchRadius) {
            const angleToBullet = Math.atan2(b.y - player.y, b.x - player.x);
            let diff = Math.abs(angleToBullet - player.angle);
            while (diff > Math.PI) diff = Math.PI * 2 - diff;
            
            if (diff < 1.45) {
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
                
                createParticles(b.x, b.y, 40, '#ffffff', 5, 14, 4, 16, 15, 30);
                createParticles(b.x, b.y, 25, '#ffff00', 3, 10, 6, 20, 10, 25);
            }
        }
    }
    
    // 1.5. Парирование монеты
    if (!parried) {
        for (let i = coins.length - 1; i >= 0; i--) {
            const c = coins[i];
            const dist = Math.hypot(c.x - player.x, c.y - player.y);
            if (dist <= punchRadius) {
                const angleToCoin = Math.atan2(c.y - player.y, c.x - player.x);
                let diff = Math.abs(angleToCoin - player.angle);
                while (diff > Math.PI) diff = Math.PI * 2 - diff;
                
                if (diff < 1.45) {
                    parried = true;
                    coins.splice(i, 1);
                    
                    bullets.push({
                        x: c.x, y: c.y,
                        vx: Math.cos(player.angle) * 38,
                        vy: Math.sin(player.angle) * 38,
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
                    
                    let minDist = Infinity;
                    let targetE = null;
                    for (let e of enemies) {
                        let d = Math.hypot(e.x - c.x, e.y - c.y);
                        if (d < minDist && d < 1000) { minDist = d; targetE = e; }
                    }
                    if (targetE) {
                        let angle = Math.atan2(targetE.y - c.y, targetE.x - c.x);
                        let b = bullets[bullets.length - 1];
                        b.vx = Math.cos(angle) * 38;
                        b.vy = Math.sin(angle) * 38;
                    }
                    
                    createParticles(c.x, c.y, 30, '#ffff55', 4, 12, 4, 14, 12, 28);
                    break;
                }
            }
        }
    }
    
    // 2. Нанесение урона врагам кулаком
    let hitEnemy = false;
    for (let j = enemies.length - 1; j >= 0; j--) {
        const e = enemies[j];
        const dist = Math.hypot(e.x - player.x, e.y - player.y);
        if (dist <= punchRadius) {
            const angleToEnemy = Math.atan2(e.y - player.y, e.x - player.x);
            let diff = Math.abs(angleToEnemy - player.angle);
            while (diff > Math.PI) diff = Math.PI * 2 - diff;
            
            if (diff < 1.3) {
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
                } else {
                    addStylePoints(40, 'PUNCH');
                }
            }
        }
    }
    
    if (hitEnemy && !parried) {
        screenShake = Math.max(screenShake, 6);
    }
}
        
        function resetGame() {
            player.x = WIDTH * 0.22; player.y = HEIGHT * 0.65; player.health = player.maxHealth
            score = 0; wave = 1; killsThisWave = 0; requiredKills = 7; bullets = []; enemies = []
            particles =[]; powerups = []; spawnIndicators = []; enemyBullets =[]; pickedUp = false
            gameOverFlag = false; spawnTimer = 0; currentWeapon = 0; screenShake = 0; isPaused = false
            hook.active = false; hook.state = 'idle'; hook.target = null; hook.cooldownEnd = 0;
            
            bloodDrops = [];
            freezeFrames = 0;
            flashActive = 0;
            stylePoints = 0;
            styleLog = [];
            loggedStyleId = 0;
            lastKillTime = 0;
            streakKills = 0;
            punchActive = 0;
            punchCooldownEnd = 0;
            
            const styleMeter = document.getElementById('style-meter');
            if (styleMeter) styleMeter.style.display = 'none';
            
            document.getElementById('pause-screen').style.display = 'none'
            pedestalX = WIDTH * 0.72; pedestalY = HEIGHT * 0.48
            document.getElementById('weapon-info').style.display = 'none'
            document.getElementById('health-fill').style.width = '100%'
            document.getElementById('health-text').textContent = '280 / 280'
            document.getElementById('score-value').textContent = '000000'
            document.getElementById('wave-value').textContent = '01'
        }
        
        function restartGame() {
            document.getElementById('game-over').style.display = 'none'; startGame()
        }
        
        function togglePause() {
            isPaused = !isPaused
            const pauseScreen = document.getElementById('pause-screen')
            if (isPaused) {
                pauseStartTime = Date.now(); pauseScreen.style.display = 'flex'
            } else {
                const pauseDuration = Date.now() - pauseStartTime
                weapons.forEach(w => { if (w.lastFired) w.lastFired += pauseDuration })
                enemies.forEach(e => { if (e.lastShot) e.lastShot += pauseDuration })
                pauseScreen.style.display = 'none'
            }
        }
        
        function update() {
            if (!gameRunning || gameState !== 'game') return
            let dx = 0, dy = 0; const k = keys
            if (k['w'] || k['ц']) dy -= 1; if (k['s'] || k['ы']) dy += 1
            if (k['a'] || k['ф']) dx -= 1; if (k['d'] || k['в']) dx += 1
            
            if (dx !== 0 || dy !== 0) {
                const len = Math.hypot(dx, dy); dx /= len; dy /= len
                player.x += dx * player.speed; player.y += dy * player.speed
            }
            player.x = Math.max(player.radius, Math.min(WIDTH - player.radius, player.x))
            player.y = Math.max(player.radius, Math.min(HEIGHT - player.radius, player.y))
            
            const mx = mouse.x - player.x, my = mouse.y - player.y; player.angle = Math.atan2(my, mx)
            
            if (pickedUp) {
                if ((keys['e'] || keys['у']) && !hook.active && Date.now() > hook.cooldownEnd) {
                    hook.active = true; hook.state = 'shooting'; hook.x = player.x; hook.y = player.y; hook.target = null;
                    let angle = Math.atan2(mouse.y - player.y, mouse.x - player.x);
                    hook.vx = Math.cos(angle) * hook.speed; hook.vy = Math.sin(angle) * hook.speed;
                    createParticles(player.x, player.y, 12, '#00ff00', 3, 7, 2, 8, 10, 20);
                }
                if (hook.active) {
                    if (hook.state === 'shooting') {
                        hook.x += hook.vx; hook.y += hook.vy;
                        if (hook.x < 0 || hook.x > WIDTH || hook.y < 0 || hook.y > HEIGHT) hook.state = 'returning';
                        else {
                            for (let i = 0; i < enemies.length; i++) {
                                let e = enemies[i];
                                if (Math.hypot(hook.x - e.x, hook.y - e.y) < e.radius + 15) {
                                    hook.state = 'returning'; hook.target = e; e.hookStun = Date.now() + 1000;
                                    addStylePoints(40, 'WHIPLASHED');
                                    createParticles(hook.x, hook.y, 18, '#00ff00', 4, 9, 2, 12, 10, 25);
                                    break;
                                }
                            }
                        }
                    } else if (hook.state === 'returning') {
                        let dx = player.x - hook.x; let dy = player.y - hook.y; let dist = Math.hypot(dx, dy);
                        if (hook.target && hook.target.health > 0) {
                            hook.target.health -= 0.5; // MICRO-DAMAGE!
                            spawnBlood(hook.target.x, hook.target.y, 1, 0.4);
                            createParticles(hook.target.x, hook.target.y, 1, '#ff0000', 2, 6, 1, 3, 5, 15);
                        }
                        if (dist < hook.speed) {
                            hook.active = false; hook.state = 'idle'; hook.cooldownEnd = Date.now() + hook.cooldownDuration;
                            if (hook.target) { hook.target.hookStun = Date.now() + 1000; hook.target = null; }
                        } else {
                            hook.x += (dx / dist) * hook.speed; hook.y += (dy / dist) * hook.speed;
                            if (hook.target && hook.target.health > 0) { hook.target.x = hook.x; hook.target.y = hook.y; }
                            else { hook.target = null; }
                        }
                    }
                }
            }
            
            if (pickedUp) {
                const weapon = weapons[currentWeapon]; const now = Date.now()
                if (mouse.pressed && now - weapon.lastFired > weapon.fireRate) {
                    weapon.lastFired = now; const half = (weapon.count - 1) / 2
                    let curDamage = weapon.damage;
                    if (currentWeapon === 0) curDamage = weapon.variants[weapon.currentVariant].damage;
                    
                    for (let i = 0; i < weapon.count; i++) {
                        const spread = (i - half) * weapon.spread; const angle = player.angle + spread
                        bullets.push({
                            x: player.x + Math.cos(player.angle) * 30, y: player.y + Math.sin(player.angle) * 30,
                            vx: Math.cos(angle) * weapon.speed, vy: Math.sin(angle) * weapon.speed,
                            damage: curDamage, size: weapon.size, color: weapon.color, life: 95, trail: !!weapon.trail, piercing: weapon.piercing, hitList: new Set()
                        })
                    }
                    const muzzleX = player.x + Math.cos(player.angle) * 38, muzzleY = player.y + Math.sin(player.angle) * 38
                    createParticles(muzzleX, muzzleY, 11, weapon.color, 4, 10, 2, 14, 5, 13)
                    if (weapon.id === 2) createParticles(player.x, player.y, 14, '#00ffff', 3, 9, 2, 8, 6, 15)
                    if (weapon.id === 3) { createParticles(muzzleX, muzzleY, 40, '#0088ff', 5, 20, 5, 30, 10, 35); screenShake = 20; }
                }
            }
            
            for (let i = coins.length - 1; i >= 0; i--) {
                const c = coins[i]; c.x += c.vx; c.y += c.vy; 
                c.vx *= 0.98; c.vy *= 0.98; 
                c.vy += 0.22; // ГРАВИТАЦИЯ
                c.life--;
                if (c.life <= 0) { coins.splice(i, 1); continue; }
                if (Math.random() < 0.3) createParticles(c.x, c.y, 1, '#ffffaa', 2, 4, 0, 0.5, 5, 10);
            }
            
            for (let i = bullets.length - 1; i >= 0; i--) {
                const b = bullets[i]; b.x += b.vx; b.y += b.vy; b.life--
                let hitCoin = false;
                for (let j = coins.length - 1; j >= 0; j--) {
                    if (Math.hypot(b.x - coins[j].x, b.y - coins[j].y) < coins[j].size + b.size + 18) {
                        hitCoin = true; b.damage *= 2; b.color = '#ffffff'; b.size += 4;
                        coins.splice(j, 1);
                        createParticles(b.x, b.y, 25, '#ffffbb', 4, 12, 5, 15, 10, 30);
                        screenShake = Math.max(screenShake, 10);
                        let minDist = Infinity; let targetE = null;
                        for (let e of enemies) {
                            let d = Math.hypot(e.x - b.x, e.y - b.y);
                            if (d < minDist && d < 900) { minDist = d; targetE = e; }
                        }
                        if (targetE) {
                            let angle = Math.atan2(targetE.y - b.y, targetE.x - b.x);
                            let speed = Math.hypot(b.vx, b.vy) * 1.5;
                            b.vx = Math.cos(angle) * speed; b.vy = Math.sin(angle) * speed;
                            b.life = 100;
                        }
                        break;
                    }
                }
                if (!hitCoin && (b.life <= 0 || b.x < -50 || b.x > WIDTH + 50 || b.y < -50 || b.y > HEIGHT + 50)) { bullets.splice(i, 1); continue }
                if (b.trail && Math.random() < 0.75) createParticles(b.x - b.vx * 0.65, b.y - b.vy * 0.65, 1, b.color, 3, 8, 0, 0, 7, 16)
            }
            
            if (!pickedUp) {
                const dist = Math.hypot(player.x - pedestalX, player.y - pedestalY)
                if (dist < 88) {
                    pickedUp = true; createExplosion(pedestalX, pedestalY, true)
                    createParticles(pedestalX, pedestalY, 95, '#ffff00', 13, 30, 7, 20, 35, 80)
                    document.getElementById('weapon-info').style.display = 'flex'
                    for (let i = 0; i < 5; i++) addSpawnIndicator()
                }
            }
            
            if (pickedUp) {
                spawnTimer++; const spawnRate = Math.max(58, 128 - wave * 1.55)
                if (spawnTimer > spawnRate) {
                    spawnTimer = 0; if (enemies.length < 110) {
                        const amount = 1 + Math.floor(wave / 10)
                        for (let i = 0; i < amount; i++) addSpawnIndicator()
                    }
                }
                
                for (let i = spawnIndicators.length - 1; i >= 0; i--) {
                    const ind = spawnIndicators[i]; ind.life--
                    if (ind.life <= 0) {
                        const scale = 1 + (wave - 1) * 0.08
                        
                        let enemyType = 'melee';
                        const randVal = Math.random();
                        if (wave >= 3) {
                            if (randVal < 0.35) enemyType = 'ranged';
                            else if (randVal < 0.62) enemyType = 'schism';
                        } else if (wave >= 2) {
                            if (randVal < 0.38) enemyType = 'ranged';
                        }
                        
                        const buffChance = Math.min(0.78, 0.06 + (wave - 1) * 0.037)
                        const isBuffed = Math.random() < buffChance
                        let eRadius, eSpeed, eHealth, eDamage
                        
                        if (enemyType === 'melee') {
                            eRadius = 24 * scale; eSpeed = 2.45 + wave * 0.21; eHealth = 19 + Math.floor(wave * 3.7); eDamage = 8 + Math.floor(wave * 0.7)
                        } else if (enemyType === 'ranged') {
                            eRadius = 22 * scale; eSpeed = 1.8 + wave * 0.17; eHealth = 33 + Math.floor(wave * 5.4); eDamage = 10 + Math.floor(wave * 0.85)
                        } else { // schism
                            eRadius = 27 * scale; eSpeed = 1.95 + wave * 0.14; eHealth = 48 + Math.floor(wave * 5.8); eDamage = 12 + Math.floor(wave * 0.8)
                        }
                        
                        if (isBuffed) { eHealth = Math.floor(eHealth * 2.3); eSpeed *= 1.16; eDamage = Math.floor(eDamage * 1.42); eRadius *= 1.09 }
                        
                        enemies.push({ x: ind.x, y: ind.y, radius: eRadius, speed: eSpeed, health: eHealth, damage: eDamage, angle: 0, type: enemyType, buffed: isBuffed, lastShot: Date.now() - 1800 })
                        spawnIndicators.splice(i, 1)
                        createParticles(ind.x, ind.y, 28, '#ff4400', 6, 18, 2, 9, 15, 35)
                    }
                }
                
                for (let i = enemies.length - 1; i >= 0; i--) {
                    const e = enemies[i]; const dx = player.x - e.x; const dy = player.y - e.y; const dist = Math.hypot(dx, dy) || 1
                    e.angle = Math.atan2(dy, dx)
                    
                    if (e.type === 'ranged' || e.type === 'schism') {
                        const idealMin = e.type === 'schism' ? 220 : 265;
                        const idealMax = e.type === 'schism' ? 420 : 460;
                        if (dist < idealMin) { const push = e.speed * 1.35; e.x -= (dx / dist) * push; e.y -= (dy / dist) * push }
                        else if (dist > idealMax) { const approach = e.speed * 0.65; e.x += (dx / dist) * approach; e.y += (dy / dist) * approach }
                        
                        const now = Date.now();
                        const shootInterval = e.type === 'schism' ? 1400 : 1250;
                        if (now - e.lastShot > shootInterval && (!e.hookStun || e.hookStun < now)) {
                            e.lastShot = now;
                            if (e.type === 'ranged') {
                                const bSpeed = 9.2; const spread = (Math.random() - 0.5) * 0.18; const ebAngle = e.angle + spread
                                enemyBullets.push({ x: e.x + Math.cos(ebAngle) * (e.radius * 0.9), y: e.y + Math.sin(ebAngle) * (e.radius * 0.9), vx: Math.cos(ebAngle) * bSpeed, vy: Math.sin(ebAngle) * bSpeed, damage: Math.floor(16 + wave * 1.6), size: 10, color: '#11ffee', life: 115 })
                                createParticles(e.x + Math.cos(e.angle) * e.radius * 0.9, e.y + Math.sin(e.angle) * e.radius * 0.9, 7, '#11ffee', 3, 8, 2, 6, 7, 16)
                            } else {
                                // Шизм стреляет веером по 3 шарам
                                const bSpeed = 8.4;
                                const angles = [e.angle - 0.28, e.angle, e.angle + 0.28];
                                angles.forEach(ang => {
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
                                createParticles(e.x + Math.cos(e.angle) * e.radius * 0.9, e.y + Math.sin(e.angle) * e.radius * 0.9, 12, '#ff22ff', 3, 9, 2, 7, 8, 18)
                            }
                        }
                    } else { e.x += (dx / dist) * e.speed; e.y += (dy / dist) * e.speed }
                    
                    if (dist < player.radius + e.radius && player.invincible <= 0) {
                        if (!e.hookStun || e.hookStun < Date.now()) {
                            player.health -= e.damage; player.invincible = 55; createExplosion(e.x, e.y)
                            player.x += (dx / dist) * 20; player.y += (dy / dist) * 20
                            if (player.health <= 0) endGame()
                        }
                    }
                }
                
                for (let i = bullets.length - 1; i >= 0; i--) {
                    const b = bullets[i]
                    for (let j = enemies.length - 1; j >= 0; j--) {
                        const e = enemies[j]
                        if (Math.hypot(b.x - e.x, b.y - e.y) < e.radius + b.size + 4) {
                            if (b.piercing && b.hitList.has(e)) continue;
                            if (b.piercing) b.hitList.add(e);
                            
                            e.health -= b.damage;
                            spawnBlood(b.x, b.y, 4, 1.2); // Кровь при попадании
                            if (!b.piercing) bullets.splice(i, 1);
                            createParticles(b.x, b.y, 18, b.color, 4, 12, 2, 10, 10, 28)
                            if (e.health <= 0) {
                                enemies.splice(j, 1); score += 120 + wave * 45; killsThisWave++
                                createExplosion(e.x, e.y, true)
                                
                                // Взрывное разбрызгивание крови
                                spawnBlood(e.x, e.y, 22, 1.8);
                                
                                // Счётчик стиля при убийствах
                                const now = Date.now();
                                if (now - lastKillTime < 900) {
                                    streakKills++;
                                } else {
                                    streakKills = 1;
                                }
                                lastKillTime = now;
                                
                                let killReason = 'KILL';
                                let killStyle = 120;
                                
                                if (streakKills === 2) { killReason = 'DOUBLE KILL'; killStyle = 220; }
                                else if (streakKills === 3) { killReason = 'TRIPLE KILL'; killStyle = 350; }
                                else if (streakKills > 3) { killReason = 'MULTIKILL'; killStyle = 500; }
                                
                                // Специфические убийства оружия
                                if (currentWeapon === 3) {
                                    killReason = 'CONDUCTOR';
                                    killStyle += 150;
                                } else if (b.isCoinParried || b.isParried) {
                                    killReason = 'CHARGE PARRIED';
                                    killStyle += 300;
                                } else if (currentWeapon === 1) { // Дробовик
                                    const distToPlayer = Math.hypot(e.x - player.x, e.y - player.y);
                                    if (distToPlayer < 75) {
                                        killReason = 'PROJECTILE BOOST';
                                        killStyle += 180;
                                    }
                                }
                                
                                if (e.buffed) {
                                    killReason += ' + ENRAGED DOWN';
                                    killStyle += 200;
                                }
                                
                                addStylePoints(killStyle, killReason);
                            }
                            if (!b.piercing) break
                        }
                    }
                }
                
                for (let i = enemyBullets.length - 1; i >= 0; i--) {
                    const b = enemyBullets[i]; b.x += b.vx; b.y += b.vy; b.life--
                    if (b.life <= 0 || b.x < -100 || b.x > WIDTH + 100 || b.y < -100 || b.y > HEIGHT + 100) { enemyBullets.splice(i, 1); continue }
                    if (Math.hypot(b.x - player.x, b.y - player.y) < player.radius + b.size + 5 && player.invincible <= 0) {
                        player.health -= b.damage; player.invincible = 42
                        createParticles(b.x, b.y, 16, '#ff2266', 4, 11, 2, 9, 10, 25); enemyBullets.splice(i, 1)
                        if (player.health <= 0) endGame()
                    }
                }
                
                if (killsThisWave >= requiredKills) { wave++; killsThisWave = 0; requiredKills = Math.floor(5 + wave * 3.8); for (let i = 0; i < 3; i++) addSpawnIndicator() }
            }
            
            for (let i = particles.length - 1; i >= 0; i--) {
                const p = particles[i]; p.x += p.vx; p.y += p.vy; p.vy += p.gravity || 0; p.life--; p.alpha = p.life / p.maxLife
                if (p.life <= 0) particles.splice(i, 1)
            }
            
            // Симуляция каплей крови (лечение через кровь)
            for (let i = bloodDrops.length - 1; i >= 0; i--) {
                const b = bloodDrops[i];
                b.life--;
                
                if (b.life <= 0) {
                    bloodDrops.splice(i, 1);
                    continue;
                }
                
                // Физика полета
                if (!b.onFloor) {
                    b.x += b.vx;
                    b.y += b.vy;
                    b.vy += 0.28; // гравитация для капель крови
                    
                    if (b.y >= b.floorY) {
                        b.y = b.floorY;
                        b.vx = 0;
                        b.vy = 0;
                        b.onFloor = true;
                    }
                }
                
                // Притягивание крови к игроку на близком расстоянии (абсорбция)
                const distToPlayer = Math.hypot(b.x - player.x, b.y - player.y);
                if (distToPlayer < 110) {
                    // Сильно притягиваем к игроку
                    const angle = Math.atan2(player.y - b.y, player.x - b.x);
                    const pullSpeed = 10.5;
                    b.x += Math.cos(angle) * pullSpeed;
                    b.y += Math.sin(angle) * pullSpeed;
                    b.onFloor = false; // сдвинулась с пола
                    
                    if (distToPlayer < player.radius + 8) {
                        // Сконструируем хил-эффект
                        if (player.health < player.maxHealth) {
                            player.health = Math.min(player.maxHealth, player.health + 2.5);
                        }
                        
                        bloodDrops.splice(i, 1);
                        // Маленькие зеленые или красные брызги в знак лечения
                        if (Math.random() < 0.15) {
                            createParticles(player.x, player.y, 1, '#ff3333', 1, 3, 0, 0, 2, 5);
                        }
                    }
                }
            }
            
            for (let i = powerups.length - 1; i >= 0; i--) {
                const p = powerups[i]
                if (Math.hypot(p.x - player.x, p.y - player.y) < 58) {
                    player.health = Math.min(player.maxHealth, player.health + 75); powerups.splice(i, 1)
                    createParticles(p.x, p.y, 34, '#00ff88', 6, 15, 1, 8, 14, 38)
                }
            }
            
            if (player.invincible > 0) player.invincible--
            
            // Спад стиля со временем
            if (pickedUp && stylePoints > 0) {
                stylePoints = Math.max(0, stylePoints - 1.15);
            }
            
            // Обновление UI Стиля (ULTRAKILL)
            const styleMeter = document.getElementById('style-meter');
            if (styleMeter) {
                if (pickedUp) {
                    styleMeter.style.display = 'flex';
                    
                    // Находим текущий ранг
                    let currentRank = STYLE_RANKS[0];
                    for (let r of STYLE_RANKS) {
                        if (stylePoints >= r.min) {
                            currentRank = r;
                        }
                    }
                    
                    // Вычисляем процент заполнения шкалы ранга
                    let percent = 0;
                    if (currentRank.name === "ULTRAKILL") {
                        percent = 100;
                    } else {
                        const range = currentRank.max - currentRank.min;
                        percent = Math.min(100, Math.max(0, ((stylePoints - currentRank.min) / range) * 100));
                    }
                    
                    // Заполняем поля
                    const titleEl = document.getElementById('style-title');
                    const rankEl = document.getElementById('style-rank-text');
                    const barEl = document.getElementById('style-bar-fill');
                    const logBox = document.getElementById('style-log-box');
                    
                    if (titleEl) {
                        titleEl.textContent = currentRank.name === "ULTRAKILL" ? "MAX" : currentRank.title;
                        titleEl.style.color = currentRank.color;
                        
                        // Адаптивный размер шрифта и трекинг для предотвращения выхода за границы
                        if (currentRank.name === "ULTRAKILL") {
                            titleEl.style.fontSize = "12px";
                            titleEl.style.letterSpacing = "2px";
                        } else if (currentRank.name === "SSS") {
                            titleEl.style.fontSize = "8px";
                            titleEl.style.letterSpacing = "1px";
                        } else if (currentRank.name === "SS") {
                            titleEl.style.fontSize = "9px";
                            titleEl.style.letterSpacing = "1px";
                        } else {
                            titleEl.style.fontSize = "11px";
                            titleEl.style.letterSpacing = "2px";
                        }
                    }
                    if (rankEl) {
                        rankEl.textContent = currentRank.name;
                        rankEl.style.color = currentRank.color;
                        rankEl.style.textShadow = `0 0 20px ${currentRank.color}, 0 0 40px ${currentRank.color}`;
                        
                        // Адаптивный размер символов для длинных названий рангов
                        if (currentRank.name === "ULTRAKILL") {
                            rankEl.style.fontSize = "22px";
                        } else if (currentRank.name === "SSS") {
                            rankEl.style.fontSize = "32px";
                        } else if (currentRank.name === "SS") {
                            rankEl.style.fontSize = "38px";
                        } else {
                            rankEl.style.fontSize = "46px";
                        }
                    }
                    if (barEl) {
                        barEl.style.width = percent + '%';
                        barEl.style.backgroundColor = currentRank.color;
                        barEl.style.boxShadow = `0 0 10px ${currentRank.color}`;
                        barEl.parentElement.style.borderColor = currentRank.color;
                    }
                    
                    // Симулируем и отрисовываем лог стиля
                    let logHtml = '';
                    for (let i = styleLog.length - 1; i >= 0; i--) {
                        const sl = styleLog[i];
                        sl.timer--;
                        if (sl.timer <= 0) {
                            styleLog.splice(i, 1);
                            continue;
                        }
                        const op = Math.min(1, sl.timer / 25);
                        logHtml += `<div class="sys-text-sub" style="font-size: 13px; opacity: ${op}; text-shadow: none; transform: skewX(-5deg); letter-spacing: 1px;">
                            ${sl.text} <span class="sys-text-main" style="font-size: 13px; color: #ffff00; margin-left: 8px; text-shadow: 0 0 5s #ffff00;">+${sl.points}</span>
                        </div>`;
                    }
                    if (logBox) logBox.innerHTML = logHtml;
                    
                } else {
                    styleMeter.style.display = 'none';
                }
            }
            
            const healthPercent = Math.max(0, Math.floor((player.health / player.maxHealth) * 100))
            document.getElementById('health-fill').style.width = healthPercent + '%'
            document.getElementById('health-text').textContent = Math.floor(player.health) + ' / 280'
            document.getElementById('score-value').textContent = String(Math.floor(score)).padStart(6, '0')
            document.getElementById('wave-value').textContent = String(wave).padStart(2, '0')
            
            document.querySelectorAll('.weapon-slot:not(#slot-whiplash)').forEach((slot, i) => { slot.classList.toggle('active', i === currentWeapon) })
            
            const variantText = document.getElementById('variant-display');
            if (variantText) {
                if (weapons[currentWeapon].variants) {
                    variantText.textContent = "ПРОТОКОЛ: " + weapons[currentWeapon].variants[weapons[currentWeapon].currentVariant].name;
                    variantText.style.color = currentWeapon === 0 && weapons[0].currentVariant === 1 ? "#ffff00" : "#ffffff";
                } else {
                    variantText.textContent = weapons[currentWeapon].name;
                    variantText.style.color = "#ffffff";
                }
            }
            
            let hookCharge = Math.min(1, Math.max(0, 1 - (hook.cooldownEnd - Date.now()) / hook.cooldownDuration));
            if (hook.active) hookCharge = 0;
            const hc1 = document.getElementById('whiplash-charge-top'); if (hc1) hc1.style.width = (hookCharge * 100) + '%';
            const hc2 = document.getElementById('whiplash-charge-bottom'); if (hc2) hc2.style.width = (hookCharge * 100) + '%';
            const topUi = document.getElementById('whiplash-hud-top'); if (topUi) { topUi.style.opacity = hookCharge >= 1 ? '1' : '0.4'; topUi.style.boxShadow = hookCharge >= 1 ? '0 0 15px #00ff00, inset 0 0 10px #005500' : 'none'; }
            const botUi = document.getElementById('slot-whiplash'); if (botUi) { botUi.style.opacity = hookCharge >= 1 ? '1' : '0.4'; botUi.style.filter = hookCharge >= 1 ? 'grayscale(0%)' : 'grayscale(100%)'; botUi.style.boxShadow = hookCharge >= 1 ? '0 0 15px #00ff00, inset 0 0 10px #005500' : 'none'; }
            
            const railgun = weapons[3];
            const chargeBar = document.getElementById('railgun-charge-fill');
            if (chargeBar && railgun) {
                let charge = Math.min((Date.now() - railgun.lastFired) / railgun.fireRate, 1);
                chargeBar.style.width = (charge * 100) + '%';
                chargeBar.style.backgroundColor = charge >= 1 ? '#00ffff' : '#ff0000';
                chargeBar.style.boxShadow = charge >= 1 ? '0 0 16px #00ffff' : 'none';
                chargeBar.parentElement.style.borderColor = charge >= 1 ? '#00aaff' : '#550000';
                chargeBar.parentElement.style.borderLeftColor = charge >= 1 ? '#00ffff' : '#ff0000';
            }
            
            if (player.health <= 0) endGame()
        }
        
        function endGame() {
            if (gameOverFlag) return
            gameOverFlag = true; gameRunning = false
            document.getElementById('final-score').innerHTML = `ФИНАЛЬНЫЙ СЧЁТ: <span style="color:#00ffff; text-shadow:0 0 20px #00ffff">${Math.floor(score)}</span><br><br><span style="font-size:20px; color:#ffcc88;">ВОЛНА: ${wave}</span>`
            document.getElementById('game-over').style.display = 'block'
        }
        
        function draw() {
            if (gameState !== 'game') return
            ctx.save()
            if (screenShake > 0.6) {
                const offsetX = Math.random() * screenShake - screenShake / 2; const offsetY = Math.random() * screenShake - screenShake / 2
                ctx.translate(offsetX, offsetY); screenShake *= 0.83
            }
            
            let baseColor = pickedUp ? '#140000' : '#050000'
            if (pickedUp) { const pulse = Math.sin(Date.now() / 1500) * 10 + 22; baseColor = `rgb(${Math.floor(pulse)}, ${Math.floor(pulse * 0.35)}, 2)` }
            ctx.fillStyle = baseColor; ctx.fillRect(0, 0, WIDTH, HEIGHT)
            
            if (pickedUp) {
                const grad = ctx.createRadialGradient(WIDTH/2, HEIGHT/2, 70, WIDTH/2, HEIGHT/2, Math.max(WIDTH, HEIGHT))
                grad.addColorStop(0, 'rgba(255, 55, 0, 0.22)'); grad.addColorStop(1, 'rgba(90, 0, 0, 0.55)')
                ctx.fillStyle = grad; ctx.fillRect(0, 0, WIDTH, HEIGHT)
            }
            
            drawPedestal()
            
            if (pickedUp) {
                for (let i = 0; i < spawnIndicators.length; i++) {
                    const ind = spawnIndicators[i]; const progress = ind.life / ind.maxLife; const pulse = 28 + Math.sin(Date.now() / 60) * 13
                    ctx.save(); ctx.globalAlpha = progress * 0.9; ctx.shadowBlur = 65; ctx.shadowColor = '#ff2200'
                    ctx.strokeStyle = '#ff4400'; ctx.lineWidth = 10 * progress; ctx.beginPath(); ctx.arc(ind.x, ind.y, pulse, 0, Math.PI * 2); ctx.stroke()
                    ctx.shadowBlur = 28; ctx.shadowColor = '#ffff00'; ctx.fillStyle = '#ff0000'; ctx.beginPath(); ctx.arc(ind.x, ind.y, 15, 0, Math.PI * 2); ctx.fill(); ctx.restore()
                }
            }
            
            ctx.save(); ctx.globalAlpha = pickedUp ? 1 : 0.48; ctx.translate(player.x, player.y); ctx.rotate(player.angle)
            ctx.shadowBlur = 52; ctx.shadowColor = '#00ffff'; ctx.globalAlpha = 0.45; ctx.fillStyle = '#00aaff'; ctx.fillRect(-33, -24, 66, 48); ctx.globalAlpha = 1
            ctx.shadowBlur = 32; ctx.shadowColor = '#00ffff'; ctx.fillStyle = '#00aaff'; ctx.fillRect(-28, -20, 56, 40)
            ctx.fillStyle = '#ff4400'; ctx.beginPath(); ctx.arc(20, 0, 20, 0, Math.PI * 2); ctx.fill()
            ctx.fillStyle = '#222222'; ctx.fillRect(18, -7, 38, 14); ctx.fillStyle = '#111111'; ctx.fillRect(-33, -27, 16, 12); ctx.fillRect(-33, 15, 16, 12)
            ctx.shadowBlur = 22; ctx.shadowColor = '#00ffff'; ctx.strokeStyle = '#00ffff'; ctx.lineWidth = 5
            ctx.beginPath(); ctx.moveTo(-25, -14); ctx.lineTo(15, -14); ctx.stroke()
            ctx.beginPath(); ctx.moveTo(-25, 14); ctx.lineTo(15, 14); ctx.stroke(); 
            ctx.fillStyle = '#115511'; ctx.fillRect(-10, -32, 18, 14); // WHIPLASH DEVICE ON ARM
            ctx.restore()
            
            if (pickedUp && hook.active) {
                ctx.save();
                ctx.strokeStyle = '#00ff00'; ctx.lineWidth = 4; ctx.shadowBlur = 20; ctx.shadowColor = '#00ff00';
                ctx.beginPath(); ctx.moveTo(player.x, player.y); ctx.lineTo(hook.x, hook.y); ctx.stroke();
                ctx.translate(hook.x, hook.y); ctx.rotate(Math.atan2(hook.y - player.y, hook.x - player.x));
                ctx.fillStyle = '#00ff00'; ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(-12, 14); ctx.lineTo(-5, 0); ctx.lineTo(-12, -14); ctx.fill();
                ctx.restore();
            }
            
            // Отрисовка каплей крови на полу
            for (let i = 0; i < bloodDrops.length; i++) {
                const b = bloodDrops[i];
                ctx.save();
                ctx.shadowBlur = b.onFloor ? 4 : 12;
                ctx.shadowColor = '#ff1111';
                ctx.fillStyle = '#cc0000';
                
                if (b.onFloor) {
                    ctx.beginPath();
                    ctx.ellipse(b.x, b.y, b.size * 1.6, b.size * 0.72, 0, 0, Math.PI * 2);
                    ctx.fill();
                } else {
                    ctx.beginPath();
                    ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.restore();
            }

            // Отрисовка сокрушающей волны удара кулака Feedbacker [F]
            if (Date.now() < punchActive) {
                ctx.save();
                ctx.translate(player.x, player.y);
                ctx.rotate(punchVisualAngle);
                
                const grad = ctx.createRadialGradient(0, 0, 15, 0, 0, 125);
                grad.addColorStop(0, 'rgba(51, 204, 255, 0.75)');
                grad.addColorStop(0.4, 'rgba(0, 170, 255, 0.42)');
                grad.addColorStop(1, 'rgba(0, 50, 150, 0)');
                ctx.fillStyle = grad;
                
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.arc(0, 0, 125, -0.92, 0.92);
                ctx.closePath();
                ctx.fill();
                
                ctx.strokeStyle = '#33ccff';
                ctx.lineWidth = 4;
                ctx.shadowBlur = 16;
                ctx.shadowColor = '#00aaff';
                ctx.beginPath();
                ctx.arc(0, 0, 115, -0.92, 0.92);
                ctx.stroke();
                
                ctx.restore();
            }
            
            if (pickedUp) {
                for (let i = 0; i < enemies.length; i++) {
                    const e = enemies[i]; ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.angle + Math.sin(Date.now() / 110) * 0.18)
                    
                    let bodyColor = '#aa1100';
                    let eyeColor = '#ffff00';
                    let shadowColor = '#ff0000';
                    
                    if (e.type === 'ranged') {
                        bodyColor = e.buffed ? '#6622aa' : '#441188';
                        eyeColor = e.buffed ? '#ff2244' : '#00ffff';
                        shadowColor = e.buffed ? '#ff00aa' : '#00ffff';
                    } else if (e.type === 'schism') {
                        bodyColor = e.buffed ? '#cc00cc' : '#880088';
                        eyeColor = e.buffed ? '#ffdd00' : '#ffaaff';
                        shadowColor = e.buffed ? '#ff00ff' : '#aa00aa';
                    } else {
                        bodyColor = e.buffed ? '#ee3311' : '#aa1100';
                        eyeColor = e.buffed ? '#ffcc22' : '#ffdd00';
                        shadowColor = e.buffed ? '#ff8800' : '#ff0000';
                    }
                    
                    ctx.shadowBlur = 22; ctx.shadowColor = shadowColor;
                    
                    if (e.type === 'schism') {
                        ctx.fillStyle = bodyColor;
                        ctx.beginPath();
                        ctx.arc(-e.radius * 0.45, -e.radius * 0.2, e.radius * 0.7, 0, Math.PI * 2);
                        ctx.arc(e.radius * 0.45, -e.radius * 0.2, e.radius * 0.7, 0, Math.PI * 2);
                        ctx.arc(0, e.radius * 0.2, e.radius * 0.9, 0, Math.PI * 2);
                        ctx.fill();
                        
                        ctx.shadowBlur = 12; ctx.shadowColor = '#ffff00'; ctx.fillStyle = eyeColor;
                        ctx.fillRect(-e.radius * 0.7, -e.radius * 0.35, 6, 6);
                        ctx.fillRect(-e.radius * 0.25, -e.radius * 0.35, 6, 6);
                        ctx.fillRect(e.radius * 0.25, -e.radius * 0.35, 6, 6);
                        ctx.fillRect(e.radius * 0.7, -e.radius * 0.35, 6, 6);
                        
                        ctx.fillStyle = '#222222';
                        ctx.fillRect(-e.radius * 0.6, -e.radius * 0.7, 10, 10);
                        ctx.fillRect(e.radius * 0.3, -e.radius * 0.7, 10, 10);
                    } else {
                        ctx.fillStyle = bodyColor; ctx.beginPath(); ctx.arc(0, 0, e.radius, 0, Math.PI * 2); ctx.fill()
                        ctx.fillStyle = e.buffed ? '#ffcc22' : '#ffdd00'; ctx.beginPath(); ctx.moveTo(-e.radius * 0.7, -e.radius * 0.6); ctx.lineTo(-e.radius * 1.35, -e.radius * 1.45); ctx.lineTo(-e.radius * 0.4, -e.radius * 0.9); ctx.fill()
                        ctx.beginPath(); ctx.moveTo(e.radius * 0.7, -e.radius * 0.6); ctx.lineTo(e.radius * 1.35, -e.radius * 1.45); ctx.lineTo(e.radius * 0.4, -e.radius * 0.9); ctx.fill()
                        ctx.shadowBlur = 16; ctx.shadowColor = '#ffff00'; ctx.fillStyle = eyeColor
                        ctx.fillRect(-e.radius * 0.48, -9, 8, 8); ctx.fillRect(e.radius * 0.32, -9, 8, 8)
                        if (e.type === 'ranged') { ctx.shadowBlur = 25; ctx.shadowColor = e.buffed ? '#ff00aa' : '#00ffff'; ctx.fillStyle = e.buffed ? '#ff77dd' : '#00bbff'; ctx.fillRect(e.radius * 0.55, -8, 26, 15) }
                    }
                    
                    if (e.buffed) { ctx.shadowBlur = 30; ctx.shadowColor = '#ffff88'; ctx.globalAlpha = 0.45; ctx.fillStyle = '#ffff00'; ctx.fillRect(-e.radius * 0.65, -e.radius * 0.75, e.radius * 1.3, 7); ctx.globalAlpha = 1 }
                    ctx.restore()
                }
                
                for (let i = 0; i < bullets.length; i++) {
                    const b = bullets[i]; ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(Math.atan2(b.vy, b.vx))
                    ctx.shadowBlur = 26; ctx.shadowColor = b.color; ctx.fillStyle = b.color; 
                    if (b.piercing) { ctx.fillRect(-45, -b.size, 90, b.size * 2); ctx.fillStyle = '#ffffff'; ctx.fillRect(-35, -b.size/2, 70, b.size); }
                    else { ctx.beginPath(); ctx.arc(0, 0, b.size, 0, Math.PI * 2); ctx.fill(); }
                    ctx.restore()
                }
                for (let i = 0; i < enemyBullets.length; i++) {
                    const b = enemyBullets[i]; ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(Math.atan2(b.vy, b.vx))
                    ctx.shadowBlur = 26; ctx.shadowColor = b.color; ctx.fillStyle = b.color; ctx.beginPath(); ctx.arc(0, 0, b.size, 0, Math.PI * 2); ctx.fill(); ctx.restore()
                }
                
                for (let i = 0; i < coins.length; i++) {
                    const c = coins[i]; ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(Date.now() / 50);
                    ctx.shadowBlur = 10; ctx.shadowColor = '#ffffaa'; ctx.fillStyle = '#ffff55';
                    ctx.beginPath(); ctx.ellipse(0, 0, c.size, c.size * 0.4, 0, 0, Math.PI * 2); ctx.fill();
                    ctx.restore();
                }
            }
            
            ctx.shadowBlur = 0
            for (let i = 0; i < particles.length; i++) {
                const p = particles[i]; ctx.globalAlpha = p.alpha * 0.92; ctx.fillStyle = p.color; ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size)
            }
            ctx.globalAlpha = 1
            
            if (pickedUp) {
                for (let i = 0; i < powerups.length; i++) {
                    const p = powerups[i]; const pulse = Math.sin(Date.now() / 75) * 5 + 17
                    ctx.shadowBlur = 42; ctx.shadowColor = '#00ff88'; ctx.fillStyle = '#00ff88'; ctx.beginPath(); ctx.arc(p.x, p.y, pulse, 0, Math.PI * 2); ctx.fill()
                    ctx.shadowBlur = 0; ctx.fillStyle = '#ffff00'; ctx.font = 'bold 23px Press Start 2P'; ctx.textAlign = 'center'; ctx.fillText('♥', p.x, p.y + 9)
                }
            }
            if (!pickedUp) { ctx.save(); ctx.globalAlpha = 0.72; ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, WIDTH, HEIGHT); ctx.restore() }
            ctx.restore()
        }
        
// ============================================================================
// ФИКС БАГА №2 (ЧАСТЬ 3): КОНТРОЛИРУЕМЫЙ ИГРОВОЙ ЦИКЛ
// ============================================================================
function gameLoop() {
    if (freezeFrames > 0) {
        freezeFrames--;
        
        // Отрисуем поверх белый/красный флеш если активен
        if (flashActive > 0) {
            ctx.save();
            ctx.fillStyle = flashActive > 6 ? 'rgba(255,255,255,0.78)' : 'rgba(255,0,0,0.32)';
            ctx.fillRect(0, 0, WIDTH, HEIGHT);
            ctx.restore();
            flashActive--;
        }
        
        if (gameRunning) {
            animationFrameId = requestAnimationFrame(gameLoop);
        }
        return;
    }
    
    if (!isPaused) {
        update();
        draw();
    }
    
    // Вспышка затухает, даже если стоп-кадры уже закончились
    if (flashActive > 0) {
        ctx.save();
        ctx.fillStyle = `rgba(255,255,255, ${flashActive * 0.05})`;
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        ctx.restore();
        flashActive--;
    }
    
    if (gameRunning) {
        // Сохраняем ID следующего кадра
        animationFrameId = requestAnimationFrame(gameLoop);
    } else {
        // Если игра остановлена (смерть/меню), обнуляем ID
        animationFrameId = null;
    }
}
        
        function initControls() {
            window.addEventListener('resize', resize); resize()
            document.addEventListener('keydown', e => {
                const keyStr = e.key.toLowerCase(); keys[keyStr] = true
                if ((keyStr === 'p' || keyStr === 'з') && gameState === 'game' && !gameOverFlag) togglePause()
                if (keyStr === 'f' || keyStr === 'а') punch();
                if (pickedUp) { 
                    if (e.key === '1') {
                        if (currentWeapon === 0) weapons[0].currentVariant = (weapons[0].currentVariant + 1) % 2;
                        currentWeapon = 0;
                    }
                    if (e.key === '2') currentWeapon = 1; if (e.key === '3') currentWeapon = 2; if (e.key === '4') currentWeapon = 3 
                }
                if (e.key === 'Escape' && document.getElementById('game-over').style.display === 'block') document.getElementById('game-over').style.display = 'none'
            })
            document.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false })
            document.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY })
            document.addEventListener('mousedown', (e) => { 
                if (e.button === 0) mouse.pressed = true;
                if (e.button === 2 && pickedUp && currentWeapon === 0 && weapons[0].currentVariant === 1 && Date.now() - (weapons[0].lastCoin || 0) > 800) {
                    weapons[0].lastCoin = Date.now();
                    let cx = player.x + Math.cos(player.angle) * 45;
                    let cy = player.y + Math.sin(player.angle) * 45;
                    coins.push({
                        x: cx, y: cy,
                        vx: Math.cos(player.angle) * 16, vy: Math.sin(player.angle) * 16,
                        life: 50, maxLife: 50, size: 8
                    });
                }
            }); 
            document.addEventListener('mouseup', (e) => { if(e.button === 0) mouse.pressed = false })
            document.addEventListener('contextmenu', e => e.preventDefault())
        }
        
        function openDocs() {
            const mainMenu = document.getElementById('main-menu')
            mainMenu.style.transition = 'opacity 0.4s ease-out'; mainMenu.style.opacity = '0'
            const scanlines = document.querySelector('.scanlines'); if(scanlines) scanlines.style.display = 'none';
            setTimeout(() => { mainMenu.style.display = 'none'; const docsScreen = document.getElementById('docs-screen'); docsScreen.style.display = 'flex'; showDocsTab(0) }, 420)
        }
        
        function closeDocs() {
            const docsScreen = document.getElementById('docs-screen')
            docsScreen.style.transition = 'opacity 0.4s ease-out'; docsScreen.style.opacity = '0'
            const scanlines = document.querySelector('.scanlines'); if(scanlines) scanlines.style.display = 'block';
            setTimeout(() => { docsScreen.style.display = 'none'; docsScreen.style.opacity = '1'; const mainMenu = document.getElementById('main-menu'); mainMenu.style.display = 'flex'; mainMenu.style.transition = ''; mainMenu.style.opacity = '1' }, 420)
        }
        
        function showDocsTab(tabIndex) {
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'))
            const content = document.getElementById(`tab-content-${tabIndex}`); if (content) content.classList.add('active')
            document.querySelectorAll('.tab-btn').forEach((btn, i) => { btn.classList.toggle('active', i === tabIndex) })
        }

// ============================================================================
// ФИКС БАГА №1: ПРИНУДИТЕЛЬНОЕ ВОССТАНОВЛЕНИЕ CSS ДЛЯ МЕНЮ ОРУЖИЯ
// Добавь эту функцию и вызови её один раз при загрузке.
// ============================================================================
function fixWeaponMenuBug() {
    const weaponInfo = document.getElementById('weapon-info');
    if (weaponInfo) {
        // Жестко задаем стили через JS, чтобы игнорировать любые ошибки в CSS
        weaponInfo.style.position = 'absolute';
        weaponInfo.style.bottom = '30px';
        weaponInfo.style.left = '50%';
        weaponInfo.style.transform = 'translateX(-50%)';
        weaponInfo.style.zIndex = '100'; // Поверх всего остального худа
        weaponInfo.style.flexDirection = 'column';
        
        // Убеждаемся, что на старте оно скрыто
        weaponInfo.style.display = 'none';
    }
}

// ============================================================================
// ОБНОВЛЕННЫЙ WINDOW.ONLOAD (ИНТЕГРАЦИЯ ФИКСОВ)
// Найди свой window.onload в самом низу и замени на этот:
// ============================================================================
window.onload = () => {
    initControls();
    fixWeaponMenuBug(); // Вызываем инъекцию фикса для UI оружия
    
    const mainMenu = document.getElementById('main-menu');
    mainMenu.style.display = 'flex';
};