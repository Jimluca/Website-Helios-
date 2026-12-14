"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import Icon from "@/components/site/Icon";
import LevelFilter from "./LevelFilter";
import ProgrammeDetail from "./ProgrammeDetail";
import { load, plain, setQuery, type School, type SchoolDetail } from "./data";

const MAX_SUGGESTIONS = 8;

// Zoek per school: typ de naam of de plaats van een school, kies hem, en zie al zijn opleidingen per niveau.
export default function SchoolSearch() {
  const [schools, setSchools] = useState<School[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQueryText] = useState("");
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(0);
  const [detail, setDetail] = useState<SchoolDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [level, setLevel] = useState<string | null>(null);
  const [programme, setProgramme] = useState<number | null>(null);
  const closeProgramme = useCallback(() => setProgramme(null), []);
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const pending = useRef<AbortController | null>(null);

  // De opleidingen van een school ophalen (bij een keuze, of bij een gedeelde link).
  function show(id: number) {
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    setLoading(true);
    setLevel(null);
    load<SchoolDetail>(`/scholen/${id}`, controller.signal)
      .then((data) => setDetail(data))
      .catch((e) => e.name !== "AbortError" && setFailed(true))
      .finally(() => controller === pending.current && setLoading(false));
  }

  // Alle scholen één keer ophalen; zoeken gaat daarna direct in de browser. Een gedeelde link (?school=12) opent die school.
  useEffect(() => {
    const controller = new AbortController();
    load<{ schools: School[] }>("/scholen", controller.signal)
      .then((data) => {
        setSchools(data.schools);
        const id = Number(new URLSearchParams(window.location.search).get("school"));
        const school = data.schools.find((s) => s.id === id);
        if (school) {
          setQueryText(school.name);
          show(school.id);
        }
      })
      .catch((e) => e.name !== "AbortError" && setFailed(true));
    return () => {
      controller.abort();
      pending.current?.abort();
    };
  }, []);

  const matches = useMemo(() => {
    const q = plain(query);
    if (!schools || q === "") return [];
    const starts: School[] = [];
    const contains: School[] = [];
    for (const s of schools) {
      const name = plain(s.name);
      if (name.startsWith(q) || name.split(/\s+/).some((w) => w.startsWith(q))) starts.push(s);
      else if (name.includes(q) || s.places.some((p) => plain(p).startsWith(q))) contains.push(s);
    }
    return [...starts, ...contains].slice(0, MAX_SUGGESTIONS);
  }, [schools, query]);

  function choose(school: School) {
    show(school.id);
    setQueryText(school.name);
    setOpen(false);
    setQuery("school", String(school.id));
    window.setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }

  function onKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!open || matches.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setCursor((c) => (c + 1) % matches.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setCursor((c) => (c - 1 + matches.length) % matches.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(matches[cursor]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  const levels = detail?.levels.map((l) => ({ level: l.level, count: l.programmes.length })) ?? [];
  const shown = detail?.levels.filter((l) => level === null || l.level === level) ?? [];
  const total = levels.reduce((sum, l) => sum + l.count, 0);

  return (
    <div className="zk">
      <div className="zk-search">
        <label className="zk-label" htmlFor={`${listId}-input`}>
          Naam of plaats van de school
        </label>
        <div className="zk-field">
          <Icon name="search" size={22} stroke={2} />
          <input
            ref={inputRef}
            id={`${listId}-input`}
            type="text"
            role="combobox"
            aria-expanded={open && matches.length > 0}
            aria-controls={`${listId}-list`}
            aria-activedescendant={open && matches[cursor] ? `${listId}-${matches[cursor].id}` : undefined}
            aria-autocomplete="list"
            autoComplete="off"
            placeholder={schools ? `Zoek in ${schools.length} scholen, bijv. Fontys of Utrecht` : "Scholen laden…"}
            value={query}
            disabled={!schools}
            onChange={(e) => {
              setQueryText(e.target.value);
              setOpen(true);
              setCursor(0);
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => window.setTimeout(() => setOpen(false), 120)}
            onKeyDown={onKey}
          />
        </div>
        {open && matches.length > 0 && (
          <ul className="zk-suggest" id={`${listId}-list`} role="listbox" aria-label="Scholen">
            {matches.map((s, i) => (
              <li
                key={s.id}
                id={`${listId}-${s.id}`}
                role="option"
                aria-selected={i === cursor}
                className={i === cursor ? "is-active" : undefined}
                onMouseDown={(e) => {
                  e.preventDefault();
                  choose(s);
                }}
                onMouseEnter={() => setCursor(i)}
              >
                <span className="zk-suggest-name">{s.name}</span>
                {s.places.length > 0 && (
                  <span className="zk-suggest-places">
                    {s.places.slice(0, 3).join(", ")}
                    {s.places.length > 3 ? ` +${s.places.length - 3}` : ""}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
        {open && query.trim() !== "" && schools && matches.length === 0 && <p className="zk-empty-inline">Geen school gevonden met “{query.trim()}”.</p>}
        {failed && <p className="zk-error">De scholen konden niet worden geladen. Probeer het later opnieuw.</p>}
      </div>

      <div ref={resultRef} className="zk-result" aria-live="polite">
        {loading && <p className="zk-muted">Opleidingen laden…</p>}
        {!loading && detail && (
          <>
            <div className="zk-school">
              <span className="zk-school-icon" aria-hidden="true">
                <Icon name="school" size={26} stroke={1.9} />
              </span>
              <div className="zk-school-text">
                <h2 className="zk-school-name">{detail.school.name}</h2>
                <p className="zk-school-meta">
                  {total} {total === 1 ? "opleiding" : "opleidingen"}
                  {detail.school.places.length > 0 && <> · {detail.school.places.join(", ")}</>}
                </p>
              </div>
              {detail.school.website && (
                <a className="zk-school-link" href={detail.school.website} target="_blank" rel="noopener noreferrer">
                  Website van de school
                  <Icon name="arrow" size={16} stroke={2.2} />
                </a>
              )}
            </div>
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
                        {p.forms.length > 0 && (
                          <span className="zk-tags">
                            {p.forms.map((f) => (
                              <span key={f} className="zk-tag">
                                {f}
                              </span>
                            ))}
                          </span>
                        )}
                        <span className="zk-item-more" aria-hidden="true">
                          <Icon name="chevron" size={18} stroke={2.2} />
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            {total === 0 && <p className="zk-muted">Van deze school staan nog geen opleidingen in Helios.</p>}
          </>
        )}
      </div>
      {programme !== null && <ProgrammeDetail key={programme} id={programme} school={detail?.school.id} onClose={closeProgramme} />}
    </div>
  );
}
