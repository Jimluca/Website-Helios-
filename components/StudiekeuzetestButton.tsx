import type { ReactNode } from "react";
import Script from "next/script";
import { APP_URL, SIGNUP_URL } from "@/lib/app-links";
import StudiekeuzetestClose from "./StudiekeuzetestClose";

// De Studiekeuzetest van Helios staat op een eigen pagina: /studiekeuzetest (app/studiekeuzetest). Zo heeft de test een
// echt adres (voor flyers, QR-codes en delen) en brengt "vorige" in de browser je terug naar de pagina met de knop.
// De publieke sleutel (pk_…) komt uit Helios: Admin → Organisaties → organisatie → Studiekeuzetest op website → API
// aanmaken, met helioscareer.nl en www.helioscareer.nl als websites. De sleutel is openbaar (hij staat in de pagina) en
// werkt alleen op die websites; de standaard hieronder is die van de organisatie Helios op app.helioscareer.nl.
// NEXT_PUBLIC_STUDIEKEUZETEST_KEY (in Coolify een build-variabele) gaat voor, bijvoorbeeld voor een test-Helios.
const KEY = (process.env.NEXT_PUBLIC_STUDIEKEUZETEST_KEY || "pk_qsmuspe4dtsfm48illeqxgggt4c6f5po").trim();
export const HAS_KEY = /^pk_[a-z0-9]+$/i.test(KEY);

// Adres van de test op deze site. Zonder geldige sleutel gaan de knoppen naar aanmelden in het platform.
export const STUDIEKEUZETEST_PATH = "/studiekeuzetest";

// De Studieswiper (50 foto's, zonder account) op zijn eigen pagina, met dezelfde sleutel. Helios geeft hem alleen aan
// deze website (App\Support\PublicSwiper), niet aan de website van een school.
export const STUDIESWIPER_PATH = HAS_KEY ? "/studieswiper" : SIGNUP_URL;

/** Knop of link naar de gratis Studiekeuzetest. Bewust een gewone link (geen next/link): dan laadt de testpagina vers
 *  en klopt document.referrer, zodat "Test sluiten" weet naar welke pagina terug (zie StudiekeuzetestClose). */
export default function StudiekeuzetestButton({ className, children }: { className: string; children: ReactNode }) {
  return (
    <a className={className} href={HAS_KEY ? STUDIEKEUZETEST_PATH : SIGNUP_URL}>
      {children}
    </a>
  );
}

// De test zelf, in de modus "pagina": het element toont de test direct in de pagina (geen venster eroverheen).
// "key" is in React een gereserveerd woord, dus het element staat er als HTML in.
export function StudiekeuzetestEmbed() {
  if (!HAS_KEY) return null;
  return (
    <>
      <div
        id="studiekeuzetest"
        dangerouslySetInnerHTML={{ __html: `<helios-studiekeuzetest key="${KEY}" mode="pagina"></helios-studiekeuzetest>` }}
      />
      <StudiekeuzetestClose />
      <Script src={`${APP_URL}/embed/v1/studiekeuzetest.js`} strategy="afterInteractive" />
    </>
  );
}

export function StudieswiperEmbed() {
  if (!HAS_KEY) return null;
  return (
    <>
      <div id="studieswiper" dangerouslySetInnerHTML={{ __html: `<helios-studieswiper key="${KEY}"></helios-studieswiper>` }} />
      <StudiekeuzetestClose />
      <Script src={`${APP_URL}/embed/v1/studieswiper.js`} strategy="afterInteractive" />
    </>
  );
}
