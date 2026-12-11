import { CATALOG } from "../shared/catalog";
import { seedCatalog } from "./db";

/**
 * Garante que todo produto do catálogo oficial exista no banco.
 * Idempotente: produtos já existentes (mesmo slug) são preservados.
 */
export async function ensureCatalogSeeded(): Promise<void> {
  try {
    const result = await seedCatalog(CATALOG);
    if (result.inserted > 0) console.log(`[Seed] Novos produtos carregados: ${result.inserted}.`);
  } catch (error) {
    console.error("[Seed] Não foi possível carregar o catálogo:", error);
  }
}

// Permite executar manualmente: tsx server/seed.ts
if (process.argv[1]?.includes("seed")) {
  ensureCatalogSeeded()
    .then(() => process.exit(0))
    .catch(error => {
      console.error(error);
      process.exit(1);
    });
}
