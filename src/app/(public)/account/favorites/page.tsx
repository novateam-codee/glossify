import { FavoritesView } from "@/components/account/AccountViews";
import { getServices } from "@/lib/data/catalog";

export default async function FavoritesPage() {
  return <FavoritesView services={await getServices()} />;
}
