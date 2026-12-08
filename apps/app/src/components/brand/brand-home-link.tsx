import Link from "next/link";
import { ThemedWordmark } from "@/components/brand/themed-wordmark";

type BrandHomeLinkProps = {
  className?: string;
};

export function BrandHomeLink({ className }: BrandHomeLinkProps) {
  return (
    <Link href="/hub" aria-label="Fidu" className={className}>
      <ThemedWordmark />
    </Link>
  );
}
