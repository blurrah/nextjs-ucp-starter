// UCP Types based on Universal Commerce Protocol Specification
// https://ucp.dev/specification/overview/

export type UCPVersion = string; // Date string format: "YYYY-MM-DD"

export type CheckoutStatus =
  | "incomplete"
  | "requires_escalation"
  | "ready_for_complete"
  | "complete_in_progress"
  | "completed"
  | "canceled";

export interface Item {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  image_url?: string;
  price: number;
  currency?: string;
  url?: string;
  metadata?: Record<string, unknown>;
}

export interface LineItem {
  id: string;
  item: Item;
  quantity: number;
  restrictions?: {
    min_quantity?: number;
    max_quantity?: number;
    quantity_increment?: number;
  };
}

export interface Address {
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  postal_code: string;
  country: string;
}

export interface Buyer {
  email?: string;
  name?: string;
  phone?: string;
  billing_address?: Address;
  shipping_address?: Address;
}

export interface Total {
  type: "subtotal" | "tax" | "fulfillment" | "discount" | "total";
  amount: number;
  display_text: string;
}

export interface PaymentHandler {
  id: string;
  name: string;
  version: UCPVersion;
  spec: string;
}

export interface PaymentInstrument {
  handler_id: string;
  data: Record<string, unknown>;
}

export interface Link {
  type: "privacy_policy" | "terms_of_service" | "return_policy" | "custom";
  url: string;
  text?: string;
}

export interface Message {
  type: "info" | "warning" | "error";
  text: string;
  code?: string;
}

// Fulfillment Extension Types
export interface FulfillmentDestination {
  id: string;
  type: "shipping" | "pickup";
  address?: Address;
  pickup_location?: {
    name: string;
    address: Address;
  };
}

export interface FulfillmentOption {
  id: string;
  name: string;
  description?: string;
  price: number;
  estimated_delivery?: string;
}

export interface FulfillmentGroup {
  id: string;
  line_item_ids: string[];
  options: FulfillmentOption[];
  selected_option_id?: string;
}

export interface FulfillmentMethod {
  id: string;
  type: "shipping" | "pickup" | "digital";
  line_item_ids: string[];
  destinations: FulfillmentDestination[];
  selected_destination_id?: string;
  groups: FulfillmentGroup[];
}

export interface AvailableFulfillmentMethod {
  type: "shipping" | "pickup" | "digital";
  line_item_ids: string[];
}

export interface Fulfillment {
  available_methods: AvailableFulfillmentMethod[];
  methods: FulfillmentMethod[];
}

// Checkout Session
export interface Checkout {
  id: string;
  status: CheckoutStatus;
  currency: string;
  line_items: LineItem[];
  buyer?: Buyer;
  totals: Total[];
  payment_handlers: PaymentHandler[];
  payment_instruments?: PaymentInstrument[];
  fulfillment?: Fulfillment;
  links: Link[];
  messages?: Message[];
  metadata?: Record<string, unknown>;
  created_at: string;
  updated_at: string;
  expires_at: string;
}

// UCP Response Metadata
export interface UCPMetadata {
  version: UCPVersion;
  request_id: string;
}

// API Response Types
export interface CheckoutResponse {
  ucp: UCPMetadata;
  checkout: Checkout;
}

// Discovery Profile Types
export interface UCPCapability {
  name: string;
  version: UCPVersion;
}

export interface UCPService {
  version: UCPVersion;
  rest?: {
    endpoint: string;
  };
  mcp?: {
    endpoint: string;
  };
}

export interface DiscoveryProfile {
  ucp: {
    version: UCPVersion;
    services: {
      [key: string]: UCPService;
    };
    capabilities: UCPCapability[];
  };
  payment: {
    handlers: PaymentHandler[];
  };
}

// Request Types
export interface CreateCheckoutRequest {
  line_items: Array<{
    item: { id: string } | Item;
    quantity: number;
  }>;
  currency?: string;
  buyer?: Buyer;
  metadata?: Record<string, unknown>;
}

export interface UpdateCheckoutRequest {
  buyer?: Buyer;
  line_items?: Array<{
    id: string;
    quantity?: number;
  }>;
  payment_instruments?: PaymentInstrument[];
  fulfillment?: {
    methods?: Array<{
      id: string;
      selected_destination_id?: string;
      destinations?: FulfillmentDestination[];
      groups?: Array<{
        id: string;
        selected_option_id?: string;
      }>;
    }>;
  };
}
