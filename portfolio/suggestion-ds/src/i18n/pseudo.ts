const ACCENTED: Record<string, string> = {
  a: "á",
  e: "é",
  i: "í",
  o: "ó",
  u: "ú",
  A: "Á",
  E: "É",
  I: "Í",
  O: "Ó",
  U: "Ú",
};

/** A `{name}` placeholder. These are kept byte for byte: they are filled in later, with real values. */
const PLACEHOLDER = /(\{\w+\})/;

/**
 * Pseudo-localization: turns readable English into text that is still readable but behaves like a
 * longer, accented language, so layout problems show up before a real translation does.
 *
 * - Vowels get accents ("Accept" becomes "Áccépt"): text that is still English-shaped, and any string
 *   that was NOT routed through `t()` stays plain and stands out on screen. Accents also test fonts.
 * - The text grows by `expansion` (default 35%, the middle of the 30–40% that German, French or
 *   Finnish typically add to English). The growth is spread over the vowels of each word, by repeating
 *   an accented vowel, so word breaks stay where they were and wrapping behaves like real text. Text
 *   with no vowels is padded with "~" at the end.
 * - The whole thing is wrapped in `[ ]`: a missing bracket means something clipped the end of the text.
 * - `{name}` placeholders are left untouched (not accented, not stretched) so they can still be filled.
 *
 * The result is always `1 + expansion` times the original length, plus the two brackets.
 */
export function pseudoLocalize(text: string, expansion = 0.35): string {
  const parts = text.split(PLACEHOLDER);
  // Even indexes are plain text, odd indexes are placeholders (the capture group of the split).
  const vowelCount = parts.reduce((total, part, index) => (index % 2 === 0 ? total + (part.match(/[aeiouAEIOU]/g)?.length ?? 0) : total), 0);
  const extra = Math.ceil(text.length * expansion);

  // How many extra copies each vowel gets: floor(k * V / N) spreads the N copies evenly over V vowels.
  const repeats = new Array<number>(vowelCount).fill(0);
  if (vowelCount > 0) {
    for (let k = 0; k < extra; k += 1) {
      const slot = Math.floor((k * vowelCount) / extra);
      repeats[slot] = (repeats[slot] ?? 0) + 1;
    }
  }

  let seen = 0;
  const body = parts
    .map((part, index) => {
      if (index % 2 === 1) return part;
      return part.replace(/[a-zA-Z]/g, (char) => {
        const accented = ACCENTED[char];
        if (!accented) return char;
        const copies = repeats[seen] ?? 0;
        seen += 1;
        return accented + accented.toLowerCase().repeat(copies);
      });
    })
    .join("");

  return `[${body}${vowelCount === 0 ? "~".repeat(extra) : ""}]`;
}
