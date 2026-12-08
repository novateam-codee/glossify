import { ReservationView } from "@/components/account/AccountViews";
import { getBranches } from "@/lib/data/catalog";

export default async function ReservationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ReservationView id={id} branches={await getBranches()} />;
}
