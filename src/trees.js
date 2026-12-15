// Shared by the browser and server.js, so the server validates with the same rules the form uses.

export const FRUITS = {
  mango: { name: 'Mango', emoji: '🥭' },
  pitanga: { name: 'Surinam cherry', emoji: '🍒' },
  guava: { name: 'Guava', emoji: '🍐' },
  jabuticaba: { name: 'Jabuticaba', emoji: '🫐' },
  acerola: { name: 'Acerola', emoji: '🍒' },
  mulberry: { name: 'Mulberry', emoji: '🫐' },
  lemon: { name: 'Lemon', emoji: '🍋' },
  orange: { name: 'Orange', emoji: '🍊' },
  banana: { name: 'Banana', emoji: '🍌' },
  avocado: { name: 'Avocado', emoji: '🥑' },
  cashew: { name: 'Cashew', emoji: '🍎' },
  jackfruit: { name: 'Jackfruit', emoji: '🍈' },
  other: { name: 'Other', emoji: '🌳' },
};

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Months are 1–12; a season may wrap the year (Nov → Feb). */
export function inSeason(start, end, month) {
  return start <= end ? month >= start && month <= end : month >= start || month <= end;
}

/** Returns a clean tree object, or throws an Error with a message for the user. */
export function validateTree(input) {
  const t = input ?? {};
  const isMonth = (m) => Number.isInteger(m) && m >= 1 && m <= 12;
  if (!Object.hasOwn(FRUITS, t.fruit)) throw new Error('Invalid species.');
  if (typeof t.lat !== 'number' || !(t.lat >= -90 && t.lat <= 90)) throw new Error('Invalid latitude.');
  if (typeof t.lng !== 'number' || !(t.lng >= -180 && t.lng <= 180)) throw new Error('Invalid longitude.');
  if (!isMonth(t.start) || !isMonth(t.end)) throw new Error('Invalid harvest months.');
  const note = typeof t.note === 'string' ? t.note.trim() : '';
  if (note.length > 200) throw new Error('Note must be at most 200 characters.');
  return { fruit: t.fruit, lat: t.lat, lng: t.lng, start: t.start, end: t.end, note };
}
