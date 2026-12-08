import { FiduWordmark } from "@/components/brand/fidu-wordmark";
import { ThemedWordmark } from "@/components/brand/themed-wordmark";
import { landingUrl } from "@/lib/landing-url";

type BrandLandingLinkProps = {
  className?: string;
  variant?: "themed" | "light";
};

export function BrandLandingLink({ className, variant = "themed" }: BrandLandingLinkProps) {
  return (
    <a href={landingUrl()} aria-label="Fidu" className={className}>
      {variant === "light" ? <FiduWordmark variant="light" /> : <ThemedWordmark />}
    </a>
  );
}
