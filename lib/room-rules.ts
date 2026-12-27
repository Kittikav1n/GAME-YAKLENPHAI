// Existing rooms keep their original seat numbers and capacity.
export function roomCapacity(game: { code: string; maxPlayers: number }) {
  return game.code === "POK_DENG" ? Math.min(6, game.maxPlayers) : game.maxPlayers;
}
