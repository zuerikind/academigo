"use client";

import { Button } from "@/components/ui/Button";
import { track } from "@/lib/analytics";

export function CourseBookingButton({ href, locale = "de" }: { href: string; locale?: "de" | "en" }) {
  return (
    <span onClick={() => track("course_booking_start", { offer: "kurs" })}>
      <Button href={href} external variant="accent" size="lg">
        {locale === "en" ? "Book course" : "Kurs buchen"}
      </Button>
    </span>
  );
}
