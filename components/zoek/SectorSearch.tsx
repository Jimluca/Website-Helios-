"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Icon from "@/components/site/Icon";
import LevelFilter from "./LevelFilter";
import ProgrammeDetail from "./ProgrammeDetail";
import { load, plain, setQuery, type Sector, type SectorResult } from "./data";

const MAX_SECTORS = 3;

// Zoek per sector: kies één sector, of combineer er twee of drie. Dan staan alleen de opleidingen erbij die bij al die
// sectoren horen (Horeca + Management geeft bijvoorbeeld hotelmanagement).
export default function SectorSearch() {
  const [sectors, setSectors] = useState<Sector[] | null>(null);
  const [chosen, setChosen] = useState<string[]>([]);
  const [result, setResult] = useState<SectorResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [level, setLevel] = useState<string | null>(null);
  const [filter, setFilter] = useState("");
  const [programme, setProgramme] = useState<number | null>(null);
  const closeProgramme = useCallback(() => setProgramme(null), []);
  const pending = useRef<AbortController | null>(null);

  // Een nieuwe keuze: het adres bijwerken en de opleidingen ophalen die bij al die sectoren horen.
  function apply(codes: string[]) {
    setChosen(codes);
    setQuery("sectoren", codes.length ? codes.join(",") : null);
    setLevel(null);
    pending.current?.abort();
    if (codes.length === 0) {
      setResult(null);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    pending.current = controller;
    setLoading(true);
    load<SectorResult>(`/per-sector?sectoren=${codes.join(",")}`, controller.signal)
      .then((data) => setResult(data))
      .catch((e) => e.name !== "AbortError" && setFailed(true))
      .finally(() => controller === pending.current && setLoading(false));
  }

  // De sectoren ophalen; een gedeelde link (?sectoren=HO,MA) zet die keuze klaar.
  useEffect(() => {
    const controller = new AbortController();
    load<{ sectors: Sector[] }>("/sectoren", controller.signal)
      .then((data) => {
        setSectors(data.sectors);
        const codes = (new URLSearchParams(window.location.search).get("sectoren") ?? "").toUpperCase().split(",");
        const valid = codes.filter((c) => data.sectors.some((s) => s.code === c)).slice(0, MAX_SECTORS);
        if (valid.length) apply(valid);
      })
      .catch((e) => e.name !== "AbortError" && setFailed(true));
    return () => {
      controller.abort();
      pending.current?.abort();
    };
  }, []);


  const titles = useMemo(() => Object.fromEntries((sectors ?? []).map((s) => [s.code, s.title])), [sectors]);

  function toggle(code: string) {
    if (chosen.includes(code)) apply(chosen.filter((x) => x !== code));
    else if (chosen.length < MAX_SECTORS) apply([...chosen, code]);
  }

  const q = plain(filter);
  const levels = result?.levels.map((l) => ({ level: l.level, count: l.programmes.length })) ?? [];
  const shown = (result?.levels ?? [])
    .filter((l) => level === null || l.level === level)
    .map((l) => ({ ...l, programmes: q ? l.programmes.filter((p) => plain(p.name).includes(q)) : l.programmes }))
    .filter((l) => l.programmes.length > 0);
  const names = chosen.map((c) => titles[c] ?? c);

  return (
    <div className="zk">
      <div className="zk-sectors-head">
        <p className="zk-label">
          Kies een sector, of combineer er twee of drie <span className="zk-muted">({chosen.length}/{MAX_SECTORS})</span>
        </p>
        {chosen.length > 0 && (
          <button type="button" className="zk-clear" onClick={() => apply([])}>
            Wis keuze
          </button>
        )}
      </div>
      {!sectors && !failed && <p className="zk-muted">Sectoren laden…</p>}
      {sectors && (
        <div className="zk-sectors" role="group" aria-label="Sectoren">
          {sectors.map((s) => {
            const on = chosen.includes(s.code);
            const full = !on && chosen.length >= MAX_SECTORS;
            return (
              <button key={s.code} type="button" className={`zk-chip is-sector${on ? " is-on" : ""}`} aria-pressed={on} disabled={full} onClick={() => toggle(s.code)}>
                {on && <Icon name="check" size={14} stroke={3} />}
                {s.title}
              </button>
            );
          })}
        </div>
      )}
      {failed && <p className="zk-error">De sectoren konden niet worden geladen. Probeer het later opnieuw.</p>}

      <div className="zk-result" aria-live="polite">
        {chosen.length === 0 && sectors && <p className="zk-muted">Kies hierboven een sector om de opleidingen te zien.</p>}
        {loading && <p className="zk-muted">Opleidingen zoeken…</p>}
        {!loading && result && chosen.length > 0 && (
          <>
            <div className="zk-result-head">
              <h2 className="zk-result-title">
                {result.total === 0 ? "Geen opleidingen" : `${result.total} ${result.total === 1 ? "opleiding" : "opleidingen"}`}{" "}
                <span className="zk-muted">
                  {names.length === 1 ? `in ${names[0]}` : `die bij ${names.slice(0, -1).join(", ")} én ${names[names.length - 1]} horen`}
                </span>
              </h2>
              {result.total > 12 && (
                <label className="zk-filter">
                  <Icon name="search" size={18} stroke={2} />
                  <input type="text" value={filter} placeholder="Zoek in deze opleidingen" aria-label="Zoek in deze opleidingen" onChange={(e) => setFilter(e.target.value)} />
                </label>
              )}
            </div>

            {result.total === 0 && (result.suggestions?.length ?? 0) > 0 && (
              <div className="zk-suggestions">
                <p>Deze sectoren komen niet samen voor in één opleiding. Deze combinaties wel:</p>
                <div className="zk-levels">
                  {result.suggestions?.map((s) => (
                    <button key={s.codes.join("+")} type="button" className="zk-chip" onClick={() => apply([...s.codes])}>
                      {s.codes.map((c) => titles[c] ?? c).join(" + ")}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <LevelFilter levels={levels} active={level} onChange={setLevel} />
            {shown.map((l) => (
              <section key={l.level} className="zk-group" aria-label={l.level}>
                <h3 className="zk-group-title">
                  {l.level} <span className="zk-group-count">{l.programmes.length}</span>
                </h3>
                <ul className="zk-list">
                  {l.programmes.map((p) => (
                    <li key={p.id}>
                      <button type="button" className="zk-item" onClick={() => setProgramme(p.id)}>
                        <span className="zk-item-name">{p.name}</span>
                        <span className="zk-item-meta">
                          <Icon name="school" size={15} stroke={2} />
                          <span>
                            {p.schoolNames.join(", ")}
                            {p.schools > p.schoolNames.length && ` en ${p.schools - p.schoolNames.length} andere`}
                          </span>
                        </span>
                        <span className="zk-item-more" aria-hidden="true">
                          <Icon name="chevron" size={18} stroke={2.2} />
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            {q !== "" && shown.length === 0 && <p className="zk-muted">Geen opleiding met “{filter.trim()}”.</p>}
          </>
        )}
      </div>
      {programme !== null && <ProgrammeDetail key={programme} id={programme} onClose={closeProgramme} />}
    </div>
  );
}
