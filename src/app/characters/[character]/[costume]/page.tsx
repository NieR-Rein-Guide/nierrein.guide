import Costume from "@components/pages/costume";
import { getCharacterPageData } from "../../data";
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
  return [
    { character: "2b", costume: "alternate-battler" },
    { character: "sarafa", costume: "new-years-belle" },
    { character: "10h", costume: "reborn-warden" },
    { character: "10h", costume: "abstract-savior" },
    { character: "fio", costume: "festive-girl" },
    { character: "2b", costume: "divergent-battler" },
    { character: "gayle", costume: "festive-hunter" },
    { character: "hina", costume: "abyssal-pupil" },
    { character: "zero", costume: "divergent-sister" },
    { character: "akeha", costume: "festive-assassin" },
    { character: "yurie", costume: "festive-ruler" },
    { character: "noelle", costume: "mechanical-weapon" },
    { character: "10h", costume: "sentinel-savior" },
    { character: "noelle", costume: "summer-weapon" },
    { character: "2b", costume: "shattered-battler" },
    { character: "gayle", costume: "mechanical-hunter" },
    { character: "yurie", costume: "yuletide-ruler" },
    { character: "fio", costume: "divine-girl" },
    { character: "a2", costume: "divergent-attacker" },
    { character: "2b", costume: "praying-battler" },
  ];
}
