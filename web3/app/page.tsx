import { CampusExplorer } from "@/components/campus-explorer";
import { getContributions } from "@/app/actions";

export default async function Page() {
  const contributions = await getContributions();
  return <CampusExplorer contributions={contributions} />;
}
