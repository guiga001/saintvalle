import { CATALOG } from "../shared/catalog";
import { countProducts, seedCatalog } from "./db";

/**
 * Carrega o catálogo oficial na primeira execução.
 * Idempotente: produtos já existentes (mesmo slug) são preservados.
 */
export async function ensureCatalogSeeded(): Promise<void> {
  try {
    const total = await countProducts();
    if (total > 0) return;
    const result = await seedCatalog(CATALOG);
    console.log(`[Seed] Catálogo carregado: ${result.inserted} produtos.`);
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
