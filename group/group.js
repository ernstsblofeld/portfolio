// Page interne /group : filtre des sites par hébergement. Sans JavaScript, la liste complète reste lisible.
(() => {
  const bar = document.querySelector(".filters");
  const status = document.querySelector(".status");
  const sites = [...document.querySelectorAll(".site")];
  const families = [...document.querySelectorAll(".family")];
  const chips = [...bar.querySelectorAll(".chip")];
  const total = sites.length;
  const word = n => (n > 1 ? `${n} sites` : `${n} site`);

  // Chaque ligne a son nom de transition, pour glisser à sa nouvelle place quand le filtre change
  sites.forEach((site, i) => { site.style.viewTransitionName = `site-${i}`; });
  families.forEach((family, i) => { family.querySelector("h2").style.viewTransitionName = `famille-${i}`; });

  for (const chip of chips) {
    const key = chip.dataset.filter;
    const n = key === "tous" ? total : sites.filter(s => s.dataset.host === key).length;
    chip.querySelector(".n").textContent = n;
    if (!n) chip.hidden = true;
  }

  const apply = key => {
    for (const site of sites) site.hidden = key !== "tous" && site.dataset.host !== key;
    for (const family of families) family.hidden = !family.querySelector(".site:not([hidden])");
    for (const chip of chips) chip.setAttribute("aria-pressed", String(chip.dataset.filter === key));
    const shown = sites.filter(s => !s.hidden).length;
    status.textContent = key === "tous" ? `${word(total)}.` : `${word(shown)} sur ${total}.`;
  };

  bar.addEventListener("click", event => {
    const chip = event.target.closest(".chip");
    if (!chip || chip.getAttribute("aria-pressed") === "true") return;
    const run = () => apply(chip.dataset.filter);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (document.startViewTransition && !calm) document.startViewTransition(run);
    else run();
  });

  bar.hidden = false;
  apply("tous");
})();
