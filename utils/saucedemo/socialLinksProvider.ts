import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { SocialNetwork } from "../../pages/saucedemo/SauceSocialLinksPage";

export interface SauceDemoSocialLink {
  network: SocialNetwork;
  expectedHref: RegExp;
}

const NETWORKS: readonly SocialNetwork[] = ["x", "facebook", "linkedin"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function loadSauceDemoSocialLinks(): SauceDemoSocialLink[] {
  const jsonPath = resolve(process.cwd(), "data", "saucedemo-social-links.json");
  const parsed: unknown = JSON.parse(readFileSync(jsonPath, "utf8"));

  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error("El JSON de redes sociales debe contener una lista no vacía.");
  }

  return parsed.map((entry, index) => {
    const context = `Red social ${index + 1}`;

    if (!isRecord(entry)) {
      throw new Error(`${context}: debe ser un objeto JSON.`);
    }

    const { network, expectedHref } = entry;

    if (typeof network !== "string" || !NETWORKS.includes(network as SocialNetwork)) {
      throw new Error(`${context}: "network" debe ser uno de ${NETWORKS.join(", ")}.`);
    }
    if (typeof expectedHref !== "string" || expectedHref.trim() === "") {
      throw new Error(`${context}: "expectedHref" debe ser un texto no vacío.`);
    }

    let hrefPattern: RegExp;
    try {
      hrefPattern = new RegExp(expectedHref);
    } catch {
      throw new Error(`${context}: "expectedHref" no es una expresión regular válida.`);
    }

    return { network: network as SocialNetwork, expectedHref: hrefPattern };
  });
}
