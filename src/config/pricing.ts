export type PlanId =
  | "free"
  | "developer"
  | "growth"
  | "business"
  | "scale"
  | "enterprise";

export type PlanLimits = {
  connectedAccounts: number;
  postsPerMonth: number;
  apiRequestsPerMonth: number;
  scheduledPosts: number;
  teamMembers: number;
  mediaStorageMb: number;
  webhooks: number;
};

export type PricingPlan = {
  id: PlanId;
  name: string;
  price: number | null;
  priceLabel: string;
  description: string;
  highlighted?: boolean;
  cta: string;
  ctaHref: string;
  limits: PlanLimits;
  features: string[];
};

/** Configurable plan limits — never marketed as unlimited without controls. */
export const pricingPlans: PricingPlan[] = [
  {
    id: "free",
    name: "Free",
    price: 0,
    priceLabel: "$0",
    description: "Explore the API and ship a proof of concept.",
    cta: "Get API Key",
    ctaHref: "/register",
    limits: {
      connectedAccounts: 2,
      postsPerMonth: 50,
      apiRequestsPerMonth: 1_000,
      scheduledPosts: 10,
      teamMembers: 1,
      mediaStorageMb: 100,
      webhooks: 1,
    },
    features: [
      "2 connected accounts",
      "50 posts / month",
      "1,000 API requests / month",
      "Community support",
    ],
  },
  {
    id: "developer",
    name: "Developer",
    price: 29,
    priceLabel: "$29",
    description: "For indie builders and early SaaS products.",
    cta: "Start Developer",
    ctaHref: "/register?plan=developer",
    limits: {
      connectedAccounts: 10,
      postsPerMonth: 500,
      apiRequestsPerMonth: 25_000,
      scheduledPosts: 100,
      teamMembers: 3,
      mediaStorageMb: 2_000,
      webhooks: 5,
    },
    features: [
      "10 connected accounts",
      "500 posts / month",
      "25,000 API requests / month",
      "Email support",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    price: 99,
    priceLabel: "$99",
    description: "Scale publishing across more brands and agents.",
    highlighted: true,
    cta: "Start Growth",
    ctaHref: "/register?plan=growth",
    limits: {
      connectedAccounts: 50,
      postsPerMonth: 5_000,
      apiRequestsPerMonth: 250_000,
      scheduledPosts: 1_000,
      teamMembers: 10,
      mediaStorageMb: 20_000,
      webhooks: 25,
    },
    features: [
      "50 connected accounts",
      "5,000 posts / month",
      "250,000 API requests / month",
      "Priority support",
      "Webhook delivery logs",
    ],
  },
  {
    id: "business",
    name: "Business",
    price: 299,
    priceLabel: "$299",
    description: "Higher limits for production SaaS workloads.",
    cta: "Start Business",
    ctaHref: "/register?plan=business",
    limits: {
      connectedAccounts: 200,
      postsPerMonth: 25_000,
      apiRequestsPerMonth: 1_000_000,
      scheduledPosts: 5_000,
      teamMembers: 25,
      mediaStorageMb: 100_000,
      webhooks: 100,
    },
    features: [
      "200 connected accounts",
      "25,000 posts / month",
      "1M API requests / month",
      "SSO-ready workspace roles",
      "Dedicated success channel",
    ],
  },
  {
    id: "scale",
    name: "Scale",
    price: 999,
    priceLabel: "$999",
    description: "High-volume publishing with hardened controls.",
    cta: "Start Scale",
    ctaHref: "/register?plan=scale",
    limits: {
      connectedAccounts: 1_000,
      postsPerMonth: 150_000,
      apiRequestsPerMonth: 10_000_000,
      scheduledPosts: 50_000,
      teamMembers: 100,
      mediaStorageMb: 500_000,
      webhooks: 500,
    },
    features: [
      "1,000 connected accounts",
      "150,000 posts / month",
      "10M API requests / month",
      "Custom rate-limit tuning",
      "SLA-backed support",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: null,
    priceLabel: "Custom",
    description: "Custom limits, contracts, and deployment options.",
    cta: "Contact sales",
    ctaHref: "/contact?topic=enterprise",
    limits: {
      connectedAccounts: 5_000,
      postsPerMonth: 1_000_000,
      apiRequestsPerMonth: 100_000_000,
      scheduledPosts: 500_000,
      teamMembers: 500,
      mediaStorageMb: 5_000_000,
      webhooks: 2_000,
    },
    features: [
      "Negotiated account & request caps",
      "Private networking options",
      "Security review support",
      "Custom SLAs & MSAs",
    ],
  },
];

export function getPlanById(id: PlanId): PricingPlan {
  const plan = pricingPlans.find((p) => p.id === id);
  if (!plan) throw new Error(`Unknown plan: ${id}`);
  return plan;
}
