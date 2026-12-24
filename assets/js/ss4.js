(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var calm = matchMedia("(prefers-reduced-motion: reduce)");

  /* your system first */
  var ua = navigator.userAgent, os = /iPhone|iPod/.test(ua) ? "iphone" : /Windows/.test(ua) ? "windows" : /Macintosh/.test(ua) && navigator.maxTouchPoints < 2 ? "mac" : "";
  var mine = os && $('.gets [data-os="' + os + '"]');
  if (mine) mine.parentElement.prepend(mine);
  var line = os && $('.take [data-os="' + os + '"]');
  if (line) line.parentElement.prepend(line);

  /* the hero scene */
  SS4.scene($("#scene"), {
    base: "../assets/ss4/", label: $("#said"), pad: $(".top"),
    scale: function (w) { return w < 700 ? 2 : Math.max(2, Math.ceil(w / 480)); },
    feet: function (w, h) { return h - 38; },
    top: function (w, h, s) { return w * s > 900 ? 46 : h - 178; },
    moon: function (w, h, s) { return w * s > 900 ? [w - 178, 26] : [w - 122, h - 212]; },
    zone: function (w, h, s) { return w * s > 900 ? [w * 0.6, w - 44] : [40, w - 40]; }
  });

  /* the reel */
  var slot = $(".slot"), face = $(".slot .spr"), out = $(".slot output"), btn = $(".slot button"), busy = false;
  function show(i) { face.style.backgroundPositionX = -72 * i * (parseInt(getComputedStyle(face).getPropertyValue("--k"), 10) || 4) + "px"; }
  $(".reel").classList.remove("no-toy");
  show(4);
  function land(k) {
    var s = SS4.ships[k], b = document.createElement("b"), p = document.createElement("span");
    b.textContent = s.name; b.style.color = s.c; b.style.fontWeight = 400;
    p.textContent = s.rank + ", " + s.pts;
    out.replaceChildren(b, p); show(k); busy = false; btn.textContent = "Next one";
  }
  btn.addEventListener("click", function () {
    if (busy) return;
    busy = true;
    var k = SS4.roll(), n = 0, all = 18;
    if (calm.matches) return land(k);
    out.textContent = "...";
    (function turn() {
      show((k + 7 * 9 - (all - n)) % 7);
      if (n++ === all) return land(k);
      setTimeout(turn, 45 + n * n * 0.9);
    })();
  });

  /* heroes: the list becomes a line-up */
  var card = $(".card"), big = $(".card .spr"), items = [].slice.call(document.querySelectorAll(".crew li")), castT;
  items.forEach(function (li, i) {
    var art = $(".spr", li), b = document.createElement("button");
    b.type = "button"; b.className = "pick"; b.style.setProperty("--c", li.style.getPropertyValue("--c"));
    b.setAttribute("aria-label", $("h3", li).textContent);
    li.prepend(b); b.append(art);
    b.addEventListener("click", function () { choose(i, true); });
  });
  function choose(i, cast) {
    var li = items[i];
    items.forEach(function (o, k) { $(".pick", o).setAttribute("aria-pressed", k === i); });
    card.style.setProperty("--c", li.style.getPropertyValue("--c"));
    $(".nm", card).textContent = $("h3", li).textContent;
    $(".rk", card).textContent = $(".rk", li).textContent;
    $(".ab", card).textContent = $("p.ab", li).textContent;
    big.style.backgroundImage = $(".spr", li).style.backgroundImage;
    clearInterval(castT);
    big.style.animation = ""; big.style.backgroundPositionX = "";
    if (cast && !calm.matches) {
      var f = 6; big.style.animation = "none";
      var put = function () { big.style.backgroundPositionX = -big.offsetWidth * f + "px"; };
      put();
      castT = setInterval(function () { if (++f > 9) { clearInterval(castT); big.style.animation = ""; big.style.backgroundPositionX = ""; } else put(); }, 90);
    }
  }
  choose(innerWidth < 1280 ? 0 : 5, false);

  /* pictures open large */
  var dlg = $("dialog");
  if (dlg && dlg.showModal) {
    document.querySelectorAll(".pics a").forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var i = $("img", dlg); i.src = a.href; i.alt = $("img", a).alt;
        $("p", dlg).textContent = $("figcaption", a.parentElement).textContent;
        dlg.showModal();
      });
    });
    dlg.addEventListener("click", function (e) { if (e.target === dlg || e.target.closest("button")) dlg.close(); });
  }
})();
