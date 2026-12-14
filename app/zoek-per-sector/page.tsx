import type { Metadata } from "next";
import { Accent, Eyebrow, TestButton } from "@/components/site/PageBits";
import SectorSearch from "@/components/zoek/SectorSearch";

const TITLE = "Zoek per sector – Helios";
const DESCRIPTION =
  "Zoek opleidingen per sector, of combineer sectoren: Horeca en Management samen geven bijvoorbeeld hotelmanagement. Voor mbo, hbo en wo in Nederland.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION },
};

// Zoek per sector (snelle ingang op de homepagina): opleidingen van één sector, of die bij meerdere sectoren tegelijk horen.
export default function ZoekPerSector() {
  return (
    <main className="pg">
      <section className="pg-hero zk-hero">
        <div className="pg-wrap">
          <Eyebrow>Zoek per sector</Eyebrow>
          <h1 className="pg-h1">
            Opleidingen <Accent>per sector</Accent>
          </h1>
          <p className="pg-lead">
            Kies een sector die je aanspreekt, of combineer er twee of drie. Horeca en Management samen geven bijvoorbeeld opleidingen als hotelmanagement.
            Per opleiding zie je het niveau en bij hoeveel scholen je hem kunt volgen.
          </p>
        </div>
      </section>

      <section className="pg-section zk-section">
        <div className="pg-wrap">
          <div className="zk-card">
            <SectorSearch />
          </div>
        </div>
      </section>

      <section className="pg-section zk-next">
        <div className="pg-wrap zk-next-inner">
          <div>
            <h2 className="pg-h2">Weet je nog niet welke sector?</h2>
            <p className="pg-lead">Doe de gratis Studiekeuzetest en ontdek welke sectoren en opleidingen bij je passen.</p>
          </div>
          <TestButton>Doe de gratis Studiekeuzetest</TestButton>
        </div>
      </section>
    </main>
  );
}
