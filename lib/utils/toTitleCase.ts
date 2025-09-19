export default function toTitleCase(text: string): string {
  const smallWords = new Set(["is", "a", "an", "the", "and", "but", "or", "nor", "on", "in", "with", "to", "of", "at", "by", "for"]);
  return text
    .toLowerCase()
    .split(" ")
    .map((word, index) =>
      index === 0 || !smallWords.has(word) ? word.charAt(0).toUpperCase() + word.slice(1) : word
    )
    .join(" ");
};