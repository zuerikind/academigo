import Image from "next/image";
import { cn } from "@/lib/utils";

export const brandAssetPaths = {
  icon: "/brand/logo-icon.png",
  full: "/brand/logo-full.png",
} as const;

function LogoTile({
  children,
  className,
  size = "md",
}: {
  children: React.ReactNode;
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
}) {
  const sizes = {
    sm: "h-11 w-11 p-1.5",
    md: "h-14 w-14 p-2",
    lg: "h-16 w-16 p-2.5",
    xl: "max-w-full min-h-[7rem] min-w-[7rem] p-4 sm:min-h-[8rem] sm:min-w-[8rem] sm:p-5",
  };

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-2xl bg-white shadow-lg shadow-black/15 ring-1 ring-white/90",
        sizes[size],
        className,
      )}
    >
      {children}
    </span>
  );
}

/**
 * Mark and word without the empty margin of the 1024 px square (which stays for search engines):
 * side by side in the header, so the bar stays low; stacked as in the original in the footer.
 */
const lockups = {
  row: { src: "/brand/logo-header.png", width: 636, height: 132 },
  stacked: { src: "/brand/logo-stacked.png", width: 480, height: 292 },
};

function Lockup({ shape, className, priority }: { shape: keyof typeof lockups; className?: string; priority?: boolean }) {
  return <Image {...lockups[shape]} alt="" unoptimized priority={priority} className={cn("h-auto", className)} aria-hidden />;
}

type BrandLogoProps = {
  brandName: string;
  variant: "header" | "footer";
  className?: string;
  priority?: boolean;
};

export function BrandLogo({
  brandName,
  variant,
  className,
  priority,
}: BrandLogoProps) {
  if (variant === "footer") {
    return (
      <div className={cn("inline-block max-w-full", className)}>
        <LogoTile size="xl">
          <Lockup shape="stacked" priority={priority} className="w-36" />
        </LogoTile>
        <span className="sr-only">{brandName}</span>
      </div>
    );
  }

  return (
    <span
      className={cn("inline-flex items-center", className)}
      aria-label={brandName}
    >
      <Lockup shape="row" priority={priority} className="w-[120px] lg:w-[155px]" />
      <span className="sr-only">{brandName}</span>
    </span>
  );
}

export function BrandMark({
  brandName,
  className,
  size = 40,
  appearance = "light",
  priority,
}: {
  brandName: string;
  className?: string;
  size?: number;
  appearance?: "light" | "dark";
  priority?: boolean;
}) {
  const icon = (
    <Image
      src={brandAssetPaths.icon}
      alt=""
      width={size}
      height={size}
      unoptimized
      priority={priority}
      className="object-contain"
      style={{ width: size, height: size }}
      aria-hidden
    />
  );

  if (appearance === "dark") {
    const tileSize = size >= 44 ? "md" : "sm";
    return (
      <span
        className={cn("inline-flex", className)}
        aria-label={brandName}
        role="img"
      >
        <LogoTile size={tileSize}>{icon}</LogoTile>
      </span>
    );
  }

  return (
    <span
      className={cn("inline-flex shrink-0", className)}
      aria-label={brandName}
      role="img"
    >
      {icon}
    </span>
  );
}
