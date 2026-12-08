import { OverviewView } from "@/components/account/AccountViews";
import { getBranches } from "@/lib/data/catalog";

export default async function AccountPage() {
  return <OverviewView branches={await getBranches()} />;
}
