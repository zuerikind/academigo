"use client";

import { Button } from "@/components/ui/Button";
import { track } from "@/lib/analytics";

export function CourseBookingButton({ href }: { href: string }) {
  return (
    <span onClick={() => track("course_booking_start", { offer: "kurs" })}>
      <Button href={href} external variant="accent" size="lg">
        Kurs buchen
      </Button>
    </span>
  );
}
