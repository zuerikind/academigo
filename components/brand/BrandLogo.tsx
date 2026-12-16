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
 * logo-full.png is a 1024 px square with the mark in its middle third, so at header size it shrank to a speck.
 * Show only the mark and the word (480 x 290 px of the file), keeping the file and its look as they are.
 */
function LogoCrop({ className, priority }: { className?: string; priority?: boolean }) {
  return (
    <span className={cn("relative block aspect-[480/290] overflow-hidden", className)}>
      <Image
        src={brandAssetPaths.full}
        alt=""
        width={1024}
        height={1024}
        unoptimized
        priority={priority}
        className="absolute max-w-none"
        style={{ width: "213.33%", left: "-54.17%", top: "-91.38%" }}
        aria-hidden
      />
    </span>
  );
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
          <LogoCrop priority={priority} className="h-[5.5rem]" />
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
      <LogoCrop priority={priority} className="h-[3.25rem] sm:h-14" />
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
