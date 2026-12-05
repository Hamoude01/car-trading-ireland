export const BUYER_RESOURCES = {
  nct: { label: "NCT information", href: "https://www.ncts.ie/" },
  tax: { label: "Motor Tax Online", href: "https://www.motortax.ie/" },
  vrt: { label: "Revenue: Vehicle Registration Tax", href: "https://www.revenue.ie/en/vrt/index.aspx" },
  checks: { label: "CCPC: Buying a car", href: "https://www.ccpc.ie/consumer-advice/cars/buying-a-car" },
};

export type ResourceId = keyof typeof BUYER_RESOURCES;
export type ChatTurn = { role: "user" | "assistant"; content: string };
export type Recommendation = { id: string; title: string; price: number };
export type ChatAnswer = {
  reply: string;
  cars: Recommendation[];
  resources: ResourceId[];
  offerFollowUp: boolean;
};
