"use client";

import { useEffect } from "react";

// "Test sluiten" in de Studiekeuzetest (modus "pagina"): het script van Helios stuurt dan het event "helios:afgesloten"
// en gaat daarna naar de homepage. Kwam de bezoeker van een andere pagina op deze site (bijv. de homepage of Helios
// Next), dan gaan we liever terug naar die pagina, net als "vorige" in de browser. Kwam hij van buiten (een flyer,
// QR-code of gedeelde link), dan laten we het script gewoon naar de homepage gaan.
export default function StudiekeuzetestClose() {
  useEffect(() => {
    const onClose = (e: Event) => {
      let fromThisSite = false;
      try {
        fromThisSite = !!document.referrer && new URL(document.referrer).origin === window.location.origin;
      } catch {}
      if (!fromThisSite || window.history.length < 2) return;
      e.preventDefault();
      window.history.back();
    };
    document.addEventListener("helios:afgesloten", onClose);
    return () => document.removeEventListener("helios:afgesloten", onClose);
  }, []);

  return null;
}
