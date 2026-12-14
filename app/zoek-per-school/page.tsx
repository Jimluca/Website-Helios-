import type { Metadata } from "next";
import { Accent, Eyebrow, TestButton } from "@/components/site/PageBits";
import SchoolSearch from "@/components/zoek/SchoolSearch";

const TITLE = "Zoek per school – Helios";
const DESCRIPTION =
  "Zoek een mbo-school, hogeschool of universiteit in Nederland en zie al haar opleidingen per niveau, met voltijd, deeltijd of BBL.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION },
};

// Zoek per school (snelle ingang op de homepagina): alle opleidingen van één school, per niveau.
export default function ZoekPerSchool() {
  return (
    <main className="pg">
      <section className="pg-hero zk-hero">
        <div className="pg-wrap">
          <Eyebrow>Zoek per school</Eyebrow>
          <h1 className="pg-h1">
            Alle opleidingen van <Accent>één school</Accent>
          </h1>
          <p className="pg-lead">
            Zoek een mbo-school, hogeschool of universiteit in Nederland. Je ziet meteen al haar opleidingen, per niveau, en of je ze voltijd, deeltijd of
            met werken en leren kunt volgen.
          </p>
        </div>
      </section>

      <section className="pg-section zk-section">
        <div className="pg-wrap">
          <div className="zk-card">
            <SchoolSearch />
          </div>
        </div>
      </section>

      <section className="pg-section zk-next">
        <div className="pg-wrap zk-next-inner">
          <div>
            <h2 className="pg-h2">Welke opleiding past bij jou?</h2>
            <p className="pg-lead">Doe de gratis Studiekeuzetest en zie welke opleidingen aansluiten bij je interesses.</p>
          </div>
          <TestButton>Doe de gratis Studiekeuzetest</TestButton>
        </div>
      </section>
    </main>
  );
}
