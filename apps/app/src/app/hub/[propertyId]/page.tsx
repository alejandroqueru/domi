import { notFound } from "next/navigation";
import { PropertyDetailScreen } from "@/components/property/property-detail-screen";
import { findDemoProperty, listDemoProperties } from "@/lib/demo/properties";

type PropertyPageProps = {
  params: Promise<{ propertyId: string }>;
};

export function generateStaticParams() {
  return listDemoProperties().map((property) => ({ propertyId: property.id }));
}

export default async function PropertyPage({ params }: PropertyPageProps) {
  const { propertyId } = await params;
  const property = findDemoProperty(propertyId);

  if (!property) {
    notFound();
  }

  return <PropertyDetailScreen property={property} />;
}
