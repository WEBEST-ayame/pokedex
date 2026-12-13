import { unstable_cache } from "next/cache";
import { bundledCatalog, fetchLatestCatalog, snapshotRevision } from "./catalog-source";

const refreshCatalog = unstable_cache(fetchLatestCatalog, ["pokemon-catalog-v2", snapshotRevision], {
  revalidate: 24 * 60 * 60,
});

export async function getCatalog() {
  try {
    return await refreshCatalog();
  } catch (error) {
    // Also serve a cold deployment when the upstream data is unavailable.
    console.warn("Could not refresh the Pokémon catalog", error);
    return bundledCatalog;
  }
}
