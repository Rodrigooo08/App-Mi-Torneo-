// Up to three letters for the badge: "Villa Jardín" is VJ, "Chijra" is CHI, "Cupo A1" is A1.
export function getTeamCode(name: string): string {
  const words = name.split(/[^\p{L}\p{N}]+/u).filter((word) => word && !/^(de|del|la|las|los|el|y)$/i.test(word));
  const slot = words.find((word) => /\p{N}/u.test(word) && word.length <= 3);
  if (slot) return slot.toUpperCase();
  const letters = words.length > 1 ? words.slice(0, 3).map((word) => word[0]).join('') : (words[0] ?? name).slice(0, 3);
  return letters.toUpperCase();
}
