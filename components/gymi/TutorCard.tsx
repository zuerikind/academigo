import { gymiTutor } from "@/config/gymi";

export function TutorCard({ locale = "de" }: { locale?: "de" | "en" }) {
  const en = locale === "en";
  return (
    <div className="rounded-2xl border border-academy-line bg-white p-5 shadow-card">
      <h3 className="!mt-0">{gymiTutor.name}</h3>
      <ul className="mt-3">
        {(en ? gymiTutor.factsEn : gymiTutor.facts).map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
      </ul>
      <p className="mt-3">
        <a href={gymiTutor.profileUrl.replace("/de/", `/${locale}/`)} target="_blank" rel="noopener">
          {en ? "View public profile" : "Öffentliches Profil ansehen"}
        </a>{" "}
        ·{" "}
        <a href={`https://app.academigo.xyz/${locale}/teachers`} target="_blank" rel="noopener">
          {en ? "All teachers" : "Alle Lehrpersonen"}
        </a>
      </p>
    </div>
  );
}
