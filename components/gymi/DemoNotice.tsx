/** Shown wherever a form runs with simulated delivery (local demo only). */
export function DemoNotice({ children, locale = "de" }: { children: React.ReactNode; locale?: "de" | "en" }) {
  return (
    <p className="!mt-0 mb-3 rounded-lg border-2 border-dashed border-[color:var(--academy-warning)] bg-[color:var(--academy-warning-soft)] px-3 py-2 text-sm font-semibold !text-[color:var(--academy-warning)]">
      {locale === "en" ? "Test mode" : "Testmodus"}: {children}
    </p>
  );
}
