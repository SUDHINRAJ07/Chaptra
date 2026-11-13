import { bookTitle, chapterTitle, contents, passage } from "./sample";

export const heroPageNames = ["Title page", "Copyright", "Contents", "Introduction", "Chapter opening", "Chapter continuation"];

const paper = "#f6eddb";
const ink = "#352015";
const accent = "#815425";
const serif = "Playfair Display Variable, Georgia, serif";
const sans = "Inter Variable, sans-serif";

function paragraph(context: CanvasRenderingContext2D, copy: string, y: number) {
  const words = copy.split(" ");
  let line = "";
  for (const word of words) {
    const next = line ? line + " " + word : word;
    if (line && context.measureText(next).width > 510) {
      context.fillText(line, 95, y);
      y += 38;
      line = word;
    } else {
      line = next;
    }
  }
  if (line) context.fillText(line, 95, y);
  return y + 60;
}

export function drawHeroPage(context: CanvasRenderingContext2D, index: number) {
  const { width, height } = context.canvas;
  const center = width / 2;
  context.fillStyle = paper;
  context.fillRect(0, 0, width, height);
  const fold = context.createLinearGradient(0, 0, 104, 0);
  fold.addColorStop(0, "#5d412c64");
  fold.addColorStop(1, "#5d412c00");
  context.fillStyle = fold;
  context.fillRect(0, 0, 104, height);
  context.textAlign = "center";
  context.fillStyle = accent;

  if (index === 0) {
    context.font = "600 23px " + sans;
    context.letterSpacing = "5px";
    context.fillText("A NOVEL", center, 272);
    context.letterSpacing = "0px";
    context.font = "500 87px " + serif;
    context.fillStyle = ink;
    context.fillText("The Quiet", center, 395);
    context.fillText("Between", center, 487);
    context.fillRect(center - 30, 542, 60, 2);
    context.font = "500 35px " + serif;
    context.fillText("Elena Rowan", center, 627);
    return;
  }

  context.font = "600 19px " + sans;
  context.letterSpacing = "3px";
  context.fillText(index === 4 ? "CHAPTER I" : bookTitle.toUpperCase(), center, 145);
  context.letterSpacing = "0px";
  context.fillStyle = ink;
  context.font = "500 50px " + serif;
  if (index !== 5) context.fillText(index === 4 ? chapterTitle : heroPageNames[index], center, 275);

  context.font = "29px " + serif;
  context.textAlign = "left";
  if (index === 2) {
    contents.forEach(({ title, folio }, row) => {
      const y = 384 + row * 59;
      context.textAlign = "left";
      context.fillText(title, 95, y);
      context.textAlign = "right";
      context.fillText(folio, width - 95, y);
    });
  } else {
    const paragraphs = index === 1
      ? ["The Quiet Between", "Fictional sample manuscript by Elena Rowan.", "Gentize Editions · Demonstration edition"]
      : index === 3
        ? ["Some islands are reached by following a map. Others appear only when the fog lifts and there is no longer a reason to turn back.", "This is the story of a letter without an address and the summer it took to find its reader."]
        : index === 4 ? passage.slice(0, 2) : passage.slice(2);
    paragraphs.reduce((y, copy) => paragraph(context, copy, y), index === 5 ? 245 : 378);
  }

  context.textAlign = "center";
  context.font = "24px " + serif;
  context.fillStyle = accent;
  context.fillText(["", "ii", "iii", "vii", "1", "2"][index], center, 898);
}
