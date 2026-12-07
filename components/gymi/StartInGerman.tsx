"use client";

import { Button } from "@/components/ui/Button";
import { giveStartHandoff } from "@/lib/start-handoff";

/** Opens the German check in this tab and starts it: the click is the deliberate start. */
export function StartInGerman({ level, href, external, children }: { level: string; href: string; external: boolean; children: React.ReactNode }) {
  return (
    <Button href={href} prefetch={false} onClick={external ? undefined : () => giveStartHandoff(level)} variant="accent" size="lg" fullWidth className="text-center sm:w-auto">
      {children}
    </Button>
  );
}
