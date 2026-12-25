import "server-only";
import { cache } from "react";
import { comparisonLinks } from "@/lib/compare";
import { listedVehicles } from "@/lib/repositories/vehicles";

/** The comparisons worth a page, from today's stock; lib/compare.ts says which. Read once a request. */
export const comparisonPairs = cache(async () => comparisonLinks(await listedVehicles()));
