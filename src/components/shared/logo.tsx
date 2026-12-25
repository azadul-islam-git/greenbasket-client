import Image from "next/image";
import Link from "next/link";

interface LogoProps {
  showTagline?: boolean;
  iconSize?: number;
  variant?: "default" | "inverse";
}

export default function Logo({
  showTagline = false,
  iconSize = 42,
  variant = "default",
}: LogoProps) {
  const isInverse = variant === "inverse";

  return (
    <Link
      href="/"
      className="group inline-flex w-fit items-center gap-2.5"
      aria-label="GreenBasket home"
    >
      <Image
        src="/greenbasket-icon.svg"
        alt="GreenBasket"
        width={iconSize}
        height={iconSize}
        className="shrink-0"
        priority
      />

      <span className="flex flex-col">
        <span
          className={`font-heading text-xl font-bold tracking-tight ${
            isInverse ? "text-white" : "text-foreground"
          }`}
        >
          GreenBasket
        </span>

        {showTagline && (
          <span
            className={`text-[10px] font-medium tracking-wide ${
              isInverse ? "text-white/60" : "text-muted-foreground"
            }`}
          >
            FRESHNESS IN EVERY BASKET
          </span>
        )}
      </span>
    </Link>
  );
}
