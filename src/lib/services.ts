import type { getMessages } from "@/lib/i18n";

type Items = ReturnType<typeof getMessages>["services"]["items"];

/** Rekkefølge, ankerlenke og utsnitt av hustegningen for hver tjeneste. */
const order = [
  { key: "iam", id: "identitet", view: "200 380 160 120" },
  { key: "mdm", id: "enheter", view: "368 371 172 129" },
  { key: "ms", id: "beskyttelse", view: "150 84 460 345" },
  { key: "collab", id: "samhandling", view: "200 238 176 132" },
  { key: "ai", id: "ki", view: "386 241 172 129" },
  { key: "groundwork", id: "grunnmur", view: "170 440 270 202" },
  { key: "securityMonitoring", id: "overvaking", view: "292 108 176 132" }
] as const;

export function getServices(items: Items) {
  return order.map(({ key, id, view }) => ({
    key,
    id,
    view,
    title: items[`${key}Title`],
    description: items[`${key}Desc`],
    bullets: items[`${key}Bullets`]
  }));
}
