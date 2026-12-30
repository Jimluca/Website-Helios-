import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { HAS_KEY, StudieswiperEmbed } from "@/components/StudiekeuzetestButton";
import { SIGNUP_URL } from "@/lib/app-links";

const TITLE = "Studieswiper: swipe naar jouw opleiding – Helios";
const DESCRIPTION =
  "Swipe door 50 foto’s van studie en werk en kies je 3 favorieten. Je ziet meteen welke opleidingen passen, van mbo tot universiteit. Gratis en zonder account.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/studieswiper" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/studieswiper" },
};

// De Studieswiper zonder account, in de pagina onder de menubalk. Op een telefoon of tablet vullen de foto's het hele
// scherm. Campagnes meten kan met UTM-parameters in de link, net als bij /studiekeuzetest.
export default function StudieswiperPage() {
  if (!HAS_KEY) redirect(SIGNUP_URL);
  return (
    <main className="pg sk-page">
      <div className="sk-wrap is-wide">
        <StudieswiperEmbed />
      </div>
    </main>
  );
}
