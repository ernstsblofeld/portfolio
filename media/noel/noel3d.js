/* Père Noël 3D qui tourne sur lui-même, en bas à gauche. S'affiche jusqu'au 31 décembre 2026
   à minuit (heure de Genève), puis ne fait plus rien.
   Usage : <script src="/media/noel/noel3d.js" defer></script> */
(function () {
  "use strict";
  var FIN = Date.parse("2027-01-01T00:00:00+01:00");
  if (Date.now() >= FIN) return;

  var script = document.currentScript;
  var base = script && script.src ? script.src.replace(/[^/]*$/, "") : "/media/noel/";
  var CLE = "noel-3d-ferme-2026";
  try { if (window.localStorage && localStorage.getItem(CLE)) return; } catch (e) {}

  var lang = (document.documentElement.lang || "fr").slice(0, 2).toLowerCase();
  var textes = {
    fr: ["Le Père Noël en 3D", "Fermer"],
    en: ["Santa Claus in 3D", "Close"],
    de: ["Der Weihnachtsmann in 3D", "Schliessen"],
    it: ["Babbo Natale in 3D", "Chiudi"]
  };
  var t = textes[lang] || textes.fr;
  var calme = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function demarrer() {
    var style = document.createElement("link");
    style.rel = "stylesheet";
    style.href = base + "noel3d.css?v=1";
    document.head.appendChild(style);

    var lecteur = document.createElement("script");
    lecteur.type = "module";
    lecteur.src = base + "model-viewer.min.js?v=4.4.0";
    document.head.appendChild(lecteur);

    var boite = document.createElement("div");
    boite.className = "noel-3d";
    boite.setAttribute("role", "img");
    boite.setAttribute("aria-label", t[0]);

    var mv = document.createElement("model-viewer");
    mv.setAttribute("src", base + "santa3d.gltf?v=2");
    mv.setAttribute("alt", t[0]);
    mv.setAttribute("loading", "eager");
    mv.setAttribute("interaction-prompt", "none");
    mv.setAttribute("disable-zoom", "");
    mv.setAttribute("disable-tap", "");
    mv.setAttribute("camera-orbit", "0deg 72deg 100%");
    mv.setAttribute("field-of-view", "26deg");
    mv.setAttribute("exposure", "1.05");
    mv.setAttribute("shadow-intensity", "0");
    mv.setAttribute("environment-image", "neutral");
    if (!calme) {
      mv.setAttribute("auto-rotate", "");
      mv.setAttribute("auto-rotate-delay", "0");
      mv.setAttribute("rotation-per-second", "40deg");
    }
    mv.addEventListener("load", function () { boite.classList.add("is-visible"); }, { once: true });

    var fermer = document.createElement("button");
    fermer.type = "button";
    fermer.className = "noel-3d__close";
    fermer.setAttribute("aria-label", t[1]);
    fermer.textContent = "×";
    fermer.addEventListener("click", function () {
      boite.classList.remove("is-visible");
      try { localStorage.setItem(CLE, "1"); } catch (e) {}
      setTimeout(function () { boite.remove(); }, 1000);
    });

    boite.appendChild(mv);
    boite.appendChild(fermer);
    document.body.appendChild(boite);
  }

  // Après le chargement de la page, pour ne pas la ralentir
  function plusTard() {
    if ("requestIdleCallback" in window) requestIdleCallback(demarrer, { timeout: 3000 });
    else setTimeout(demarrer, 1200);
  }
  if (document.readyState === "complete") plusTard();
  else window.addEventListener("load", plusTard, { once: true });
})();
