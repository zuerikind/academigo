import type { HTMLAttributes } from "react";

// @types/react has no MathML elements; browsers render them natively.
declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      math: HTMLAttributes<Element>;
      mfrac: HTMLAttributes<Element>;
      mn: HTMLAttributes<Element>;
      mi: HTMLAttributes<Element>;
    }
  }
}
