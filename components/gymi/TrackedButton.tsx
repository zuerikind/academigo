"use client";

import { Button } from "@/components/ui/Button";
import { track } from "@/lib/analytics";

/** External button that records a click event (only after consent). */
export function TrackedButton({
  href,
  label,
  primary,
  event,
  params,
}: {
  href: string;
  label: string;
  primary?: boolean;
  event: Parameters<typeof track>[0];
  params?: Parameters<typeof track>[1];
}) {
  return (
    <span className="contents" onClick={() => track(event, params)}>
      <Button href={href} external variant={primary ? "accent" : "outline"} size="lg" className="text-center">
        {label}
      </Button>
    </span>
  );
}
