import { notFound } from "next/navigation";

/** Unknown paths render app/[locale]/not-found.tsx with status 404. */
export default function Page() {
  notFound();
}
