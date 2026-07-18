import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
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

export const exportToPDF = async (elementId: string) => {
  const element = document.getElementById(elementId);
  if (!element) return;

  const canvas = await html2canvas(element, { scale: 2 });
  const imgData = canvas.toDataURL("image/png");

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const imgProps = pdf.getImageProperties(imgData);
  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

  pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
  pdf.save("sorteio-volei.pdf");
};

export const printDraft = () => {
  window.print();
};
