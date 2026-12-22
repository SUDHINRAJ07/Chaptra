export const bookTitle = "The Quiet Between";
export const chapterTitle = "A Place for Silence";
export const passage = [
  "By the time the ferry reached the island, the morning had lost all its color. The sea and the sky were the same shade of grey, divided only by the thin black line of the pier.",
  "Mara stepped onto the boards with a single bag and an envelope she had carried for three weeks. It bore no address. She had tried twice to open it and twice decided to wait.",
  "At the end of the pier, someone had left a chair facing the water. She sat down. For the first time that summer, there was nowhere else she was expected to be.",
];

export const epubSections = [
  {
    title: "Introduction",
    number: "",
    folio: "vii",
    paragraphs: [
      "On the island, the ferry timetable hangs beside the tide chart. Visitors check the timetable first. Anyone who has missed the last boat knows to look at both.",
      "Mara arrives with one bag and a letter she has put off reading. She expects to stay for a few days. Then a woman at the harbor gives her a key, and she finds her mother's coat on the back of a kitchen chair.",
      "The story follows Mara from the pier to the house she used to know, and down to the ordinary stretch of beach where she finally decides what to do with the letter.",
    ],
  },
  { title: chapterTitle, number: "I.", folio: "1", paragraphs: passage },
  {
    title: "The First Letter",
    number: "II.",
    folio: "17",
    paragraphs: [
      "Mara opened the envelope at the kitchen table with a butter knife. The paper caught at one corner. She almost tore through the first line, which was simply her name.",
      "Her mother had written the date in the top right, as she did on shopping lists and recipes. Under it was a correction: the blue house in Mara's photograph was green when they lived there. Her mother had painted it blue the year after Mara left.",
      "A small brass key fell from the fold. Mara tried it in the bread tin, then in the desk drawer. It turned in the drawer on the first try. Inside were six more envelopes, every one addressed to her.",
    ],
  },
  {
    title: "What the Sea Keeps",
    number: "III.",
    folio: "43",
    paragraphs: [
      "At low tide, Mara followed the sea wall to the place where the stones turned dark. The top of an iron mooring ring was just visible in the sand. She cleared it with the heel of her boot.",
      "Her mother used to tie the boat there while they carried groceries up the steps. One winter the steps broke away. The ring had stayed, though there was nothing left to tie to it.",
      "Mara went back for the afternoon ferry. She put the letters inside her coat against the drizzle. At the terminal, before the boat came in, she sat on the bench and wrote the first line of her reply.",
    ],
  },
];

export const contents = epubSections.map(({ title, number, folio }) => ({
  title: number ? number + " " + title : title,
  folio,
}));
