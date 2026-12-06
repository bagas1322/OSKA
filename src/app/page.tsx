import { getHeroSetting } from "@/lib/content-store";
import { BerandaClient } from "@/components/BerandaClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const hero = await getHeroSetting();
  return <BerandaClient hero={hero} />;
}
