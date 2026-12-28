export interface FontStylePreset {
  id: string;
  label: string;
  sample: string;
  transform: (text: string) => string;
}

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const DIGITS = '0123456789';

function mapChars(text: string, upperArr: string[], lowerArr: string[], digitArr?: string[]): string {
  return Array.from(text)
    .map((ch) => {
      const u = UPPER.indexOf(ch);
      if (u !== -1 && upperArr[u]) return upperArr[u];
      const l = LOWER.indexOf(ch);
      if (l !== -1 && lowerArr[l]) return lowerArr[l];
      if (digitArr) {
        const d = DIGITS.indexOf(ch);
        if (d !== -1 && digitArr[d]) return digitArr[d];
      }
      return ch;
    })
    .join('');
}

function makeRange(start: number, count: number): string[] {
  return Array.from({ length: count }, (_, i) => String.fromCodePoint(start + i));
}

const OUTLINE_UPPER = [
  '𝔸','𝔹','ℂ','𝔻','𝔼','𝔽','𝔾','ℍ','𝕀','𝕁','𝕂','𝕃','𝕄',
  'ℕ','𝕆','ℙ','ℚ','ℝ','𝕊','𝕋','𝕌','𝕍','𝕎','𝕏','𝕐','ℤ',
];
const OUTLINE_LOWER = makeRange(0x1d552, 26);
const OUTLINE_DIGITS = makeRange(0x1d7d8, 10);

const BUBBLE_UPPER = makeRange(0x24b6, 26);
const BUBBLE_LOWER = makeRange(0x24d0, 26);
const BUBBLE_DIGITS = ['⓪','①','②','③','④','⑤','⑥','⑦','⑧','⑨'];

const DARK_BUBBLE_UPPER = makeRange(0x1f150, 26);
const DARK_BUBBLE_LOWER = makeRange(0x1f150, 26);

const CURSIVE_UPPER = makeRange(0x1d4d0, 26);
const CURSIVE_LOWER = makeRange(0x1d4ea, 26);

const BOLD_UPPER = makeRange(0x1d400, 26);
const BOLD_LOWER = makeRange(0x1d41a, 26);
const BOLD_DIGITS = makeRange(0x1d7ce, 10);

const ITALIC_UPPER = makeRange(0x1d434, 26);
const ITALIC_LOWER = [
  '𝑎','𝑏','𝑐','𝑑','𝑒','𝑓','𝑔','ℎ','𝑖','𝑗','𝑘','𝑙','𝑚',
  '𝑛','𝑜','𝑝','𝑞','𝑟','𝑠','𝑡','𝑢','𝑣','𝑤','𝑥','𝑦','𝑧',
];

const MONO_UPPER = makeRange(0x1d670, 26);
const MONO_LOWER = makeRange(0x1d68a, 26);
const MONO_DIGITS = makeRange(0x1d7f6, 10);

const SMALL_CAPS_LOWER = [
  'ᴀ','ʙ','ᴄ','ᴅ','ᴇ','ꜰ','ɢ','ʜ','ɪ','ᴊ','ᴋ','ʟ','ᴍ',
  'ɴ','ᴏ','ᴘ','ǫ','ʀ','s','ᴛ','ᴜ','ᴠ','ᴡ','x','ʏ','ᴢ',
];

const SQUARE_UPPER = makeRange(0x1f130, 26);

const UPSIDE_DOWN_MAP: Record<string, string> = {
  a:'ɐ', b:'q', c:'ɔ', d:'p', e:'ǝ', f:'ɟ', g:'ƃ', h:'ɥ', i:'ı', j:'ɾ', k:'ʞ', l:'l', m:'ɯ',
  n:'u', o:'o', p:'d', q:'b', r:'ɹ', s:'s', t:'ʇ', u:'n', v:'ʌ', w:'ʍ', x:'x', y:'ʎ', z:'z',
  A:'∀', B:'𐐒', C:'Ɔ', D:'ᗡ', E:'Ǝ', F:'Ⅎ', G:'פ', H:'H', I:'I', J:'ſ', K:'ʞ', L:'˥', M:'W',
  N:'N', O:'O', P:'Ԁ', Q:'Ό', R:'ᴚ', S:'S', T:'⊥', U:'∩', V:'Λ', W:'M', X:'X', Y:'⅄', Z:'Z',
  '?':'¿', '!':'¡', '.':'˙', ',':'\'', '(':')', ')':'(', '[':']', ']':'[', '{':'}', '}':'{',
};

export const FONT_STYLES: FontStylePreset[] = [
  {
    id: 'outline',
    label: 'Outline / Double-struck',
    sample: 'Hello Kova',
    transform: (t) => mapChars(t, OUTLINE_UPPER, OUTLINE_LOWER, OUTLINE_DIGITS),
  },
  {
    id: 'bubble',
    label: 'Bubble Text',
    sample: 'Hello Kova',
    transform: (t) => mapChars(t, BUBBLE_UPPER, BUBBLE_LOWER, BUBBLE_DIGITS),
  },
  {
    id: 'dark-bubble',
    label: 'Filled Bubble',
    sample: 'Hello Kova',
    transform: (t) => mapChars(t, DARK_BUBBLE_UPPER, DARK_BUBBLE_LOWER),
  },
  {
    id: 'cursive',
    label: 'Cursive Script',
    sample: 'Hello Kova',
    transform: (t) => mapChars(t, CURSIVE_UPPER, CURSIVE_LOWER),
  },
  {
    id: 'small-caps',
    label: 'Small Caps',
    sample: 'Hello Kova',
    transform: (t) => mapChars(t, UPPER.split(''), SMALL_CAPS_LOWER),
  },
  {
    id: 'bold-serif',
    label: 'Bold Serif',
    sample: 'Hello Kova',
    transform: (t) => mapChars(t, BOLD_UPPER, BOLD_LOWER, BOLD_DIGITS),
  },
  {
    id: 'italic-serif',
    label: 'Italic Serif',
    sample: 'Hello Kova',
    transform: (t) => mapChars(t, ITALIC_UPPER, ITALIC_LOWER),
  },
  {
    id: 'monospace',
    label: 'Monospace',
    sample: 'Hello Kova',
    transform: (t) => mapChars(t, MONO_UPPER, MONO_LOWER, MONO_DIGITS),
  },
  {
    id: 'boxed',
    label: 'Boxed Letters',
    sample: 'Hello Kova',
    transform: (t) => mapChars(t, SQUARE_UPPER, SQUARE_UPPER),
  },
  {
    id: 'strikethrough',
    label: 'Strikethrough',
    sample: 'Hello Kova',
    transform: (t) => Array.from(t).map((ch) => (ch === ' ' ? ch : `${ch}\u0336`)).join(''),
  },
  {
    id: 'underline',
    label: 'Underline',
    sample: 'Hello Kova',
    transform: (t) => Array.from(t).map((ch) => (ch === ' ' ? ch : `${ch}\u0332`)).join(''),
  },
  {
    id: 'upside-down',
    label: 'Upside Down',
    sample: 'Hello Kova',
    transform: (t) => Array.from(t).reverse().map((ch) => UPSIDE_DOWN_MAP[ch] ?? ch).join(''),
  },
];
