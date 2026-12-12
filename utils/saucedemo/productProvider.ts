import { readFileSync } from "node:fs";
import { resolve } from "node:path";

export interface SauceDemoProduct {
  name: string;
  id: number;
  price: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function loadSauceDemoProducts(): SauceDemoProduct[] {
  const jsonPath = resolve(process.cwd(), "data", "saucedemo-products.json");
  const parsed: unknown = JSON.parse(readFileSync(jsonPath, "utf8"));

  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error("El JSON de productos debe contener una lista no vacía.");
  }

  return parsed.map((entry, index) => {
    const context = `Producto ${index + 1}`;

    if (!isRecord(entry)) {
      throw new Error(`${context}: debe ser un objeto JSON.`);
    }

    const { name, id, price } = entry;

    if (typeof name !== "string" || name.trim() === "") {
      throw new Error(`${context}: "name" debe ser un texto no vacío.`);
    }
    if (typeof id !== "number" || !Number.isInteger(id)) {
      throw new Error(`${context}: "id" debe ser un número entero.`);
    }
    if (typeof price !== "string" || !/^\$\d+\.\d{2}$/.test(price)) {
      throw new Error(`${context}: "price" debe tener el formato "$00.00".`);
    }

    return { name, id, price };
  });
}
