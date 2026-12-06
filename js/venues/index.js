// One entry point for building any venue.
import { VENUES } from "../venue-specs.js";
import { buildArena } from "./arena.js";
import { buildGym } from "./gym.js";
import { buildStadium } from "./stadium.js";
export { defaultBrand } from "./common.js";

export function buildVenue(id, brand, opts = {}) {
  const spec = VENUES[id] || VENUES.arena;
  if (spec.kind === "gym") return buildGym(spec, brand);
  if (spec.kind === "stadium") return buildStadium(spec, brand, opts);
  return buildArena(spec, brand);
}
