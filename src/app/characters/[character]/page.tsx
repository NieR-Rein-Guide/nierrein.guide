import Costume from "@components/pages/costume";
import { getCharacterPageData } from "../data";
export const instant = false;

interface CharacterPageProps {
  params: Promise<{ character: string }>;
}

export default async function Page({ params }: CharacterPageProps) {
  const { character } = await params;
  const props = await getCharacterPageData(character);
  return <Costume {...props} />;
}
