import { PaymentHandler, UCPCapability, UCPVersion } from "./types";

export const UCP_VERSION: UCPVersion = "2026-01-11";

export const UCP_CAPABILITIES: UCPCapability[] = [
  { name: "dev.ucp.shopping.checkout", version: "2026-01-11" },
  { name: "dev.ucp.shopping.checkout.fulfillment", version: "2026-01-11" },
];

export const MOCK_PAYMENT_HANDLER: PaymentHandler = {
  id: "mock-card-handler",
  name: "Mock Card Payment",
  version: "2026-01-11",
  spec: "https://example.com/mock-handler",
};

export const DEFAULT_LINKS = [
  { type: "privacy_policy" as const, url: "https://example.com/privacy" },
  { type: "terms_of_service" as const, url: "https://example.com/terms" },
];

export const TAX_RATE = 0.08; // 8% tax

export const SESSION_EXPIRY_HOURS = 6;
