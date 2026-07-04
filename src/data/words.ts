import { Topic, WordItem } from "@/types/game";

export const topicLabels: Record<Topic, string> = {
  fruit: "과일",
  animal: "동물",
  country: "나라",
  flower: "꽃",
};

export const wordPool: Record<Topic, string[]> = {
  fruit: ["사과", "바나나", "포도", "수박", "딸기", "복숭아", "참외", "귤"],
  animal: ["강아지", "고양이", "호랑이", "토끼", "기린", "사자", "판다", "코끼리"],
  country: ["한국", "일본", "미국", "프랑스", "독일", "브라질", "캐나다", "호주"],
  flower: ["장미", "튤립", "해바라기", "국화", "백합", "벚꽃", "진달래", "무궁화"],
};

export function createMixedWords(): Record<string, WordItem> {
  const allWords: WordItem[] = [];

  Object.entries(wordPool).forEach(([topic, words]) => {
    words.forEach((text) => {
      const id =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${topic}-${text}-${Math.random().toString(36).slice(2)}`;

      allWords.push({ id, text, topic: topic as Topic });
    });
  });

  const shuffled = [...allWords].sort(() => Math.random() - 0.5);

  return shuffled.reduce<Record<string, WordItem>>((acc, word) => {
    acc[word.id] = word;
    return acc;
  }, {});
}
