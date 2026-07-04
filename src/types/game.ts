export type Topic = "fruit" | "animal" | "country" | "flower";

export type GameStatus = "waiting" | "playing" | "ended";

export type WordItem = {
  id: string;
  text: string;
  topic: Topic;
};

export type Player = {
  id: string;
  name: string;
  score: number;
};

export type GameState = {
  status: GameStatus;
  currentTopic: Topic;
  changeInterval: number;
  timeLeft: number;
  words: Record<string, WordItem>;
  players: Record<string, Player>;
};
