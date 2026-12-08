"use client";

import { useRouter } from "next/navigation";
import { ReviewSignScreen } from "@/components/checkout/review-sign-screen";
import type { DemoProperty } from "@/lib/demo/properties";

type ReviewSignPageProps = {
  property: DemoProperty;
};

export function ReviewSignPage({ property }: ReviewSignPageProps) {
  const router = useRouter();

  return (
    <ReviewSignScreen
      property={property}
      onConfirm={() => {
        router.push(`/hub/${property.id}/confirmado`);
      }}
    />
  );
}
