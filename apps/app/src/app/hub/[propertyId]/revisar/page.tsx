import { notFound } from "next/navigation";
import { ReviewSignPage } from "@/components/checkout/review-sign-page";
import { findDemoProperty, listDemoProperties } from "@/lib/demo/properties";

type ReviewPageProps = {
  params: Promise<{ propertyId: string }>;
};

export function generateStaticParams() {
  return listDemoProperties().map((property) => ({ propertyId: property.id }));
}

export default async function ReviewPage({ params }: ReviewPageProps) {
  const { propertyId } = await params;
  const property = findDemoProperty(propertyId);

  if (!property) {
    notFound();
  }

  return <ReviewSignPage property={property} />;
}
