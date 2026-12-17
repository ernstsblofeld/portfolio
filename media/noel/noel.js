/* Vignette vidéo de Noël. S'affiche jusqu'au 31 décembre 2026 à minuit (heure de Genève),
   puis ne fait plus rien : aucune suppression manuelle n'est nécessaire.
   Usage : <script src="/noel/noel.js" defer></script>  (option : data-position="left") */
/* Neige : petits flocons blancs qui tombent doucement sur toute la page, jusqu'au 31 décembre 2026
   à minuit (heure de Genève). Désactivée si le visiteur a demandé moins d'animations. Ne gêne aucun clic. */
(function () {
  "use strict";
  if (Date.now() >= Date.parse("2027-01-01T00:00:00+01:00")) return;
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

    /* Un flocon dessiné une fois : cœur blanc, bord doux */
    var R = 32;
    var modele = document.createElement("canvas");
    modele.width = modele.height = R * 2;
    var m = modele.getContext("2d");
    var g = m.createRadialGradient(R, R, 0, R, R, R);
    g.addColorStop(0, "rgba(255,255,255,1)");
    if (clair) {
      g.addColorStop(0.42, "rgba(255,255,255,1)");
      g.addColorStop(0.55, "rgba(150,168,192,.95)");
      g.addColorStop(1, "rgba(150,168,192,0)");
    } else {
      g.addColorStop(0.45, "rgba(255,255,255,.95)");
      g.addColorStop(0.7, "rgba(225,232,242,.45)");
      g.addColorStop(1, "rgba(160,175,195,0)");
    }
    m.fillStyle = g;
    m.beginPath();
    m.arc(R, R, R, 0, Math.PI * 2);
    m.fill();

    var dpr = 1, L = 0, H = 0, flocons = [];
    function nouveau(enHaut) {
      var r = 1 + Math.pow(Math.random(), 2.2) * 3.2;          /* surtout des petits flocons */
      return {
        x: Math.random() * L,
        y: enHaut ? -10 - Math.random() * 40 : Math.random() * H,
        r: r,
        v: 18 + r * 14 + Math.random() * 12,                    /* pixels par seconde */
        a: 0.45 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        amp: 6 + Math.random() * 18,
        freq: 0.25 + Math.random() * 0.5
      };
    }
    function dimensionner() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      L = window.innerWidth;
      H = window.innerHeight;
      toile.width = Math.round(L * dpr);
      toile.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var voulu = Math.max(25, Math.min(110, Math.round(L * H / 14000)));
      while (flocons.length < voulu) flocons.push(nouveau(false));
      flocons.length = voulu;
    }
    dimensionner();
    window.addEventListener("resize", dimensionner);

    var avant = 0, t = 0, vent = 0;
    function image(ms) {
      var dt = avant ? Math.min((ms - avant) / 1000, 0.05) : 0.016;
      avant = ms;
      t += dt;
      vent = Math.sin(t * 0.13) * 10;
      ctx.clearRect(0, 0, L, H);
      for (var i = 0; i < flocons.length; i++) {
        var f = flocons[i];
        f.y += f.v * dt;
        f.x += vent * dt * (f.r / 2);
        if (f.y - f.r > H || f.x < -30 || f.x > L + 30) { flocons[i] = f = nouveau(true); }
        var x = f.x + Math.sin(t * f.freq * Math.PI * 2 * 0.5 + f.phase) * f.amp;
        var d = f.r * 2.4;
        ctx.globalAlpha = f.a;
        ctx.drawImage(modele, x - d / 2, f.y - d / 2, d, d);
      }
      ctx.globalAlpha = 1;
      if (Date.now() >= Date.parse("2027-01-01T00:00:00+01:00")) { toile.remove(); return; }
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
