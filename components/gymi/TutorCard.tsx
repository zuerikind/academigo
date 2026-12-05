import { gymiTutor } from "@/config/gymi";

export function TutorCard() {
  return (
    <div className="rounded-2xl border border-academy-line bg-white p-5 shadow-card">
      <h3 className="!mt-0">{gymiTutor.name}</h3>
      <ul className="mt-3">
        {gymiTutor.facts.map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
      </ul>
      <p className="mt-3">
        <a href={gymiTutor.profileUrl} target="_blank" rel="noopener">
          Öffentliches Profil ansehen
        </a>{" "}
        ·{" "}
        <a href="https://app.academigo.xyz/de/teachers" target="_blank" rel="noopener">
          Alle Lehrpersonen
        </a>
      </p>
    </div>
  );
}
