import Costume from "@components/pages/costume";
import { getCharacterPageData, getCharacterStaticParams } from "../data";
export const instant = false;

interface CharacterPageProps {
  params: Promise<{ character: string }>;
}

export default async function Page({ params }: CharacterPageProps) {
  const { character } = await params;
  const props = await getCharacterPageData(character);
  return <Costume {...props} />;
}

export async function generateStaticParams() {
  const params = await getCharacterStaticParams();
  return params.length ? params : [{ character: "__placeholder__" }];
}
