export function formatPrice(amount: number): string {
  return `${Number(amount).toFixed(2)} ₼`;
}

export function generateOrderCode(): string {
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `FL-${randomNum}`;
}

export function slugify(text: string): string {
  const map: Record<string, string> = {
    ə: 'e', Ə: 'e',
    ı: 'i', İ: 'i',
    ö: 'o', Ö: 'o',
    ü: 'u', Ü: 'u',
    ğ: 'g', Ğ: 'g',
    ş: 's', Ş: 's',
    ç: 'c', Ç: 'c',
  };

  return text
    .split('')
    .map((char) => map[char] || char)
    .join('')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}