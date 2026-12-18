/* Vignette vidéo de Noël. S'affiche jusqu'au 31 décembre 2026 à minuit (heure de Genève),
   puis ne fait plus rien : aucune suppression manuelle n'est nécessaire.
   Usage : <script src="/noel/noel.js" defer></script>  (option : data-position="left") */
/* Neige : flocons qui tombent sur toute la page jusqu'au 31 décembre 2026 à minuit (heure de Genève).
   Trois profondeurs : au loin, de petits points nets et lents ; au milieu, des flocons irréguliers qui
   tournoient avec un léger filé ; tout près, quelques gros flocons flous, comme hors de la mise au point.
   Le vent souffle par rafales douces. Désactivée si le visiteur a demandé moins d'animations. Ne gêne aucun clic. */
(function () {
  "use strict";
  var FIN = Date.parse("2027-01-01T00:00:00+01:00");
  if (Date.now() >= FIN) return;
  if (window.__noelNeige) return;
  window.__noelNeige = true;
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  function demarrer() {
    var toile = document.createElement("canvas");
    toile.className = "noel-neige";
    toile.setAttribute("aria-hidden", "true");
    var st = toile.style;
    st.position = "fixed";
    st.left = "0";
    st.top = "0";
    st.width = "100%";
    st.height = "100%";
    st.pointerEvents = "none";
    st.zIndex = "2147482990";
    document.body.appendChild(toile);
    var ctx = toile.getContext("2d");
    if (!ctx) return;

    /* Fond de page clair ? Les flocons reçoivent alors un liseré gris-bleu pour rester visibles. */
    function fondClair() {
      var els = [document.body, document.documentElement];
      for (var i = 0; i < els.length; i++) {
        var c = getComputedStyle(els[i]).backgroundColor.match(/[\d.]+/g);
        if (!c || (c.length > 3 && +c[3] === 0)) continue;
        return (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255 > 0.6;
      }
      return true;
    }
    var clair = fondClair();

    /* Modèles dessinés une fois */
    var T = 64;
    function feuille() { var c = document.createElement("canvas"); c.width = c.height = T; return c; }

    /* Point lointain : petit disque net au bord doux */
    function point() {
      var c = feuille(), m = c.getContext("2d"), g = m.createRadialGradient(32, 32, 0, 32, 32, 30);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(clair ? 0.42 : 0.5, "rgba(255,255,255,1)");
      g.addColorStop(clair ? 0.56 : 0.75, clair ? "rgba(150,168,192,.95)" : "rgba(235,240,248,.5)");
      g.addColorStop(1, "rgba(200,210,225,0)");
      m.fillStyle = g; m.beginPath(); m.arc(32, 32, 30, 0, Math.PI * 2); m.fill();
      return c;
    }
    /* Flocon irrégulier : petit agrégat aux contours bosselés, bord adouci */
    function flocon(graine) {
      var c = feuille(), m = c.getContext("2d"), n = 9, pts = [];
      for (var i = 0; i < n; i++) {
        var a = i / n * Math.PI * 2 + (Math.sin(graine * 7 + i) * 0.25);
        var r = 15 + 8 * Math.abs(Math.sin(graine * 13.7 + i * 2.3));
        pts.push([32 + Math.cos(a) * r, 32 + Math.sin(a) * r]);
      }
      m.shadowColor = clair ? "rgba(120,140,170,.9)" : "rgba(255,255,255,.9)";
      m.shadowBlur = 7;
      m.fillStyle = "rgba(255,255,255,.95)";
      m.beginPath();
      for (var j = 0; j <= n; j++) {
        var p = pts[j % n], q = pts[(j + 1) % n];
        var mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
        if (j === 0) m.moveTo(mx, my); else m.quadraticCurveTo(p[0], p[1], mx, my);
      }
      m.closePath(); m.fill();
      return c;
    }
    /* Flocon tout proche, hors de la mise au point : grand disque très flou et translucide */
    function bokeh() {
      var c = feuille(), m = c.getContext("2d"), g = m.createRadialGradient(32, 32, 0, 32, 32, 31);
      g.addColorStop(0, "rgba(255,255,255,.9)");
      g.addColorStop(0.55, "rgba(255,255,255,.55)");
      g.addColorStop(0.85, "rgba(255,255,255,.15)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      m.fillStyle = g; m.beginPath(); m.arc(32, 32, 31, 0, Math.PI * 2); m.fill();
      return c;
    }
    var mPoint = point(), mFlocons = [flocon(1), flocon(2), flocon(3), flocon(4), flocon(5)], mBokeh = bokeh();

    var dpr = 1, L = 0, H = 0, flocons = [];
    function hasard(a, b) { return a + Math.random() * (b - a); }

    /* p : 0 = au loin, 1 = au milieu, 2 = tout près */
    function nouveau(p, enHaut) {
      var f = { p: p, phase: hasard(0, 6.3), freq: hasard(0.15, 0.45), rot: hasard(0, 6.3), spin: hasard(-1.6, 1.6),
                bascule: hasard(0, 6.3), vb: hasard(0.6, 2.2) };
      if (p === 0) { f.r = hasard(0.5, 1.3); f.v = hasard(9, 20); f.a = hasard(0.35, 0.65); f.amp = hasard(3, 8); f.par = 0.35; }
      else if (p === 1) { f.r = hasard(1.8, 4.0); f.v = hasard(32, 62); f.a = hasard(0.65, 0.95); f.amp = hasard(8, 22); f.par = 0.8;
                          f.m = mFlocons[(Math.random() * mFlocons.length) | 0]; }
      else { f.r = hasard(8, 20); f.v = hasard(95, 160); f.a = hasard(clair ? 0.25 : 0.16, clair ? 0.4 : 0.34); f.amp = hasard(20, 45); f.par = 1.6; }
      f.x = hasard(-20, L + 20);
      f.y = enHaut ? -f.r * 3 - hasard(0, 60) : hasard(0, H);
      return f;
    }
    function dimensionner() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      L = window.innerWidth;
      H = window.innerHeight;
      toile.width = Math.round(L * dpr);
      toile.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var total = Math.max(40, Math.min(190, Math.round(L * H / 8000)));
      var voulu = [Math.round(total * 0.5), Math.round(total * 0.41), Math.max(4, Math.round(total * 0.09))];
      var liste = [[], [], []];
      flocons.forEach(function (f) { liste[f.p].push(f); });
      for (var p = 0; p < 3; p++) {
        while (liste[p].length < voulu[p]) liste[p].push(nouveau(p, false));
        liste[p].length = voulu[p];
      }
      flocons = liste[0].concat(liste[1], liste[2]);   /* les plus proches sont dessinés en dernier */
    }
    dimensionner();
    window.addEventListener("resize", dimensionner);

    /* Parallaxe : quand la page défile, les flocons proches suivent presque le contenu, les lointains à peine ;
       quand la souris bouge, le plan proche se décale nettement, le plan lointain très peu. */
    var DEFIL = [0.12, 0.45, 1.15], SOURIS = [5, 18, 55];
    var dernierDefil = window.pageYOffset || 0, cibleSx = 0, cibleSy = 0, sx = 0, sy = 0;
    window.addEventListener("scroll", function () {
      var y = window.pageYOffset || 0, d = y - dernierDefil;
      dernierDefil = y;
      if (Math.abs(d) > H) return;
      for (var i = 0; i < flocons.length; i++) {
        var f = flocons[i];
        f.y -= d * DEFIL[f.p];
        /* sortis par le haut en défilant vers le bas : ils reviennent par le bas, et inversement */
        if (f.y < -80) f.y += H + 80;
        else if (f.y > H + 80) f.y -= H + 80;
      }
    }, { passive: true });
    window.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      cibleSx = (e.clientX / L - 0.5) * -2;
      cibleSy = (e.clientY / H - 0.5) * -2;
    }, { passive: true });

    var avant = 0, t = 0;
    /* Vent : plusieurs ondes lentes superposées, pour des rafales irrégulières */
    function vent(t) {
      return 14 * Math.sin(t * 0.11) + 9 * Math.sin(t * 0.27 + 1.3) + 5 * Math.sin(t * 0.61 + 4.1);
    }

    function image(ms) {
      var dt = avant ? Math.min((ms - avant) / 1000, 0.05) : 0.016;
      avant = ms;
      t += dt;
      var w = vent(t);
      sx += (cibleSx - sx) * Math.min(1, dt * 2.5);
      sy += (cibleSy - sy) * Math.min(1, dt * 2.5);
      ctx.clearRect(0, 0, L, H);
      for (var i = 0; i < flocons.length; i++) {
        var f = flocons[i];
        f.y += f.v * dt;
        f.x += w * f.par * dt;
        f.rot += f.spin * dt;
        f.bascule += f.vb * dt;
        var marge = f.r * 4 + 40;
        if (f.y - f.r * 3 > H || f.x < -marge || f.x > L + marge) { flocons[i] = f = nouveau(f.p, true); if (w > 0 && Math.random() < 0.3) f.x = hasard(-marge, 0); }
        var x = f.x + Math.sin(t * f.freq * Math.PI + f.phase) * f.amp + sx * SOURIS[f.p];
        var y = f.y + sy * SOURIS[f.p] * 0.6;
        ctx.globalAlpha = f.a;
        if (f.p === 0) {
          var d0 = f.r * 2.6;
          ctx.drawImage(mPoint, x - d0 / 2, y - d0 / 2, d0, d0);
        } else if (f.p === 1) {
          /* tournoiement : rotation + aplatissement quand le flocon bascule, et léger filé dans le sens de la chute */
          var d1 = f.r * 2.8, plat = 0.45 + 0.55 * Math.abs(Math.cos(f.bascule)), file = 1 + f.v / 260;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(Math.atan2(w * f.par * 0.15, f.v) * -1);
          ctx.scale(1, file);
          ctx.rotate(f.rot);
          ctx.scale(plat, 1);
          ctx.drawImage(f.m, -d1 / 2, -d1 / 2, d1, d1);
          ctx.restore();
        } else {
          var d2 = f.r * 2.6;
          ctx.drawImage(mBokeh, x - d2 / 2, y - d2 / 2 * 1.15, d2, d2 * 1.15);
        }
      }
      ctx.globalAlpha = 1;
      if (Date.now() >= FIN) { toile.remove(); return; }
      requestAnimationFrame(image);
    }
    requestAnimationFrame(image);
  }

  if (document.body) demarrer();
  else document.addEventListener("DOMContentLoaded", demarrer);
})();

/* Vignette vidéo */
(function () {
  "use strict";
  var FIN = Date.parse("2027-01-01T00:00:00+01:00");
  if (Date.now() >= FIN) return;

  var script = document.currentScript;
  var base = script && script.src ? script.src.replace(/[^/]*$/, "") : "/noel/";
  var left = script && script.getAttribute("data-position") === "left";
  var CLE = "noel-vignette-fermee-2026";

  try { if (window.localStorage && localStorage.getItem(CLE)) return; } catch (e) {}

  var lang = (document.documentElement.lang || navigator.language || "fr").slice(0, 2).toLowerCase();
  var textes = {
    fr: ["Joyeuses fêtes !", "Fermer"],
    en: ["Happy holidays!", "Close"],
    de: ["Frohe Festtage!", "Schliessen"],
    it: ["Buone feste!", "Chiudi"]
  };
  var t = textes[lang] || textes.fr;

  function demarrer() {
    var css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = base + "noel.css?v=1";
    document.head.appendChild(css);

    var boite = document.createElement("div");
    boite.className = "noel-vignette" + (left ? " is-left" : "");
    boite.setAttribute("role", "complementary");
    boite.setAttribute("aria-label", t[0]);

    var reduit = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var media;
    if (reduit) {
      media = document.createElement("img");
      media.src = base + "pere-noel.jpg";
      media.alt = t[0];
    } else {
      media = document.createElement("video");
      media.src = base + "pere-noel.mp4";
      media.poster = base + "pere-noel.jpg";
      media.muted = true;
      media.loop = true;
      media.autoplay = true;
      media.playsInline = true;
      media.setAttribute("muted", "");
      media.setAttribute("playsinline", "");
      media.setAttribute("preload", "auto");
      media.setAttribute("aria-label", t[0]);
      media.setAttribute("disablepictureinpicture", "");
    }
    media.className = "noel-vignette__media";
    media.title = t[0];

    var fermer = document.createElement("button");
    fermer.type = "button";
    fermer.className = "noel-vignette__close";
    fermer.setAttribute("aria-label", t[1]);
    fermer.textContent = "×";
    fermer.addEventListener("click", function () {
      boite.classList.remove("is-visible");
      try { localStorage.setItem(CLE, "1"); } catch (e) {}
      if (media.pause) media.pause();
      setTimeout(function () { boite.remove(); }, 900);
    });

    boite.appendChild(media);
    boite.appendChild(fermer);
    document.body.appendChild(boite);

    function montrer() {
      boite.classList.add("is-visible");
      if (media.play) { var p = media.play(); if (p && p.catch) p.catch(function () {}); }
    }
    if (media.tagName === "VIDEO") {
      media.addEventListener("loadeddata", function () { setTimeout(montrer, 600); }, { once: true });
      setTimeout(montrer, 4000);
    } else {
      setTimeout(montrer, 600);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", demarrer);
  else demarrer();
})();
