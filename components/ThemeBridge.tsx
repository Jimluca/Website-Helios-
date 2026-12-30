"use client";

import { useEffect } from "react";
import { APP_URL } from "@/lib/app-links";
import { THEME_KEY } from "./ThemeToggle";

// Licht of donker van deze site gaat mee naar de Studiekeuzetest en naar het platform:
// - De Studiekeuzetest (<helios-studiekeuzetest>) en de Studieswiper (<helios-studieswiper>) krijgen het attribuut theme="dark" of "light" en wisselt mee als je
//   op de knop drukt. Zonder dat attribuut volgt de test de instelling van de organisatie in Helios.
// - Een link naar het platform (inloggen, aanmelden, bestellen) krijgt ?thema=dark of light mee, maar alleen als je zelf
//   op de knop hebt gedrukt. Het platform neemt die keuze over, ook in je account na het inloggen.
export default function ThemeBridge() {
  useEffect(() => {
    const root = document.documentElement;
    const theme = () => (root.dataset.theme === "dark" ? "dark" : "light");

    const syncTests = () => {
      document.querySelectorAll("helios-studiekeuzetest, helios-studieswiper").forEach((el) => {
        if (el.getAttribute("theme") !== theme()) el.setAttribute("theme", theme());
      });
    };
    syncTests();

    const themeObserver = new MutationObserver(syncTests);
    themeObserver.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    // De test kan later in de pagina komen (bijv. na een paginawissel).
    const pageObserver = new MutationObserver(syncTests);
    pageObserver.observe(document.body, { childList: true, subtree: true });

    let appOrigin = "";
    try {
      appOrigin = new URL(APP_URL).origin;
    } catch {}

    const onLink = (e: Event) => {
      const link = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || !appOrigin) return;
      let chosen: string | null = null;
      try {
        chosen = sessionStorage.getItem(THEME_KEY);
      } catch {}
      if (chosen !== "dark" && chosen !== "light") return;
      try {
        const url = new URL(link.href);
        if (url.origin !== appOrigin) return;
        url.searchParams.set("thema", chosen);
        link.href = url.toString();
      } catch {}
    };
    // Vóór het volgen van de link, ook bij middelklik en "openen in nieuw tabblad" via het toetsenbord.
    document.addEventListener("click", onLink, true);
    document.addEventListener("auxclick", onLink, true);

    return () => {
      themeObserver.disconnect();
      pageObserver.disconnect();
      document.removeEventListener("click", onLink, true);
      document.removeEventListener("auxclick", onLink, true);
    };
  }, []);

  return null;
}
