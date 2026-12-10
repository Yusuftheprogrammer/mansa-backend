// this is for arabic numeric shapes 
const ARABIC_DIGITS = /[٠-٩]/g;

export function normalizeEgyptPhone(input: string): string | null {
  const digits = input
    .replace(ARABIC_DIGITS, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\s\-()]/g, '');
  const m = digits.match(/^(?:\+?20|0020|0)?(1[0125]\d{8})$/);
  return m ? `+20${m[1]}` : null; // always stored as +201XXXXXXXXX
}