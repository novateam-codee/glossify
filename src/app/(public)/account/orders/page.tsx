import { OrdersView } from "@/components/account/AccountViews";
import { getBranches } from "@/lib/data/catalog";

export default async function OrdersPage() {
  return <OrdersView branches={await getBranches()} />;
}
