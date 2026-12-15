import { SauceInventoryPage } from "../../pages/saucedemo/SauceInventoryPage";

// Representa los datos visibles de una card del inventario.
export interface InventoryProduct {
  name: string;
  description: string;
  price: string;
}

// Convierte un precio de texto ("$29.99", "$ 29.99 ") a número (29.99).
// Limpia el símbolo "$" y todos los espacios antes de convertir.
export function parsePrice(priceText: string): number {
  const cleaned = priceText.replace(/\$/g, "").replace(/\s+/g, "");
  const value = Number(cleaned);

  if (cleaned === "" || Number.isNaN(value)) {
    throw new Error(`El precio "${priceText}" no es un número válido.`);
  }

  return value;
}

// Devuelve la lista de productos del inventario (nombre, descripción, precio)
// en el mismo orden en que se muestran las cards en pantalla.
export async function getInventoryProducts(
  inventoryPage: SauceInventoryPage,
): Promise<InventoryProduct[]> {
  const names = await inventoryPage.getProductNames();
  const descriptions = await inventoryPage.getProductDescriptions();
  const prices = await inventoryPage.getProductPrices();

  if (names.length === 0) {
    throw new Error("No se encontraron productos en el inventario.");
  }

  if (names.length !== descriptions.length || names.length !== prices.length) {
    throw new Error(
      "Cada card debe tener nombre, descripción y precio (las listas no coinciden).",
    );
  }

  const products: InventoryProduct[] = [];

  // index = posición de la card en pantalla; el mismo index en las tres listas
  // corresponde al mismo producto.
  for (let index = 0; index < names.length; index++) {
    products.push({
      name: names[index].trim(),
      description: descriptions[index].trim(),
      price: prices[index].trim(),
    });
  }

  return products;
}
