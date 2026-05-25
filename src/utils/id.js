export function createId(prefix) {
  const safePrefix = prefix || 'item';
  return `${safePrefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
