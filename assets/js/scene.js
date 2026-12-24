/* The living scene from Space Shoot 4: a ship falls, Magus shoots it, the reel decides what it was.
   Drawn on a small canvas, one canvas pixel per art pixel, then blown up by a whole number. */
(function () {
  var SHIPS = [
    { name: "Rust Bucket", rank: "Common", pts: "+100", c: "#c3c9d4", odds: 45 },
    { name: "Goth Moth", rank: "Uncommon", pts: "+250", c: "#58d66b", odds: 25 },
    { name: "Boo Ray", rank: "Rare", pts: "+600", c: "#74c2ff", odds: 15 },
    { name: "Hex Machina", rank: "Epic", pts: "+1,500", c: "#cb8cff", odds: 8.9 },
    { name: "Hearse Power", rank: "Legendary", pts: "+5,000", c: "#ff9a2e", odds: 4 },
    { name: "Battitude", rank: "Mythic", pts: "+15,000", c: "#ff6f8e", odds: 1.6 },
    { name: "Gold Digger", rank: "Secret", pts: "+50,000", c: "#ffe45c", odds: 0.5 }
  ];
  function roll() {
    var r = Math.random() * 100, i = 0;
    while (i < 6 && (r -= SHIPS[i].odds) > 0) i++;
    return i;
  }
  window.SS4 = { ships: SHIPS, roll: roll };

  var still = matchMedia("(prefers-reduced-motion: reduce)");

  window.SS4.scene = function (canvas, o) {
    var box = canvas.parentElement, g = canvas.getContext("2d"), label = o.label;
    var W = 0, H = 0, S = 1, feet = 0, img = {}, waiting = 0, running = false, last = 0, t = 0, raf = 0;
    var me = { x: 0, goal: 0, cast: -1, face: 1, moving: false };
    var ship = null, bolts = [], booms = [], coins = [], wisps = [], stars = [], busy = 0, pause = 0.6, look = 0, lookNow = 0;

    function load(n, src) {
      waiting++;
      var i = img[n] = new Image();
      i.onload = i.onerror = function () { if (--waiting === 0) ready(); };
      i.src = o.base + src + ".webp";
    }

    function spr(n, w, h, f, x, y, flip) {
      var i = img[n];
      if (!i.naturalWidth) return;
      x = Math.round(x); y = Math.round(y);
      if (flip) { g.save(); g.translate(x + w, y); g.scale(-1, 1); g.drawImage(i, f * w, 0, w, h, 0, 0, w, h); g.restore(); }
      else g.drawImage(i, f * w, 0, w, h, x, y, w, h);
    }
    function pic(n, x, y) { if (img[n].naturalWidth) g.drawImage(img[n], Math.round(x), Math.round(y)); }
    function zone() { return o.zone(W, H, S); }

    function size() {
      var rw = box.clientWidth, rh = box.clientHeight;
      if (!rw || !rh) return;
      S = o.scale(rw, rh);
      W = Math.ceil(rw / S); H = Math.ceil(rh / S);
      canvas.width = W; canvas.height = H;
      canvas.style.width = W * S + "px"; canvas.style.height = H * S + "px";
      feet = o.feet(W, H, S);
      stars = [];
      for (var i = 0; i < W * H / 420; i++) stars.push([(i * 137.5) % W | 0, (i * i * 7.3) % Math.max(1, H - 190) | 0, i % 3]);
      wisps = o.window ? [[0.2, 30], [0.75, 55]] : [[0.1, 34], [0.42, 60], [0.63, 28], [0.9, 70]];
      var z = zone();
      if (!me.x || me.x < z[0] || me.x > z[1]) me.x = me.goal = z[0] + (z[1] - z[0]) * 0.35;
      draw();
    }

    function spawn() {
      var z = zone();
      ship = { x: z[0] + Math.random() * (z[1] - z[0]), y: o.top(W, H, S) - 60, v: o.window ? 13 : 17, f: Math.random() * 7 | 0, n: 0, hit: 0, kind: 0 };
    }
    function shoot() {
      if (me.cast >= 0) return;
      me.cast = 0; me.moving = false;
      bolts.push({ x: me.x + 10 * me.face, y: feet - 80, wait: 0.12 });
    }
    function say(i, x, y) {
      if (!label) return;
      var s = SHIPS[i], b = document.createElement("b"), p = document.createElement("span");
      b.textContent = s.name; b.style.color = s.c; p.textContent = s.pts;
      label.replaceChildren(b, p);
      label.style.left = Math.round(Math.min(Math.max(x * S, 90), W * S - 90)) + "px";
      label.style.top = Math.round(y * S) + "px";
      label.classList.remove("show"); void label.offsetWidth; label.classList.add("show");
    }

    function step(dt) {
      t += dt; busy -= dt;
      lookNow += (look - lookNow) * Math.min(1, dt * 4);
      if (!ship && (pause -= dt) < 0) spawn();
      if (ship) {
        if (!ship.hit) {
          ship.y += ship.v * dt;
          if ((ship.n += dt) > 0.11) { ship.n = 0; ship.f = (ship.f + 1) % 7; }
          if (busy < 0) {
            me.goal = ship.x - 10 * me.face;
            if (Math.abs(me.x - me.goal) < 3 && !bolts.length && ship.y > o.top(W, H, S) + 6) shoot();
          }
          if (ship.y > feet - 60) { booms.push({ x: ship.x, y: ship.y, t: 0 }); ship = null; pause = 0.9; }
        } else {
          /* the reel slows down and stops on what it really was */
          ship.hit += dt;
          var turns = [0.05, 0.1, 0.16, 0.23, 0.32, 0.43, 0.56], k = 0;
          while (k < 7 && ship.hit > turns[k]) k++;
          ship.f = (ship.kind + k) % 7;
          if (k === 7 && !ship.told) { ship.told = true; say(ship.kind, ship.x, ship.y + 37); }
          if (ship.hit > 1.25) {
            booms.push({ x: ship.x, y: ship.y, t: 0 });
            for (var c = 0; c < (ship.kind > 4 ? 14 : 0); c++) coins.push({ x: ship.x, y: ship.y, vx: (Math.random() - 0.5) * 90, vy: -40 - Math.random() * 70, a: Math.random() * 8, old: 0 });
            ship = null; pause = 0.7;
          }
        }
      }
      var d = me.goal - me.x, run = 78 * dt;
      me.moving = me.cast < 0 && Math.abs(d) > 2;
      if (me.moving) { me.face = d > 0 ? 1 : -1; me.x += Math.abs(d) < run ? d : run * me.face; }
      if (me.cast >= 0 && (me.cast += dt) > 0.32) me.cast = -1;
      bolts = bolts.filter(function (b) {
        if ((b.wait -= dt) > 0) return true;
        b.y -= 210 * dt;
        if (ship && !ship.hit && Math.abs(b.x - ship.x) < 30 && Math.abs(b.y - ship.y) < 26) { ship.hit = 0.001; ship.kind = roll(); return false; }
        return b.y > -50;
      });
      booms = booms.filter(function (b) { return (b.t += dt) < 0.48; });
      coins = coins.filter(function (c) {
        c.vy += 190 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.a += dt * 14;
        if (c.y > feet - 6 && c.vy > 0) { c.y = feet - 6; c.vy *= -0.4; c.vx *= 0.6; c.old++; }
        return c.old < 5;
      });
    }

    function draw() {
      g.imageSmoothingEnabled = false;
      var p = lookNow, bw = 480, bh = 225, base = o.window ? H + 34 : H - 8;
      g.fillStyle = "#0b0616"; g.fillRect(0, 0, W, H);
      stars.forEach(function (s) { g.fillStyle = ["#4a2a8f", "#8f8cf0", "#f4ead2"][s[2]]; if ((s[0] + (t | 0)) % 9) g.fillRect(s[0], s[1], 1, 1); });
      pic("bg", (W - bw) * (o.window ? 0.24 : 0.5) - p * 4, base - bh);
      if (!o.window) {
        var m = o.moon(W, H, S), gx = W * 0.56 - p * 14;
        pic("l-moon", m[0] - p * 7, m[1]);
        pic("l-tree", -14 - p * 12, H - 186);
        pic("l-crypt", W - 100 - p * 12, H - 147);
        pic("l-graves", gx, H - 93);
        spr("crow", 32, 32, t % 5 > 4.3 ? 4 + ((t * 8 | 0) % 3) : (t * 5 | 0) % 4, gx + 34, H - 122);
      }
      wisps.forEach(function (w, i) { g.globalAlpha = 0.6; spr("wisp", 24, 32, (t * 8 + i | 0) % 6, W * w[0] + Math.sin(t * 0.7 + i * 2) * 9 - p * 9, feet - w[1] - 40 + Math.sin(t + i) * 5); g.globalAlpha = 1; });
      if (!o.window) for (var x = -20 - Math.round(p * 18); x < W; x += 256) pic("l-ground-menu", x, H - 50);
      if (ship) spr("ships", 72, 72, ship.f, ship.x - 36, ship.y - 36 + (ship.hit && ship.hit < 0.2 ? Math.sin(ship.hit * 90) * 2 : 0));
      bolts.forEach(function (b) { if (b.wait <= 0) spr("bolt", 24, 40, (t * 16 | 0) % 4, b.x - 12, b.y - 20); });
      var x0 = me.x - 48, y0 = feet - 90, flip = me.face < 0;
      if (me.cast >= 0) spr("h-magus", 96, 96, 6 + Math.min(3, me.cast / 0.08 | 0), x0, y0, flip);
      else if (me.moving) spr("magus-run", 96, 96, (t / 0.07 | 0) % 8, x0, y0, flip);
      else spr("h-magus", 96, 96, (t / 0.13 | 0) % 6, x0, y0, flip);
      booms.forEach(function (b) { spr("boom", 96, 96, Math.min(7, b.t / 0.06 | 0), b.x - 48, b.y - 48); });
      coins.forEach(function (c) { spr("coin", 24, 24, (c.a | 0) % 8, c.x - 12, c.y - 12); });
      if (!o.window) { g.globalAlpha = 0.75; for (var f = -((t * 6 | 0) % 256); f < W; f += 256) pic("l-fog", f, H - 62); g.globalAlpha = 1; }
    }

    function frame(now) {
      if (!running) return;
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      step(dt); draw(); raf = requestAnimationFrame(frame);
    }
    function go(on) {
      on = on && !still.matches && !document.hidden;
      if (on === running) return;
      running = on;
      if (on) { last = performance.now(); raf = requestAnimationFrame(frame); } else cancelAnimationFrame(raf);
    }
    var seen = false;
    function ready() {
      size();
      /* first picture: a ship already on its way down. Also what people see who switched motion off */
      var z = zone();
      ship = { x: z[0] + (z[1] - z[0]) * (o.window ? 0.75 : 0.55), y: o.top(W, H, S) + (o.window ? 0 : 18), v: o.window ? 13 : 17, f: 5, n: -0.6, hit: 0, kind: 0 };
      draw();
      canvas.classList.add("on");
      new ResizeObserver(size).observe(box);
      new IntersectionObserver(function (l) { seen = l[l.length - 1].isIntersecting; go(seen); }).observe(box);
      document.addEventListener("visibilitychange", function () { go(seen); });
      still.addEventListener("change", function () { go(seen); });
    }

    var pad = o.pad || box;
    pad.addEventListener("pointermove", function (e) {
      var r = box.getBoundingClientRect(), x = (e.clientX - r.left) / S, z = zone();
      look = Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1));
      if (e.pointerType === "mouse" && x > z[0] - 20 && x < z[1] + 20) { me.goal = Math.min(z[1], Math.max(z[0], x)); busy = 2.5; }
    });
    pad.addEventListener("pointerdown", function (e) {
      if (e.target.closest("a,button")) return;
      var r = box.getBoundingClientRect(), z = zone();
      me.goal = Math.min(z[1], Math.max(z[0], (e.clientX - r.left) / S)); busy = 3; shoot();
    });

    ["h-magus", "magus-run", "bolt", "ships", "boom", "coin", "wisp"]
      .concat(o.window ? [] : ["l-moon", "l-tree", "l-crypt", "l-graves", "l-ground-menu", "l-fog", "crow"])
      .forEach(function (n) { load(n, "spr/" + n); });
    load("bg", "bg/menu");
  };
})();
