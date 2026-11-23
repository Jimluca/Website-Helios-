import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { HAS_KEY, StudiekeuzetestEmbed } from "@/components/StudiekeuzetestButton";
import { SIGNUP_URL } from "@/lib/app-links";

const TITLE = "Gratis studiekeuzetest – Helios";
const DESCRIPTION =
  "Welke opleiding past bij jou? Doe gratis de studiekeuzetest van Helios, zonder account. Je ziet meteen welke opleidingen passen, van mbo tot universiteit.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/studiekeuzetest" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/studiekeuzetest" },
};

// De gratis Studiekeuzetest op een eigen adres (helioscareer.nl/studiekeuzetest): voor flyers, QR-codes en delen.
// Alle knoppen "Maak de gratis studiekeuzetest" op de site linken hierheen. De test staat in de modus "pagina" direct
// in de pagina, onder de menubalk. Campagnes meten kan met UTM-parameters in de link (bijv. ?utm_source=flyer): het
// script van Helios neemt utm_source, utm_medium, utm_campaign, utm_term en utm_content mee.
export default function StudiekeuzetestPage() {
  if (!HAS_KEY) redirect(SIGNUP_URL);
  return (
    <main className="pg sk-page">
      <h1 className="sk-sr">Gratis studiekeuzetest</h1>
      <div className="sk-wrap">
        <StudiekeuzetestEmbed />
      </div>
    </main>
  );
}
