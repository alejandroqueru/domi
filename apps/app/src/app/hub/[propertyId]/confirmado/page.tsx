import { notFound } from "next/navigation";
import { CheckoutConfirmedScreen } from "@/components/checkout/checkout-confirmed-screen";
import { findDemoProperty, listDemoProperties } from "@/lib/demo/properties";

type ConfirmedPageProps = {
  params: Promise<{ propertyId: string }>;
};

export function generateStaticParams() {
  return listDemoProperties().map((property) => ({ propertyId: property.id }));
}

export default async function ConfirmedPage({ params }: ConfirmedPageProps) {
  const { propertyId } = await params;
  const property = findDemoProperty(propertyId);

  if (!property) {
    notFound();
  }

  return <CheckoutConfirmedScreen property={property} />;
}
