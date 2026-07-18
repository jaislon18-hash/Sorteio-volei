import { DraftResult } from "./draft";

export const copyToClipboard = (result: DraftResult) => {
  let text = "Sorteio de Vôlei\n\n";

  result.teams.forEach((team) => {
    text += `${team.name}\n`;
    team.players.forEach((p) => {
      text += `- ${p.name} (${p.category})\n`;
    });
    text += "\n";
  });

  if (result.reserves.length > 0) {
    text += "Reservas\n";
    result.reserves.forEach((p) => {
      text += `- ${p.name} (${p.category})\n`;
    });
  }

  navigator.clipboard.writeText(text);
  alert("Times copiados para a área de transferência!");
};
