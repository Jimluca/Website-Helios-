"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Hero van Over ons, rechts: tien zwevende glazen kaartjes rond "Helios brengt talent aan het licht", uit het ontwerp
// "Helios Kaartjes". De kaartjes zweven zacht op en neer; om de beurt licht er één op, en bij hover ook. Op een
// canvas van 1000 × 820 (--k is één ontwerppixel), zodat de tekst leesbaar blijft in de kolom; onder 700px staan de
// kaartjes in twee kolommen. Stijlen in app/pages.css ("ac-"); in het glas van de rest van de site.

type Card = { label: [string, string]; x: number; y: number; r: number; icon: ReactNode; line?: boolean };

const CARDS: Card[] = [
  {
    label: ["Ontwikkelen", "en groeien"],
    x: 40,
    y: 40,
    r: -4,
    icon: (
      <>
        <path d="M12 4 1.5 9 12 14l8.5-4.05V15h1.5V9Z" />
        <path d="M5.5 12.3v3.6C7.2 17.6 9.5 18.5 12 18.5s4.8-.9 6.5-2.6v-3.6L12 15.4Z" />
      </>
    ),
  },
  {
    label: ["Studie", "kiezen"],
    x: 345,
    y: 140,
    r: 3,
    icon: (
      <>
        <path d="M3 5c3 0 5.6.6 8.2 2.2v13C8.6 18.6 6 18 3 18Z" />
        <path d="M21 5c-3 0-5.6.6-8.2 2.2v13c2.6-1.6 5.2-2.2 8.2-2.2Z" />
      </>
    ),
  },
  {
    label: ["Beroepen", "verkennen"],
    x: 655,
    y: 20,
    r: -2,
    icon: (
      <>
        <path fillRule="evenodd" d="M9 6V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V6h4.5A1.5 1.5 0 0 1 21 7.5V11H3V7.5A1.5 1.5 0 0 1 4.5 6Zm1.5 0h3V4.5h-3Z" />
        <path d="M3 12.5h7.5V14h3v-1.5H21v6a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5Z" />
      </>
    ),
  },
  {
    label: ["Skills in kaart", "brengen"],
    x: 668,
    y: 215,
    r: 5.5,
    icon: (
      <>
        <rect x="3.5" y="13" width="4" height="7.5" rx="1.2" />
        <rect x="10" y="8.5" width="4" height="12" rx="1.2" />
        <rect x="16.5" y="3.5" width="4" height="17" rx="1.2" />
      </>
    ),
  },
  {
    label: ["Interesses", "onderzoeken"],
    x: 10,
    y: 215,
    r: -3,
    icon: (
      <>
        <path d="M8 3.5h8a1.5 1.5 0 0 1 1.5 1.5v.5H19a1.5 1.5 0 0 1 1.5 1.5v13.5A1.5 1.5 0 0 1 19 22H5a1.5 1.5 0 0 1-1.5-1.5V7A1.5 1.5 0 0 1 5 5.5h1.5V5A1.5 1.5 0 0 1 8 3.5Z" />
        <path className="ac-cut-line" d="m8 14 2.8 2.8L16.5 11" strokeWidth="2.2" />
      </>
    ),
  },
  {
    label: ["Doelen", "stellen"],
    x: 668,
    y: 500,
    r: -6,
    icon: (
      <>
        <circle cx="12" cy="12" r="9.5" />
        <circle className="ac-cut" cx="12" cy="12" r="6.5" />
        <circle cx="12" cy="12" r="3.5" />
      </>
    ),
  },
  {
    label: ["Reflecteren op", "ervaringen"],
    x: 10,
    y: 505,
    r: 4,
    icon: (
      <>
        <path d="M4.5 3.5h15a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H11l-5 4v-4H4.5a2 2 0 0 1-2-2v-10a2 2 0 0 1 2-2Z" />
        <path className="ac-cut-line" d="M7.5 9h9M7.5 12.5h6" strokeWidth="1.8" />
      </>
    ),
  },
  {
    label: ["Portfolio", "opbouwen"],
    x: 95,
    y: 685,
    r: -2,
    icon: <path d="M2.5 6a2 2 0 0 1 2-2h4.8l2.2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2Z" />,
  },
  {
    label: ["Stage", "zoeken"],
    x: 655,
    y: 695,
    r: -3.5,
    icon: (
      <path
        fillRule="evenodd"
        d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4h2a2 2 0 0 1 2 2v10Zm3.5-14v2h2V7Zm4 0v2h2V7Zm-4 4v2h2v-2Zm4 0v2h2v-2Zm-4 4v2h2v-2Zm4 0v2h2v-2Z"
      />
    ),
  },
  {
    label: ["Arbeidsmarkt", "verkennen"],
    x: 380,
    y: 590,
    r: 6.5,
    line: true,
    icon: (
      <>
        <path d="m3 17 6-6 4 4 8-8" />
        <path d="M15 7h6v6" />
      </>
    ),
  },
];

const EASE = "cubic-bezier(.45,0,.55,1)";

export default function AboutCards() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cards = [...root.querySelectorAll<HTMLElement>(".ac-card")];
    const anims: Animation[] = [];

    // Zweven: elk kaartje in zijn eigen tempo en hoogte.
    for (const c of cards) {
      const amp = 6 + Math.random() * 6;
      const dur = 4200 + Math.random() * 2600;
      anims.push(
        c.animate([{ translate: "0 0" }, { translate: `0 -${amp.toFixed(1)}px` }], {
          duration: dur,
          delay: -Math.random() * dur,
          iterations: Infinity,
          direction: "alternate",
          easing: "ease-in-out",
        }),
      );
    }

    // Om de beurt licht een kaartje op (5 s), elke 4,2 s een ander; niet als de muis erop staat.
    let last = -1;
    const lit = () => {
      let n = last;
      while (n === last && cards.length > 1) n = Math.floor(Math.random() * cards.length);
      last = n;
      const glass = cards[n].querySelector<HTMLElement>(".ac-glass");
      if (!glass || glass.matches(":hover")) return;
      glass.animate(
        [
          { "--ac-on": 0, easing: EASE },
          { "--ac-on": 1, offset: 0.35, easing: EASE },
          { "--ac-on": 1, offset: 0.75, easing: EASE },
          { "--ac-on": 0 },
        ] as Keyframe[],
        { duration: 5000 },
      );
    };
    lit();
    const iv = window.setInterval(lit, 4200);

    return () => {
      clearInterval(iv);
      anims.forEach((a) => a.cancel());
    };
  }, []);

  return (
    <div className="ac" ref={ref} role="img" aria-label="Helios brengt talent aan het licht: ontwikkelen en groeien, studie kiezen, beroepen verkennen, skills in kaart brengen, interesses onderzoeken, doelen stellen, reflecteren op ervaringen, portfolio opbouwen, stage zoeken en de arbeidsmarkt verkennen.">
      <div className="ac-canvas">
        <p className="ac-title" aria-hidden="true">
          Helios
          <br />
          brengt talent <span className="pg-accent">aan het licht</span>
        </p>
        {CARDS.map((c) => (
          <div key={c.label[0]} className="ac-card" style={{ left: `calc(var(--k) * ${c.x})`, top: `calc(var(--k) * ${c.y})`, rotate: `${c.r}deg` }} aria-hidden="true">
            <div className="ac-glass">
              <span className="ac-glow" />
              <span className="ac-icon">
                <svg viewBox="0 0 24 24" className={c.line ? "is-line" : undefined}>
                  {c.icon}
                </svg>
              </span>
              <span className="ac-label">
                {c.label[0]}
                <br />
                {c.label[1]}
              </span>
              <span className="ac-arrow">
                <svg viewBox="0 0 24 24">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
