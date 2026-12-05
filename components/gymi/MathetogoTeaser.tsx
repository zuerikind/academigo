import Image from "next/image";
import { useRef } from "react";
import tippsImage from "@/public/screenshots/mathetogo-handschrift-tipps.webp";
import wegImage from "@/public/screenshots/mathetogo-loesungsweg.webp";

const wegAlt = "Mathetogo: Von Hand geschriebene Rechnung, in der zwei Bruchterme multipliziert und gekürzt werden.";
const tippsAlt = "Mathetogo: Der erkannte Rechenweg als Text und darunter drei Tipps zum Ausklammern, zum verlorenen Faktor 2 und zum Kürzen.";
const shot = "block h-auto w-full rounded-xl bg-white ring-1 ring-academy-line";
const caption = "mt-1.5 text-xs font-semibold text-academy-navy";
const textButton = "inline-flex min-h-11 items-center px-1 text-sm font-semibold text-ink-brand-deep underline";

/**
 * A look into Mathetogo, not part of the visitor's own result. Stacked on every
 * width: side by side the tips would be too small to read. Access to Mathetogo
 * needs a login from the teacher.
 */
export function MathetogoTeaser({ href, onCtaClick }: { href: string; onCtaClick?: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <section aria-labelledby="mathetogo-heading" className="rounded-2xl border border-[color:var(--brand-tint-strong)] bg-fill-brand-tint p-4 text-center sm:p-6">
      <h3 id="mathetogo-heading" className="!mt-0">Mit Mathetogo weiterüben</h3>
      <p>Schreib deinen Lösungsweg von Hand und erhalte Tipps zu deiner Rechnung.</p>
      {/* unoptimized: the files are already compressed, and recompressing blurs the small formulas */}
      <figure className="mt-4">
        <Image src={wegImage} alt={wegAlt} unoptimized className={shot} />
        <figcaption className={caption}>Handgeschriebener Lösungsweg</figcaption>
      </figure>
      <figure className="mt-4">
        <Image src={tippsImage} alt={tippsAlt} unoptimized className={shot} />
        <figcaption className={caption}>Erkannte Handschrift und personalisierte Tipps</figcaption>
      </figure>
      <button type="button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()} className={textButton}>
        Bild vergrössern
      </button>
      {/* Native dialog: focus stays inside, Escape closes, focus returns to the button. */}
      <dialog
        ref={dialog}
        aria-label="Erkannte Handschrift und personalisierte Tipps, vergrössert"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="m-auto w-[calc(100%-1rem)] max-w-[1280px] rounded-2xl bg-white p-3 backdrop:bg-black/70"
      >
        <form method="dialog" className="flex items-center justify-between gap-3">
          <span className="text-left text-xs text-academy-slate xl:invisible">Zum Lesen seitlich verschieben.</span>
          <button className={textButton}>Schliessen</button>
        </form>
        <div tabIndex={0} role="region" aria-label="Vergrösserte Aufnahme" className="max-h-[75vh] overflow-auto">
          <Image src={tippsImage} alt={tippsAlt} unoptimized className="block h-auto w-[1230px] max-w-none" />
        </div>
      </dialog>
      <p className="mt-2">
        <a href={href} target="_blank" rel="noopener" onClick={onCtaClick} className="btn-cta-accent btn-tactile inline-flex min-h-12 items-center justify-center rounded-full border px-6 text-[15px] font-semibold !no-underline shadow-md">
          Mathetogo ansehen
        </a>
      </p>
      <p className="mt-2 text-xs text-academy-slate">Für den Zugang braucht es ein Login von der Lehrperson.</p>
    </section>
  );
}
