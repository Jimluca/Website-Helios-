"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "@/components/site/Icon";
import { load, type Programme } from "./data";

const euro = (n: number) => `€ ${n.toLocaleString("nl-NL")}`;

// De details van een opleiding in een paneel aan de rechterkant (op de telefoon over het hele scherm): beschrijving,
// toelating, mogelijke beroepen, salaris en de scholen die hem aanbieden. Met `school` staat die school bovenaan.
export default function ProgrammeDetail({ id, school, onClose }: { id: number; school?: number; onClose: () => void }) {
  const [data, setData] = useState<Programme | null>(null);
  const [failed, setFailed] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    load<Programme>(`/opleiding/${id}${school ? `?school=${school}` : ""}`, controller.signal)
      .then((d) => setData(d))
      .catch((e) => e.name !== "AbortError" && setFailed(true));
    return () => controller.abort();
  }, [id, school]);

  // Escape sluit; de focus gaat naar het paneel en de pagina eronder scrolt niet mee.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, [onClose]);

  const more = data ? data.professions.count - data.professions.items.length : 0;

  return (
    <div className="zk-drawer-wrap" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="zk-drawer" role="dialog" aria-modal="true" aria-label={data ? data.name : "Opleiding"}>
        <button ref={closeRef} type="button" className="zk-drawer-close" aria-label="Sluiten" onClick={onClose}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>

        {!data && !failed && <p className="zk-muted">Opleiding laden…</p>}
        {failed && <p className="zk-error">Deze opleiding kon niet worden geladen.</p>}
        {data && (
          <>
            <p className="zk-drawer-level">
              {data.level}
              {data.language && <> · {data.language}</>}
            </p>
            <h2 className="zk-drawer-title">{data.name}</h2>
            {data.sectors.length > 0 && (
              <div className="zk-tags">
                {data.sectors.map((s) => (
                  <span key={s} className="zk-tag">
                    {s}
                  </span>
                ))}
              </div>
            )}

            {data.description && (
              <section className="zk-drawer-part">
                <h3>Wat leer je?</h3>
                <p>{data.description}</p>
              </section>
            )}

            {data.admission && (
              <section className="zk-drawer-part">
                <h3>Toelating</h3>
                <p>{data.admission}</p>
              </section>
            )}

            {data.professions.count > 0 && (
              <section className="zk-drawer-part">
                <h3>
                  Mogelijke beroepen <span className="zk-group-count">{data.professions.count}</span>
                </h3>
                <ul className="zk-professions">
                  {data.professions.items.map((p) => (
                    <li key={p.name}>
                      <span>{p.name}</span>
                      {p.opportunity && <span className="zk-tag is-opportunity">Kansberoep</span>}
                    </li>
                  ))}
                </ul>
                {more > 0 && <p className="zk-muted">En nog {more} andere beroepen.</p>}
              </section>
            )}

            {data.salaryRange && (
              <section className="zk-drawer-part zk-salary">
                <h3>Salaris in deze beroepen</h3>
                <p className="zk-salary-value">
                  {euro(data.salaryRange.low)} – {euro(data.salaryRange.high)} <span className="zk-muted">per maand</span>
                </p>
                <p className="zk-muted">Middelste bruto maandsalaris van de beroepen waar deze opleiding toe leidt (bron: CBS).</p>
              </section>
            )}

            <section className="zk-drawer-part">
              <h3>
                {data.offersTotal === 1 ? "Deze school biedt hem aan" : "Deze scholen bieden hem aan"} <span className="zk-group-count">{data.offersTotal}</span>
              </h3>
              <ul className="zk-offers">
                {data.offers.map((o, i) => (
                  <li key={`${o.institution}-${i}`} className={school && o.institution === school ? "is-current" : undefined}>
                    <div className="zk-offer-head">
                      <span className="zk-offer-school">
                        <Icon name="school" size={16} stroke={2} />
                        {o.school}
                      </span>
                      {o.website && (
                        <a href={o.website} target="_blank" rel="noopener noreferrer" className="zk-offer-link">
                          Bekijk bij de school
                          <Icon name="arrow" size={14} stroke={2.2} />
                        </a>
                      )}
                    </div>
                    <p className="zk-offer-meta">
                      {[o.cities.slice(0, 4).join(", ") + (o.cities.length > 4 ? ` +${o.cities.length - 4}` : ""), o.forms.join(", "), o.duration, o.start?.value && `Start: ${o.start.value}`]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </li>
                ))}
              </ul>
              {data.offersTotal > data.offers.length && <p className="zk-muted">En nog {data.offersTotal - data.offers.length} andere scholen.</p>}
            </section>
          </>
        )}
      </aside>
    </div>
  );
}
