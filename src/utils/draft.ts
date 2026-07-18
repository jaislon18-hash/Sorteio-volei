import { Player } from "@prisma/client";

export type DraftResult = {
  teams: { name: string; players: Player[] }[];
  reserves: Player[];
};

/**
 * Fisher-Yates Shuffle
 */
export function shuffleArray<T>(array: T[]): T[] {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

/**
 * Performs the draft logic given a list of players.
 * Requirement: exactly 6 players per team (2 Advanced, 2 Intermediate, 2 Beginner).
 */
export function performDraft(players: Player[]): DraftResult {
  const activePlayers = players.filter((p) => p.status === "Ativo");

  // Separate by category
  let advanced = activePlayers.filter((p) => p.category === "Avançado");
  let intermediate = activePlayers.filter((p) => p.category === "Intermediário");
  let beginner = activePlayers.filter((p) => p.category === "Iniciante");

  // Shuffle each category
  advanced = shuffleArray(advanced);
  intermediate = shuffleArray(intermediate);
  beginner = shuffleArray(beginner);

  // Calculate maximum number of teams possible
  const maxTeams = Math.min(
    Math.floor(advanced.length / 2),
    Math.floor(intermediate.length / 2),
    Math.floor(beginner.length / 2)
  );

  const teams: { name: string; players: Player[] }[] = [];
  
  if (maxTeams === 0) {
    return { teams: [], reserves: activePlayers };
  }

  for (let i = 0; i < maxTeams; i++) {
    const teamPlayers = [
      ...advanced.splice(0, 2),
      ...intermediate.splice(0, 2),
      ...beginner.splice(0, 2),
    ];

    teams.push({
      name: `Time ${i + 1}`,
      players: teamPlayers,
    });
  }

  // All remaining players are reserves
  const reserves = [...advanced, ...intermediate, ...beginner];

  return {
    teams,
    reserves,
  };
}
