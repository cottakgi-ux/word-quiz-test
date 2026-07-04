import { get, ref, runTransaction, set, update } from "firebase/database";
import { createMixedWords } from "@/data/words";
import { database } from "@/lib/firebase";
import { GameState, Player, Topic } from "@/types/game";

const gameRef = ref(database, "game");

export async function resetGame() {
  const snapshot = await get(ref(database, "game/players"));
  const currentPlayers = (snapshot.val() || {}) as Record<string, Player>;

  const resetPlayers = Object.fromEntries(
    Object.entries(currentPlayers).map(([playerId, playerData]) => [
      playerId,
      { ...playerData, score: 0 },
    ])
  ) as Record<string, Player>;

  const initialGameState: GameState = {
    status: "waiting",
    currentTopic: "fruit",
    changeInterval: 3000,
    timeLeft: 60,
    words: createMixedWords(),
    players: resetPlayers,
  };

  await set(gameRef, initialGameState);
}

export async function updateTopic(topic: Topic) {
  await update(gameRef, { currentTopic: topic });
}

export async function updateChangeInterval(interval: number) {
  await update(gameRef, { changeInterval: interval });
}

export async function refreshWords() {
  await update(gameRef, { words: createMixedWords() });
}

export async function startGame() {
  await update(gameRef, {
    status: "playing",
    timeLeft: 60,
    words: createMixedWords(),
  });
}

export async function endGame() {
  await update(gameRef, { status: "ended" });
}

export async function updateTimeLeft(timeLeft: number) {
  await update(gameRef, { timeLeft });
}

export async function joinAsAnonymousPlayer() {
  const playerId =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `player-${Math.random().toString(36).slice(2)}`;
  const randomNumber = Math.floor(1000 + Math.random() * 9000);
  const playerName = `익명${randomNumber}`;

  return registerPlayer(playerId, playerName);
}

export async function registerPlayer(playerId: string, playerName: string) {
  const playerRef = ref(database, `game/players/${playerId}`);

  const player: Player = {
    id: playerId,
    name: playerName,
    score: 0,
  };

  await set(playerRef, player);
  return player;
}

export async function updatePlayerScore(playerId: string, point: number) {
  const scoreRef = ref(database, `game/players/${playerId}/score`);

  await runTransaction(scoreRef, (currentScore) => {
    return (currentScore || 0) + point;
  });
}
