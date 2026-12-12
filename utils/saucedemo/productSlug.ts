// Convierte el nombre de un producto en el slug que SauceDemo usa en sus data-test.
// Ej: "Sauce Labs Backpack" -> "sauce-labs-backpack"
export function toProductSlug(productName: string): string {
  return productName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
