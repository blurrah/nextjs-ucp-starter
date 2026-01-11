import { NextRequest, NextResponse } from "next/server";
import {
  Checkout,
  CreateCheckoutRequest,
  CheckoutResponse,
  LineItem,
  Fulfillment,
  FulfillmentMethod,
} from "@/lib/ucp/types";
import {
  UCP_VERSION,
  MOCK_PAYMENT_HANDLER,
  DEFAULT_LINKS,
} from "@/lib/ucp/config";
import { createSession, calculateExpiryTime } from "@/lib/ucp/store";
import {
  generateId,
  generateRequestId,
  calculateTotals,
} from "@/lib/ucp/helpers";
import { getProductById } from "@/lib/products";

export async function POST(request: NextRequest) {
  const requestId =
    request.headers.get("Request-Id") || generateRequestId();

  try {
    const body: CreateCheckoutRequest = await request.json();

    // Validate required fields
    if (!body.line_items || body.line_items.length === 0) {
      return NextResponse.json(
        {
          ucp: { version: UCP_VERSION, request_id: requestId },
          error: {
            code: "invalid_request",
            message: "line_items is required and must not be empty",
          },
        },
        { status: 400 }
      );
    }

    // Process line items
    const lineItems: LineItem[] = [];
    for (const li of body.line_items) {
      const lineItemId = generateId("li");

      // If only item.id is provided, look up the product
      let item = li.item;
      if ("id" in item && Object.keys(item).length === 1) {
        const product = getProductById(item.id);
        if (!product) {
          return NextResponse.json(
            {
              ucp: { version: UCP_VERSION, request_id: requestId },
              error: {
                code: "invalid_item",
                message: `Product with id "${item.id}" not found`,
              },
            },
            { status: 400 }
          );
        }
        item = {
          id: product.id,
          title: product.title,
          subtitle: product.subtitle,
          description: product.description,
          image_url: product.image_url,
          price: product.price,
        };
      }

      // Validate item has required fields
      if (!("price" in item) || !("title" in item)) {
        return NextResponse.json(
          {
            ucp: { version: UCP_VERSION, request_id: requestId },
            error: {
              code: "invalid_item",
              message: "Each item must have at least id, title, and price",
            },
          },
          { status: 400 }
        );
      }

      lineItems.push({
        id: lineItemId,
        item: item as LineItem["item"],
        quantity: li.quantity || 1,
      });
    }

    // Create fulfillment structure for physical items
    const lineItemIds = lineItems.map((li) => li.id);
    const fulfillment: Fulfillment = {
      available_methods: [
        { type: "shipping", line_item_ids: lineItemIds },
      ],
      methods: [],
    };

    const now = new Date().toISOString();
    const sessionId = generateId("cs");

    const checkout: Checkout = {
      id: sessionId,
      status: "incomplete",
      currency: body.currency || "USD",
      line_items: lineItems,
      buyer: body.buyer,
      totals: calculateTotals(lineItems),
      payment_handlers: [MOCK_PAYMENT_HANDLER],
      fulfillment,
      links: DEFAULT_LINKS,
      metadata: body.metadata,
      created_at: now,
      updated_at: now,
      expires_at: calculateExpiryTime(),
    };

    createSession(checkout);

    const response: CheckoutResponse = {
      ucp: {
        version: UCP_VERSION,
        request_id: requestId,
      },
      checkout,
    };

    return NextResponse.json(response, {
      status: 201,
      headers: {
        "Request-Id": requestId,
        Location: `/api/ucp/v1/checkout-sessions/${sessionId}`,
      },
    });
  } catch (error) {
    console.error("Error creating checkout session:", error);
    return NextResponse.json(
      {
        ucp: { version: UCP_VERSION, request_id: requestId },
        error: {
          code: "internal_error",
          message: "Failed to create checkout session",
        },
      },
      { status: 500 }
    );
  }
}
