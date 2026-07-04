import { Player } from "@/types/game";

export function getTopPlayers(players?: Record<string, Player>) {
  if (!players) return [];

  return Object.values(players)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}
