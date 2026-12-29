import Costume from "@components/pages/costume";
import { getCharacterPageData, getCostumeStaticParams } from "../../data";
export const instant = false;

interface CostumePageProps {
  params: Promise<{ character: string; costume: string }>;
}

export default async function Page({ params }: CostumePageProps) {
  const { character, costume } = await params;
  const props = await getCharacterPageData(character, costume);
  return <Costume {...props} />;
}

export async function generateStaticParams() {
  const params = await getCostumeStaticParams();
  return params.length
    ? params
    : [{ character: "__placeholder__", costume: "__placeholder__" }];
}
