// Small progressive enhancements for the LeoGart home page. Everything works as plain HTML without this file.
// 1) mobile menu, 2) category switcher + selection from the hero codes, 3) lane marking draw, 4) mobile call bar.

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const phone = window.matchMedia("(max-width: 767px)");

/* 1. Mobile menu */
function initMenu(): void {
  const toggle = document.querySelector<HTMLButtonElement>("[data-menu-toggle]");
  const panel = document.querySelector<HTMLElement>("[data-menu]");
  if (!toggle || !panel) return;

  const setOpen = (open: boolean, returnFocus = true): void => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Закрити меню" : "Відкрити меню");
    panel.hidden = !open;
    if (open) panel.querySelector<HTMLElement>("a, [tabindex='0']")?.focus();
    else if (returnFocus) toggle.focus();
  };

  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
  panel.querySelectorAll<HTMLAnchorElement>("[data-menu-link]").forEach((a) =>
    a.addEventListener("click", () => setOpen(false, false)),
  );
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") setOpen(false);
  });
  window.matchMedia("(min-width: 1200px)").addEventListener("change", (e) => {
    if (e.matches) setOpen(false, false);
  });
}

/* 2. Categories: segmented switcher on phones, highlighted row everywhere */
function initCategories(): void {
  const root = document.querySelector<HTMLElement>("[data-cats]");
  const tablist = root?.querySelector<HTMLElement>("[data-cats-tabs]");
  if (!root || !tablist) return;
  const rows = [...root.querySelectorAll<HTMLElement>("[data-cat]")];
  const tabs = [...tablist.querySelectorAll<HTMLButtonElement>("[data-cat-tab]")];
  let active = rows[0]?.dataset.cat ?? "";

  const render = (focusTab = false): void => {
    rows.forEach((row) => row.classList.toggle("is-active", row.dataset.cat === active));
    tabs.forEach((tab) => {
      const on = tab.dataset.catTab === active;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
      if (on && focusTab) tab.focus();
    });
  };

  const applyMode = (): void => {
    const tabbed = phone.matches;
    root.classList.toggle("cats-tabbed", tabbed);
    tablist.hidden = !tabbed;
    rows.forEach((row) => {
      if (tabbed) {
        row.setAttribute("role", "tabpanel");
        row.setAttribute("aria-labelledby", `tab-${row.dataset.cat}`);
      } else {
        row.removeAttribute("role");
        row.removeAttribute("aria-labelledby");
      }
    });
    render();
  };

  const select = (id: string, focusTab = false): void => {
    if (!rows.some((r) => r.dataset.cat === id)) return;
    active = id;
    render(focusTab);
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => select(tab.dataset.catTab ?? "", false));
    tab.addEventListener("keydown", (e) => {
      let next = -1;
      if (e.key === "ArrowRight") next = (i + 1) % tabs.length;
      else if (e.key === "ArrowLeft") next = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = tabs.length - 1;
      if (next < 0) return;
      e.preventDefault();
      select(tabs[next].dataset.catTab ?? "", true);
    });
  });

  // Hero codes: open the matching row, then scroll to it (on phones, to the switcher).
  document.querySelectorAll<HTMLAnchorElement>("[data-cat-link]").forEach((link) => {
    link.addEventListener("click", (e) => {
      const id = link.dataset.catLink ?? "";
      e.preventDefault();
      select(id);
      const target = phone.matches ? root : document.getElementById(id);
      target?.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "start" });
      history.replaceState(null, "", `#${id}`);
    });
  });

  const fromHash = location.hash.slice(1);
  if (rows.some((r) => r.dataset.cat === fromHash)) active = fromHash;
  phone.addEventListener("change", applyMode);
  applyMode();
  // On wide screens no row is marked until the visitor picks one.
  if (!phone.matches && !fromHash) rows.forEach((row) => row.classList.remove("is-active"));
}

/* 3. Lane marking in #how-it-works: drawn once at 30% visibility */
function initRoad(): void {
  const road = document.querySelector<HTMLElement>("[data-road]");
  if (!road) return;
  if (reduceMotion.matches || !("IntersectionObserver" in window)) {
    road.classList.add("is-drawn");
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        road.classList.add("is-drawn");
        io.disconnect();
      }
    },
    { threshold: 0.3 },
  );
  io.observe(road);
}

/* 4. Mobile call bar: shown after the hero, hidden at #contact */
function initCallBar(): void {
  const bar = document.querySelector<HTMLElement>("[data-callbar]");
  const hero = document.getElementById("hero");
  const contact = document.getElementById("contact");
  if (!bar || !hero || !contact || !("IntersectionObserver" in window)) {
    bar?.classList.add("is-shown");
    return;
  }
  let heroVisible = true;
  let contactVisible = false;
  const update = (): void => {
    bar.classList.toggle("is-shown", !heroVisible && !contactVisible);
  };
  new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; update(); }, { threshold: 0 }).observe(hero);
  new IntersectionObserver(([e]) => { contactVisible = e.isIntersecting; update(); }, { threshold: 0 }).observe(contact);
}

initMenu();
initCategories();
initRoad();
initCallBar();

// FutureLink on touch screens: a tap shows the «Розділ у розробці» note for 2 s (hover does not exist on phones)
document.querySelectorAll<HTMLElement>('.future-link').forEach((el) => {
  let t: number | undefined;
  el.addEventListener('click', () => {
    el.classList.add('is-tapped');
    window.clearTimeout(t);
    t = window.setTimeout(() => el.classList.remove('is-tapped'), 2000);
  });
});
