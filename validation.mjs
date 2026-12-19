export function validateProduct(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const { name, sku, category, quantity, price } = value;
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 100 ||
      typeof sku !== 'string' || !sku.trim() || sku.trim().length > 40 ||
      typeof category !== 'string' || !category.trim() || category.trim().length > 60 ||
      typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 0 || quantity > 1000000 ||
      typeof price !== 'number' || !Number.isFinite(price) || price < 0 || price > 10000000) return null;
  return { name: name.trim(), sku: sku.trim().toUpperCase(), category: category.trim(), quantity, price: Math.round(price * 100) / 100 };
}
export const isUuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
