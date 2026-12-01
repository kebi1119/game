"use strict";

(function () {
  const CONFIG = Object.freeze({
    DRAW_COOLDOWN: 1200,
    DIFFICULTY: Object.freeze([
      { name: "普通", hpMul: 0.7, speedMul: 0.8, spawnLimit: 6, damageMul: 0.7, eliteRate: 0.12 },
      { name: "精英", hpMul: 1.2, speedMul: 1, spawnLimit: 8, damageMul: 1, eliteRate: 0.28 },
      { name: "噩梦", hpMul: 2.1, speedMul: 1.25, spawnLimit: 10, damageMul: 1.5, eliteRate: 0.42 }
    ]),
    DEFENSE: Object.freeze({
      BASE_HP: 100,
      MONSTER_DAMAGE: 9,
      MONSTER_SPEED: 0.34,
      MONSTER_HP: 4,
      WAVE_HP_GROWTH: 0.35,
      SPEED_SCALE_PER_WAVE: 0.03,
      SPAWN_INTERVAL: 1100,
      WAVE_INTERVAL: 18000,
      ROBOT_COUNT: 6,
      ATTACK_X: 24,
      SPAWN_X: 99.5,
      SPAWN_BAND: 6,
      LEVY_BULLET_SPEED: 520,
      BULLET_TRAIL_MS: 160
    }),
    BULLET_ORDER: Object.freeze(["s", "a", "b", "c", "d", "e"]),
    DRAW_WEIGHTS: Object.freeze([
      { symbol: "e", weight: 26 },
      { symbol: "d", weight: 24 },
      { symbol: "c", weight: 20 },
      { symbol: "b", weight: 16 },
      { symbol: "a", weight: 10 },
      { symbol: "s", weight: 4 }
    ]),
    BULLETS: Object.freeze({
      "s": { id: "s", name: "湮灭弹", tier: 1, rank: "第 1 级 · 湮灭", damage: 12, cooldown: 300, shots: 2, splash: 30, slowChance: 0.3, color: "#7cf6ff", glow: "167, 98, 255", style: "void", desc: "漆黑核心的湮灭弹，双发贯穿并溅射" },
      "a": { id: "a", name: "离子弹", tier: 2, rank: "第 2 级 · 离子", damage: 8, cooldown: 340, shots: 2, splash: 24, color: "#c8a2ff", glow: "200, 162, 255", style: "ion", desc: "离子束弹，双发命中带小范围电离" },
      "b": { id: "b", name: "穿甲弹", tier: 3, rank: "第 3 级 · 穿甲", damage: 6, cooldown: 380, shots: 1, pierce: 2, color: "#ffd24a", glow: "255, 210, 74", style: "ap", desc: "钨芯穿甲弹，一发贯穿两只怪兽" },
      "c": { id: "c", name: "燃烧弹", tier: 4, rank: "第 4 级 · 燃烧", damage: 4, cooldown: 430, shots: 1, splash: 34, slowChance: 0.25, color: "#ff9a3d", glow: "255, 154, 61", style: "burn", desc: "高温燃烧弹，命中后溅射灼烧" },
      "d": { id: "d", name: "破甲弹", tier: 5, rank: "第 5 级 · 破甲", damage: 3, cooldown: 470, shots: 1, splash: 14, color: "#8fe3ff", glow: "143, 227, 255", style: "frangible", desc: "破甲碎片弹，命中后轻微溅射" },
      "e": { id: "e", name: "铜芯弹", tier: 6, rank: "第 6 级 · 基础", damage: 1, cooldown: 520, shots: 1, color: "#d8a24a", glow: "216, 162, 74", style: "basic", desc: "标准铜芯弹，稳定单发点射" }
    })
  })

  var BULLET_MATS = {
    s: { body: "#2a1d4d", edge: "#c9a6ff", rim: "#7cf6ff", core: "#ffffff" },
    a: { body: "#4a2f7a", edge: "#d9c0ff", rim: "#c8a2ff", core: "#ffffff" },
    b: { body: "#8a6a1c", edge: "#fff0b8", rim: "#ffd24a", core: "#fffbe6" },
    c: { body: "#8a4118", edge: "#ffd2a4", rim: "#ff9a3d", core: "#fff4e0" },
    d: { body: "#2f6d86", edge: "#c9f2ff", rim: "#8fe3ff", core: "#ffffff" },
    e: { body: "#7a5220", edge: "#f0c48a", rim: "#d8a24a", core: "#fff3d2" }
  };

  let gradSeq = 0;

  function bulletSVG(symbol, size, extraClass) {
    const m = BULLET_MATS[symbol] || BULLET_MATS.e;
    const s = size || 40;
    gradSeq += 1;
    const uid = "b" + gradSeq;
    return "<svg class=\"bullet-svg " + (extraClass || "") + "\" viewBox=\"0 0 48 48\" width=\"" + s + "\" height=\"" + s + "\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" focusable=\"false\">" +
      "<defs>" +
        "<linearGradient id=\"bg-" + uid + "\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\">" +
          "<stop offset=\"0\" stop-color=\"" + m.edge + "\"/>" +
          "<stop offset=\"0.55\" stop-color=\"" + m.body + "\"/>" +
          "<stop offset=\"1\" stop-color=\"" + m.rim + "\"/>" +
        "</linearGradient>" +
        "<radialGradient id=\"bcore-" + uid + "\" cx=\"0.5\" cy=\"0.5\" r=\"0.5\">" +
          "<stop offset=\"0\" stop-color=\"" + m.core + "\"/>" +
          "<stop offset=\"0.6\" stop-color=\"" + m.rim + "\"/>" +
          "<stop offset=\"1\" stop-color=\"" + m.body + "\" stop-opacity=\"0.9\"/>" +
        "</radialGradient>" +
      "</defs>" +
      "<path d=\"M14 21 L24 7 L34 21 Z\" fill=\"url(#bg-" + uid + ")\" stroke=\"" + m.rim + "\" stroke-width=\"1.2\"/>" +
      "<rect x=\"14\" y=\"21\" width=\"20\" height=\"18\" rx=\"2.6\" fill=\"url(#bg-" + uid + ")\" stroke=\"" + m.rim + "\" stroke-width=\"1.2\"/>" +
      "<rect x=\"14\" y=\"27\" width=\"20\" height=\"2.2\" fill=\"" + m.edge + "\" opacity=\"0.72\"/>" +
      "<rect x=\"14\" y=\"32\" width=\"20\" height=\"2.2\" fill=\"" + m.edge + "\" opacity=\"0.55\"/>" +
      "<rect x=\"11\" y=\"38\" width=\"26\" height=\"4.6\" rx=\"2.2\" fill=\"" + m.body + "\" stroke=\"" + m.rim + "\" stroke-width=\"1.1\"/>" +
      "<circle cx=\"24\" cy=\"20\" r=\"4.4\" fill=\"url(#bcore-" + uid + ")\"/>" +
      "<path d=\"M24 8.5 L27.4 20 L24 18.4 L20.6 20 Z\" fill=\"" + m.core + "\" opacity=\"0.85\"/>" +
    "</svg>";
  }

  const refs = {
    equippedIcon: document.getElementById("equipped-icon"),
    equippedName: document.getElementById("equipped-name"),
    equippedRank: document.getElementById("equipped-rank"),
    equippedDmg: document.getElementById("equipped-dmg"),
    equippedCard: document.getElementById("equipped-card"),
    drawBtn: document.getElementById("draw-btn"),
    cooldownFill: document.getElementById("cooldown-fill"),
    message: document.getElementById("message"),
    ladderRow: document.getElementById("ladder-row"),
    reelStrip: document.getElementById("reel-strip"),
    stars: document.getElementById("space-stars")
  };

  const audio = {
    ctx: null,
    ensure: function () {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      if (!this.ctx) this.ctx = new AudioCtor();
      if (this.ctx.state === "suspended") this.ctx.resume();
      return this.ctx;
    },
    beep: function (frequency, duration, type, volume, delay) {
      const ctx = this.ensure();
      if (!ctx) return;
      const startAt = ctx.currentTime + (delay || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || "square";
      osc.frequency.setValueAtTime(frequency, startAt);
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.exponentialRampToValueAtTime(volume || 0.08, startAt + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
      osc.connect(gain).connect(ctx.destination);
      osc.start(startAt);
      osc.stop(startAt + duration + 0.02);
    },
    draw: function () {
      this.beep(523, 0.12, "triangle", 0.09);
      this.beep(784, 0.16, "triangle", 0.09, 0.1);
    },
    shoot: function (pitch) {
      this.beep(pitch || 880, 0.035, "square", 0.035);
    },
    lose: function () {
      this.beep(220, 0.14, "sawtooth", 0.07);
      this.beep(150, 0.22, "sawtooth", 0.07, 0.12);
    }
  };

  const DRAW = {
    equipped: "e",
    lastAt: 0,
    rafId: 0,
    cooling: false,
    spinning: false,
    reelOffset: 0,
    cellStep: 0
  };

  function setMessage(text, tone) {
    refs.message.textContent = text;
    refs.message.className = "message" + (tone ? " is-" + tone : "");
  }

  function pickSymbol() {
    const total = CONFIG.DRAW_WEIGHTS.reduce(function (sum, item) { return sum + item.weight; }, 0);
    let roll = Math.random() * total;
    for (let i = 0; i < CONFIG.DRAW_WEIGHTS.length; i += 1) {
      roll -= CONFIG.DRAW_WEIGHTS[i].weight;
      if (roll < 0) return CONFIG.DRAW_WEIGHTS[i].symbol;
    }
    return CONFIG.DRAW_WEIGHTS[CONFIG.DRAW_WEIGHTS.length - 1].symbol;
  }

  function renderEquipped(pop) {
    const bullet = CONFIG.BULLETS[DRAW.equipped];
    refs.equippedIcon.innerHTML = bulletSVG(DRAW.equipped, 80);
    refs.equippedName.textContent = bullet.name;
    refs.equippedRank.textContent = bullet.rank;
    refs.equippedDmg.textContent = "伤害 " + bullet.damage;
    if (pop && refs.equippedCard) {
      refs.equippedCard.classList.remove("is-new");
      void refs.equippedCard.offsetWidth;
      refs.equippedCard.classList.add("is-new");
    }
    if (refs.ladderRow) {
      Array.prototype.forEach.call(refs.ladderRow.children, function (item) {
        item.classList.toggle("is-equipped", item.dataset.symbol === DRAW.equipped);
      });
    }
  }

  function renderLadder() {
    const row = refs.ladderRow;
    if (!row || row.childElementCount) return;
    const order = CONFIG.BULLET_ORDER;
    let html = "";
    order.forEach(function (symbol) {
      const bullet = CONFIG.BULLETS[symbol];
      html += '<span class="ladder-item" data-symbol="' + symbol + '">' +
        '<span class="ladder-tier">' + bullet.tier + '</span>' +
        bulletSVG(symbol, 26) +
        '<em>' + bullet.name + '</em>' +
      '</span>';
    });
    row.innerHTML = html;
  }

  function startCooldown() {
    DRAW.cooling = true;
    DRAW.lastAt = Date.now();
    refs.drawBtn.disabled = true;
    refs.drawBtn.textContent = "冷却中…";
    const total = CONFIG.DRAW_COOLDOWN;
    const tick = function () {
      const elapsed = Date.now() - DRAW.lastAt;
      if (elapsed >= total) {
        DRAW.cooling = false;
        DRAW.rafId = 0;
        refs.drawBtn.disabled = false;
        refs.drawBtn.textContent = "抽奖";
        refs.cooldownFill.style.width = "0%";
        setMessage("冷却结束，可以再次抽奖了", "info");
        return;
      }
      refs.cooldownFill.style.width = Math.min(100, elapsed / total * 100).toFixed(1) + "%";
      DRAW.rafId = window.requestAnimationFrame(tick);
    };
    if (DRAW.rafId) window.cancelAnimationFrame(DRAW.rafId);
    DRAW.rafId = window.requestAnimationFrame(tick);
  }

  function buildReel() {
    const strip = refs.reelStrip;
    if (!strip) return;
    const order = CONFIG.BULLET_ORDER;
    let html = "";
    for (let rep = 0; rep < 8; rep += 1) {
      order.forEach(function (symbol) {
        const bullet = CONFIG.BULLETS[symbol];
        html += '<span class="reel-cell" data-symbol="' + symbol + '">' +
          bulletSVG(symbol, 40) +
          '<em>' + bullet.name + '</em>' +
        '</span>';
      });
    }
    strip.innerHTML = html;
    measureReel();
  }

  function measureReel() {
    const strip = refs.reelStrip;
    if (!strip || !strip.children.length) return;
    const cell = strip.children[0].getBoundingClientRect();
    if (cell.width > 1) DRAW.cellStep = cell.width;
  }

  function windowWidth() {
    const strip = refs.reelStrip;
    if (!strip || !strip.parentElement) return 0;
    return strip.parentElement.clientWidth || 0;
  }

  function settledOffsetFor(index) {
    const winW = windowWidth();
    const step = DRAW.cellStep || 82;
    return winW / 2 - (index * step + step / 2);
  }

  function spinReel(targetSymbol, done) {
    const strip = refs.reelStrip;
    const finish = function () {
      if (spinReel.timer) {
        window.clearTimeout(spinReel.timer);
        spinReel.timer = 0;
      }
      done();
    };
    if (spinReel.timer) {
      window.clearTimeout(spinReel.timer);
      spinReel.timer = 0;
    }
    spinReel.timer = window.setTimeout(function () {
      spinReel.timer = 0;
      DRAW.spinning = false;
      refs.drawBtn.disabled = false;
      done();
    }, 2100);
    if (!strip || !strip.children.length) { finish(); return; }
    measureReel();
    const step = DRAW.cellStep;
    if (!step) { finish(); return; }
    const order = CONFIG.BULLET_ORDER;
    const orderLen = order.length;
    const cellCount = strip.children.length;
    const targetIdx = Math.max(0, order.indexOf(targetSymbol));
    const loops = 4;

    const from = DRAW.reelOffset;
    const winW = windowWidth();
    const currentCenter = (winW / 2 - from) / step - 0.5;
    const startIndex = Math.max(0, Math.floor(currentCenter) + 1);
    const maxIndex = Math.max(startIndex, cellCount - 1);

    let alignIndex = startIndex + loops * orderLen;
    alignIndex += (((targetIdx - alignIndex % orderLen) % orderLen) + orderLen) % orderLen;
    while (alignIndex > maxIndex) alignIndex -= orderLen;
    if (alignIndex < startIndex) alignIndex += orderLen;
    alignIndex = Math.min(maxIndex, Math.max(startIndex, alignIndex));

    const to = settledOffsetFor(alignIndex);

    Array.prototype.forEach.call(strip.children, function (cell, i) {
      cell.classList.toggle("is-winner", i === alignIndex);
    });
    strip.classList.remove("is-settled");

    const duration = 1500;
    const t0 = performance.now();
    const frame = function (now) {
      const t = Math.min(1, Math.max(0, (now - t0) / duration));
      const ease = 1 - Math.pow(1 - t, 3);
      const offset = from + (to - from) * ease;
      DRAW.reelOffset = offset;
      strip.style.transform = "translate3d(" + offset.toFixed(1) + "px, 0, 0)";
      if (t < 1) {
        window.requestAnimationFrame(frame);
      } else {
        DRAW.reelOffset = to;
        strip.style.transform = "translate3d(" + to.toFixed(1) + "px, 0, 0)";
        strip.classList.add("is-settled");
        finish();
      }
    };
    window.requestAnimationFrame(frame);
  }

  function drawBullet() {
    if (DRAW.cooling || DRAW.spinning) return;
    const symbol = pickSymbol();
    DRAW.spinning = true;
    refs.drawBtn.disabled = true;
    refs.drawBtn.textContent = "抽取中…";
    refs.cooldownFill.style.width = "0%";
    setMessage("老虎机滚动中…", "info");
    spinReel(symbol, function () {
      DRAW.spinning = false;
      DRAW.equipped = symbol;
      renderEquipped(true);
      const bullet = CONFIG.BULLETS[symbol];
      setMessage("抽到「" + bullet.name + "」伤害 " + bullet.damage, "win");
      audio.draw();
      defense.equip(symbol);
      startCooldown();
    });
  }

  const DEF = CONFIG.DEFENSE;
  const DEFAULT_SYMBOL = CONFIG.BULLET_ORDER[CONFIG.BULLET_ORDER.length - 1];
  const defense = {
    hp: DEF.BASE_HP,
    kills: 0,
    wave: 1,
    paused: false,
    over: false,
    seq: 0,
    difficulty: 1,
    zombies: [],
    timers: new Set(),
    equipped: DEFAULT_SYMBOL,
    lastShot: 0,
    spawnAcc: 0,
    waveAcc: 0,
    rafId: 0,
    lastFrame: 0,
    width: 360,
    height: 320,
    attackX: DEF.ATTACK_X,
    strikeAt: 0,
    refs: null
  };

  function defenseRefs() {
    if (defense.refs) return defense.refs;
    defense.refs = {
      battlefield: document.getElementById("battlefield"),
      zombieLayer: document.getElementById("zombie-layer"),
      shotLayer: document.getElementById("shot-layer"),
      wall: document.getElementById("wall"),
      robotRow: document.getElementById("soldier-row"),
      baseHp: document.getElementById("base-hp"),
      baseHpbar: document.getElementById("base-hpbar"),
      kill: document.getElementById("kill-count"),
      waveCount: document.getElementById("wave-count"),
      battleMsg: document.getElementById("battle-message"),
      diff: document.getElementById("difficulty"),
      pauseBtn: document.getElementById("def-pause"),
      resetBtn: document.getElementById("def-reset")
    };
    return defense.refs;
  }

  function track(fn, delay) {
    const id = window.setTimeout(function () {
      defense.timers.delete(id);
      fn();
    }, delay);
    defense.timers.add(id);
    return id;
  }

  function clearTimers() {
    defense.timers.forEach(function (id) { window.clearTimeout(id); });
    defense.timers.clear();
  }

  function measureField() {
    const r = defenseRefs();
    defense.width = r.battlefield.clientWidth || 360;
    defense.height = r.battlefield.clientHeight || 320;
    const zone = r.wall ? r.wall.offsetWidth : 0;
    defense.attackX = Math.min(70, Math.max(DEF.ATTACK_X, (zone + 18) / defense.width * 100));
    measureReel();
  }

  function attackLine() {
    return defense.attackX || DEF.ATTACK_X;
  }

  function diffCfg() {
    return CONFIG.DIFFICULTY[defense.difficulty] || CONFIG.DIFFICULTY[1];
  }

  function defenseMsg(text) {
    defenseRefs().battleMsg.textContent = text;
  }

  function defenseFloat(x, y, text, elite) {
    const r = defenseRefs();
    const el = document.createElement("span");
    el.className = "floater" + (elite ? " is-elite" : "");
    el.textContent = text;
    const fx = Math.max(6, Math.min(94, x));
    const fy = Math.max(12, Math.min(88, y));
    el.style.left = (fx / 100 * defense.width).toFixed(1) + "px";
    el.style.top = (fy / 100 * defense.height).toFixed(1) + "px";
    r.shotLayer.appendChild(el);
    window.setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 900);
  }

  function shotEffect(kind, x, y) {
    const r = defenseRefs();
    const el = document.createElement("div");
    el.className = "shot" + (kind === "wide" ? " is-wide" : "");
    el.style.left = x / 100 * defense.width + "px";
    el.style.top = y / 100 * defense.height + "px";
    r.shotLayer.appendChild(el);
    window.setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 320);
  }

  function tracerShot(fromX, fromY, toX, toY, bullet) {
    const r = defenseRefs();
    const x0 = fromX / 100 * defense.width;
    const y0 = fromY / 100 * defense.height;
    const x1 = toX / 100 * defense.width;
    const y1 = toY / 100 * defense.height;
    const dx = x1 - x0;
    const dy = y1 - y0;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const angle = Math.atan2(dy, dx) * 180 / Math.PI;

    const muzzle = document.createElement("span");
    muzzle.className = "muzzle";
    muzzle.style.left = x0 + "px";
    muzzle.style.top = y0 + "px";
    muzzle.style.setProperty("--muzzle-color", bullet.color);
    r.shotLayer.appendChild(muzzle);

    const tracer = document.createElement("span");
    tracer.className = "tracer";
    tracer.style.left = x0 + "px";
    tracer.style.top = (y0 - 1.5) + "px";
    tracer.style.width = dist + "px";
    tracer.style.transform = "rotate(" + angle + "deg)";
    tracer.style.setProperty("--tracer-color", bullet.color);
    tracer.style.opacity = "1";
    r.shotLayer.appendChild(tracer);

    const plane = document.createElement("span");
    plane.className = "flying-bullet";
    plane.innerHTML = bulletSVG(bullet.id, 18);
    plane.style.left = x0 + "px";
    plane.style.top = y0 + "px";
    plane.style.width = "18px";
    plane.style.height = "18px";
    r.shotLayer.appendChild(plane);

    const travel = DEF.BULLET_TRAIL_MS;
    const t0 = performance.now();
    const anim = function (now) {
      const t = Math.min(1, (now - t0) / travel);
      plane.style.transform = "translate(" + (x0 + dx * t).toFixed(1) + "px, " + (y0 + dy * t).toFixed(1) + "px) rotate(" + angle + "deg)";
      if (t < 1) {
        window.requestAnimationFrame(anim);
        return;
      }
      plane.remove();
    };
    plane.style.transform = "translate(" + x0 + "px, " + y0 + "px) rotate(" + angle + "deg)";
    window.requestAnimationFrame(anim);

    window.setTimeout(function () {
      if (muzzle.parentNode) muzzle.remove();
      tracer.style.opacity = "0";
      window.setTimeout(function () {
        if (tracer.parentNode) tracer.remove();
      }, 120);
    }, 90);
  }

  function strikeRobot(index) {
    const r = defenseRefs();
    const cells = r.robotRow.children;
    if (!cells.length) return;
    const cell = cells[index % cells.length];
    if (!cell) return;
    cell.classList.remove("is-striking");
    void cell.offsetWidth;
    cell.classList.add("is-striking");
    track(function () { cell.classList.remove("is-striking"); }, 240);
  }

  function renderBase() {
    const r = defenseRefs();
    const pct = Math.max(0, defense.hp) / DEF.BASE_HP * 100;
    r.baseHp.textContent = String(Math.max(0, Math.round(defense.hp)));
    r.baseHp.classList.toggle("is-danger", defense.hp <= DEF.BASE_HP * 0.3);
    r.baseHpbar.style.width = Math.max(0, pct).toFixed(1) + "%";
    r.baseHpbar.classList.toggle("is-low", pct <= 30);
    r.kill.textContent = String(defense.kills);
    r.waveCount.textContent = String(defense.wave);
  }

  function renderRobots() {
    const row = defenseRefs().robotRow;
    if (!row) return;
    let html = "";
    for (let i = 0; i < DEF.ROBOT_COUNT; i += 1) {
      html += '<div class="robot-cell"><span class="robot" aria-hidden="true">🤖</span></div>';
    }
    row.innerHTML = html;
  }

  defense.equip = function (symbol) {
    if (CONFIG.BULLETS[symbol]) defense.equipped = symbol;
  };

  function robotMuzzle() {
    const r = defenseRefs();
    const idx = (defense.strikeAt || 0) % DEF.ROBOT_COUNT;
    const cell = r.robotRow.children[idx];
    if (!cell) return { x: attackLine(), y: 50 };
    const cellRect = cell.getBoundingClientRect();
    const fieldRect = r.battlefield.getBoundingClientRect();
    const padX = r.battlefield.clientLeft || 0;
    const padY = r.battlefield.clientTop || 0;
    const cx = cellRect.left + cellRect.width / 2 - fieldRect.left - padX;
    const cy = cellRect.top + cellRect.height / 2 - fieldRect.top - padY;
    return {
      x: (cx / Math.max(1, defense.width)) * 100,
      y: (cy / Math.max(1, defense.height)) * 100
    };
  }

  function spawnMonster() {
    if (defense.over || defense.paused) return;
    const cfg = diffCfg();
    if (defense.zombies.length >= cfg.spawnLimit) return;
    const elite = Math.random() < cfg.eliteRate;
    const scale = 1 + Math.floor((defense.wave - 1) / 3) * DEF.WAVE_HP_GROWTH;
    const hp = Math.max(2, Math.round(DEF.MONSTER_HP * cfg.hpMul * scale * (elite ? 2.2 : 1)));
    const speed = DEF.MONSTER_SPEED * cfg.speedMul * (1 + (defense.wave - 1) * DEF.SPEED_SCALE_PER_WAVE) * (elite ? 0.85 : 1);

    const edge = 10;
    let spawnY = edge + Math.random() * (100 - edge * 2);
    spawnY = Math.round(Math.max(edge, Math.min(100 - edge, spawnY)) * 100) / 100;
    let spawnX = DEF.SPAWN_X - Math.random() * DEF.SPAWN_BAND;
    spawnX = Math.max(attackLine() + 8, spawnX);

    const px = spawnX / 100 * defense.width;
    const py = spawnY / 100 * defense.height;

    const z = {
      id: ++defense.seq,
      x: spawnX,
      y: spawnY,
      hp: hp,
      maxHp: hp,
      speed: speed,
      elite: elite,
      slowUntil: 0,
      tilt: Math.random() * 12 - 6,
      dead: false,
      el: null,
      inner: null,
      hpEl: null,
      px: 0,
      py: 0
    };
    const el = document.createElement("div");
    el.className = "zombie monster" + (elite ? " is-strong" : "");
    el.dataset.id = String(z.id);
    el.style.transform = "translate3d(" + px.toFixed(1) + "px, " + py.toFixed(1) + "px, 0)";
    z.px = px;
    z.py = py;
    const inner = document.createElement("span");
    inner.className = "z-inner";
    const body = document.createElement("span");
    body.className = "z-body";
    body.style.setProperty("--tilt", z.tilt.toFixed(1) + "deg");
    body.textContent = elite ? "🦑" : (Math.random() < 0.5 ? "👾" : "🛸");
    if (Math.random() < 0.22 && !elite) body.textContent = "🦖";
    const hpBar = document.createElement("span");
    hpBar.className = "z-hp";
    hpBar.style.setProperty("--hp-ratio", "1");
    inner.appendChild(body);
    inner.appendChild(hpBar);
    el.appendChild(inner);
    defenseRefs().zombieLayer.appendChild(el);
    z.el = el;
    z.inner = inner;
    z.hpEl = hpBar;
    defense.zombies.push(z);
    return z;
  }

  function moveMonster(z, px, py) {
    if (!z || !z.el) return;
    if (z.px === px && z.py === py) return;
    z.px = px;
    z.py = py;
    z.el.style.transform = "translate3d(" + px.toFixed(1) + "px, " + py.toFixed(1) + "px, 0)";
  }

  function updateHpBar(z) {
    if (!z.hpEl) return;
    const ratio = Math.max(0, z.hp / z.maxHp);
    z.hpEl.style.setProperty("--hp-ratio", ratio.toFixed(3));
  }

  function removeMonster(z, instant) {
    if (!z || z.dead) return;
    z.dead = "removed";
    const idx = defense.zombies.indexOf(z);
    if (idx !== -1) defense.zombies.splice(idx, 1);
    const el = z.el;
    z.el = null;
    z.hpEl = null;
    if (!el) return;
    el.classList.remove("is-hit", "slow");
    el.classList.add("is-dying");
    if (instant) {
      el.remove();
      return;
    }
    window.setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 280);
  }

  function breachRobot(z) {
    if (!z || z.dead) return;
    const dmg = Math.round(DEF.MONSTER_DAMAGE * diffCfg().damageMul * (z.elite ? 1.6 : 1));
    const hitX = z.x;
    const hitY = z.y;
    defense.hp -= dmg;
    removeMonster(z, true);
    const r = defenseRefs();
    r.wall.classList.remove("is-hit");
    void r.wall.offsetWidth;
    r.wall.classList.add("is-hit");
    track(function () { r.wall.classList.remove("is-hit"); }, 400);
    defenseFloat(hitX, hitY - 2, "-" + dmg);
    audio.beep(140, 0.2, "sawtooth", 0.08);
    renderBase();
    if (defense.hp <= 0) {
      defense.hp = 0;
      renderBase();
      defenseLose();
    }
  }

  function damageMonster(z, dmg, now) {
    if (!z || z.dead) return false;
    z.hp -= dmg;
    if (z.el) {
      z.el.classList.remove("is-hit");
      void z.el.offsetWidth;
      z.el.classList.add("is-hit");
    }
    updateHpBar(z);
    if (z.hp <= 0) {
      eliminateMonster(z);
      return true;
    }
    if (now !== undefined && now < z.slowUntil && z.el) {
      z.el.classList.add("slow");
    }
    return false;
  }

  function eliminateMonster(z) {
    if (!z || z.dead) return;
    defense.kills += 1;
    defenseFloat(z.x, z.y, "淘汰", z.elite);
    shotEffect("wide", z.x, z.y);
    removeMonster(z);
    renderBase();
  }

  function applyArea(cx, cy, radius, dmg, slowChance, now) {
    const rx = Math.max(1, radius / defense.width * 100);
    const ry = Math.max(1, radius / defense.height * 100);
    const hits = [];
    defense.zombies.slice().forEach(function (z) {
      const dx = (z.x - cx) / rx;
      const dy = (z.y - cy) / ry;
      if (dx * dx + dy * dy <= 1) hits.push(z);
    });
    hits.forEach(function (z) {
      if (slowChance && Math.random() < slowChance) {
        z.slowUntil = now + 2200;
        if (z.el) z.el.classList.add("slow");
        window.setTimeout(function () {
          if (z.el) z.el.classList.remove("slow");
        }, 2200);
      }
      damageMonster(z, dmg, now);
    });
    return hits;
  }

  function pickFrontmost(count) {
    const alive = defense.zombies.filter(function (z) { return !z.dead; });
    alive.sort(function (a, b) { return a.x - b.x; });
    return alive.slice(0, count);
  }

  function fireBullet() {
    const now = Date.now();
    const bullet = CONFIG.BULLETS[defense.equipped] || CONFIG.BULLETS[DEFAULT_SYMBOL];
    defense.lastShot = now;
    defense.strikeAt = (defense.strikeAt || 0) + 1;
    strikeRobot(defense.strikeAt);

    const muzzle = robotMuzzle();
    const targets = pickFrontmost(bullet.shots || 1);

    if (!targets.length) {
      tracerShot(muzzle.x, muzzle.y, attackLine() + 16, muzzle.y, bullet);
      audio.shoot(640);
      return;
    }

    targets.forEach(function (t) {
      tracerShot(muzzle.x, muzzle.y, t.x, t.y, bullet);
      const killed = damageMonster(t, bullet.damage, now);
      if (bullet.splash) {
        applyArea(t.x, t.y, bullet.splash, Math.max(1, Math.round(bullet.damage * 0.5)), bullet.slowChance, now);
      }
      if (bullet.pierce) {
        const extra = pickFrontmost(bullet.pierce + 1);
        extra.forEach(function (o) {
          if (o === t || o.dead) return;
          damageMonster(o, Math.max(1, Math.round(bullet.damage * 0.6)), now);
        });
      }
      if (killed) audio.shoot(1200 + Math.random() * 160);
    });

    audio.shoot(920);
    if (targets.length) {
      defenseMsg(bullet.name + "命中 " + targets.length + " 只怪兽" + (bullet.splash ? "，附带溅射" : ""));
    }
  }

  function updateMonster(dt) {
    const now = Date.now();
    const line = attackLine();
    const w = defense.width;
    for (let i = defense.zombies.length - 1; i >= 0; i -= 1) {
      const z = defense.zombies[i];
      if (!z || z.dead) continue;
      const slow = now < z.slowUntil ? 0.55 : 1;
      z.x -= z.speed * slow * dt * 16;
      let px = z.x / 100 * w;
      if (z.x <= line) {
        z.x = line;
        px = line / 100 * w;
        moveMonster(z, px, z.py);
        breachRobot(z);
        continue;
      }
      moveMonster(z, px, z.py);
    }
  }

  function gameLoop(ts) {
    if (defense.over) {
      defense.rafId = 0;
      return;
    }
    defense.rafId = window.requestAnimationFrame(gameLoop);
    const last = defense.lastFrame || ts;
    const dt = Math.min(0.05, Math.max(0, (ts - last) / 1000));
    defense.lastFrame = ts;

    if (!defense.paused) {
      updateMonster(dt);

      defense.spawnAcc += dt * 1000;
      if (defense.spawnAcc >= DEF.SPAWN_INTERVAL) {
        defense.spawnAcc = 0;
        spawnMonster();
      }

      defense.waveAcc += dt * 1000;
      if (defense.waveAcc >= DEF.WAVE_INTERVAL) {
        defense.waveAcc = 0;
        defense.wave += 1;
        spawnMonster();
        spawnMonster();
        if (defense.wave % 3 === 0) spawnMonster();
        defenseMsg("第 " + defense.wave + " 波怪兽来袭！");
        renderBase();
      }

      const bullet = CONFIG.BULLETS[defense.equipped] || CONFIG.BULLETS[DEFAULT_SYMBOL];
      if (defense.zombies.length && Date.now() - defense.lastShot >= bullet.cooldown) fireBullet();
    }
  }

  function defenseLose() {
    if (defense.over) return;
    defense.over = true;
    defense.paused = true;
    clearTimers();
    const r = defenseRefs();
    r.pauseBtn.disabled = true;
    r.pauseBtn.textContent = "已结束";
    r.pauseBtn.classList.remove("is-active");
    defenseMsg("机器人全部被击毁 · 本局淘汰 " + defense.kills + " 只怪兽");
    audio.lose();
  }

  defense.reset = function () {
    clearTimers();
    if (defense.rafId) {
      window.cancelAnimationFrame(defense.rafId);
      defense.rafId = 0;
    }
    defense.zombies.forEach(function (z) {
      z.dead = "removed";
      if (z.el) {
        z.el.remove();
        z.el = null;
        z.hpEl = null;
      }
    });
    defense.zombies = [];
    const r = defenseRefs();
    r.shotLayer.textContent = "";
    r.zombieLayer.textContent = "";
    r.wall.classList.remove("is-hit");
    defense.hp = DEF.BASE_HP;
    defense.kills = 0;
    defense.wave = 1;
    defense.paused = false;
    defense.over = false;
    defense.seq = 0;
    defense.equipped = DRAW.equipped || DEFAULT_SYMBOL;
    defense.lastShot = 0;
    measureField();
    defense.spawnAcc = 0;
    defense.waveAcc = 0;
    defense.lastFrame = 0;
    defense.strikeAt = 0;
    renderRobots();
    r.pauseBtn.disabled = false;
    r.pauseBtn.textContent = "暂停";
    r.pauseBtn.classList.remove("is-active");
    for (let i = 0; i < 3; i += 1) spawnMonster();
    renderBase();
    defenseMsg("抽取子弹，机器人开火迎击");
    defense.rafId = window.requestAnimationFrame(gameLoop);
  };

  defense.togglePause = function () {
    if (defense.over) return;
    defense.paused = !defense.paused;
    const r = defenseRefs();
    r.pauseBtn.textContent = defense.paused ? "继续" : "暂停";
    r.pauseBtn.classList.toggle("is-active", defense.paused);
    defenseMsg(defense.paused ? "战场已暂停" : "战斗继续！");
    if (defense.paused) {
      const b = CONFIG.BULLETS[defense.equipped] || CONFIG.BULLETS[DEFAULT_SYMBOL];
      defense.lastShot = Date.now() - b.cooldown;
    } else {
      defense.lastFrame = 0;
    }
  };

  defense.setDifficulty = function (level) {
    const lv = Number(level);
    if (!CONFIG.DIFFICULTY[lv]) return;
    defense.difficulty = lv;
    const r = defenseRefs();
    Array.prototype.forEach.call(r.diff.querySelectorAll(".dif-btn"), function (btn) {
      const on = Number(btn.dataset.level) === lv;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", String(on));
    });
    defenseMsg("怪兽强度： " + diffCfg().name);
  };

  defense.init = function () {
    const r = defenseRefs();
    r.diff.addEventListener("click", function (event) {
      const btn = event.target.closest(".dif-btn");
      if (!btn) return;
      defense.setDifficulty(btn.dataset.level);
    });
    r.pauseBtn.addEventListener("click", defense.togglePause);
    r.resetBtn.addEventListener("click", defense.reset);
    window.addEventListener("resize", function () {
      measureField();
      if (DRAW.spinning) return;
      measureReel();
      DRAW.reelOffset = settledOffsetFor(CONFIG.BULLET_ORDER.indexOf(DRAW.equipped));
      refs.reelStrip.style.transform = "translate3d(" + DRAW.reelOffset.toFixed(1) + "px, 0, 0)";
    });
    if (window.ResizeObserver) {
      const ro = new window.ResizeObserver(function () {
        if (DRAW.spinning) return;
        measureReel();
        DRAW.reelOffset = settledOffsetFor(CONFIG.BULLET_ORDER.indexOf(DRAW.equipped));
        refs.reelStrip.style.transform = "translate3d(" + DRAW.reelOffset.toFixed(1) + "px, 0, 0)";
      });
      if (refs.reelStrip && refs.reelStrip.parentElement) ro.observe(refs.reelStrip.parentElement);
    }
    defense.reset();
    defense.setDifficulty(defense.difficulty);
  };

  function spawnStars() {
    const layer = refs.stars;
    if (!layer || layer.childElementCount) return;
    const count = Math.min(110, Math.max(40, Math.round(defense.width / 4)));
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i += 1) {
      const p = document.createElement("span");
      const far = Math.random() < 0.65;
      const size = far ? 1 + Math.random() * 1.4 : 1.8 + Math.random() * 2.4;
      p.className = "star" + (far ? " is-far" : "");
      p.style.left = (Math.random() * 100).toFixed(2) + "%";
      p.style.top = (Math.random() * 100).toFixed(2) + "%";
      p.style.width = size.toFixed(1) + "px";
      p.style.height = size.toFixed(1) + "px";
      p.style.animationDuration = (2.4 + Math.random() * 5).toFixed(2) + "s";
      p.style.animationDelay = (-Math.random() * 8).toFixed(2) + "s";
      if (!far) p.style.boxShadow = "0 0 6px rgb(220 240 255 / 90%)";
      frag.appendChild(p);
    }
    layer.appendChild(frag);
  }

  function init() {
    renderLadder();
    buildReel();
    measureField();
    spawnStars();
    renderEquipped(false);
    defense.equip(DRAW.equipped);
    defense.init();
    refs.drawBtn.addEventListener("click", drawBullet);
    DRAW.reelOffset = settledOffsetFor(CONFIG.BULLET_ORDER.indexOf(DRAW.equipped));
    refs.reelStrip.style.transform = "translate3d(" + DRAW.reelOffset.toFixed(1) + "px, 0, 0)";
  }

  document.addEventListener("DOMContentLoaded", init);
})();