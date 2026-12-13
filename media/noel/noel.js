/* Vignette vidéo de Noël. S'affiche jusqu'au 31 décembre 2026 à minuit (heure de Genève),
   puis ne fait plus rien : aucune suppression manuelle n'est nécessaire.
   Usage : <script src="/noel/noel.js" defer></script>  (option : data-position="left") */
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
