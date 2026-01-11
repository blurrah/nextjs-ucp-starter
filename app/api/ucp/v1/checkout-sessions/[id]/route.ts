import { NextRequest, NextResponse } from "next/server";
import {
  Checkout,
  UpdateCheckoutRequest,
  CheckoutResponse,
  FulfillmentMethod,
  FulfillmentGroup,
  FulfillmentDestination,
} from "@/lib/ucp/types";
import { UCP_VERSION } from "@/lib/ucp/config";
import { getSession, updateSession } from "@/lib/ucp/store";
import {
  generateRequestId,
  calculateTotals,
  getSelectedFulfillmentPrice,
  determineCheckoutStatus,
  generateId,
} from "@/lib/ucp/helpers";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// Default shipping options
const DEFAULT_SHIPPING_OPTIONS = [
  {
    id: "standard",
    name: "Standard Shipping",
    description: "5-7 business days",
    price: 599,
    estimated_delivery: "5-7 business days",
  },
  {
    id: "express",
    name: "Express Shipping",
    description: "2-3 business days",
    price: 1499,
    estimated_delivery: "2-3 business days",
  },
  {
    id: "overnight",
    name: "Overnight Shipping",
    description: "Next business day",
    price: 2999,
    estimated_delivery: "Next business day",
  },
];

export async function GET(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const requestId = request.headers.get("Request-Id") || generateRequestId();

  const session = getSession(id);

  if (!session) {
    return NextResponse.json(
      {
        ucp: { version: UCP_VERSION, request_id: requestId },
        error: {
          code: "not_found",
          message: `Checkout session "${id}" not found`,
        },
      },
      { status: 404 }
    );
  }

  const response: CheckoutResponse = {
    ucp: {
      version: UCP_VERSION,
      request_id: requestId,
    },
    checkout: session,
  };

  return NextResponse.json(response, {
    headers: { "Request-Id": requestId },
  });
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const requestId = request.headers.get("Request-Id") || generateRequestId();

  const session = getSession(id);

  if (!session) {
    return NextResponse.json(
      {
        ucp: { version: UCP_VERSION, request_id: requestId },
        error: {
          code: "not_found",
          message: `Checkout session "${id}" not found`,
        },
      },
      { status: 404 }
    );
  }

  // Cannot update completed or canceled sessions
  if (session.status === "completed" || session.status === "canceled") {
    return NextResponse.json(
      {
        ucp: { version: UCP_VERSION, request_id: requestId },
        error: {
          code: "invalid_state",
          message: `Cannot update checkout session in "${session.status}" status`,
        },
      },
      { status: 400 }
    );
  }

  try {
    const body: UpdateCheckoutRequest = await request.json();
    const updates: Partial<Checkout> = {};

    // Update buyer info
    if (body.buyer) {
      updates.buyer = {
        ...session.buyer,
        ...body.buyer,
      };
    }

    // Update line item quantities
    if (body.line_items) {
      const updatedLineItems = session.line_items.map((li) => {
        const update = body.line_items?.find((u) => u.id === li.id);
        if (update && update.quantity !== undefined) {
          return { ...li, quantity: update.quantity };
        }
        return li;
      });
      updates.line_items = updatedLineItems;
    }

    // Update payment instruments
    if (body.payment_instruments) {
      updates.payment_instruments = body.payment_instruments;
    }

    // Handle fulfillment updates
    if (body.fulfillment?.methods) {
      let updatedFulfillment = { ...session.fulfillment! };

      for (const methodUpdate of body.fulfillment.methods) {
        // Find existing method or create new one
        let existingMethod = updatedFulfillment.methods.find(
          (m) => m.id === methodUpdate.id
        );

        if (!existingMethod && methodUpdate.destinations) {
          // Create a new shipping method when destination is provided
          const newMethod: FulfillmentMethod = {
            id: methodUpdate.id || generateId("fm"),
            type: "shipping",
            line_item_ids: session.line_items.map((li) => li.id),
            destinations: methodUpdate.destinations,
            selected_destination_id: methodUpdate.selected_destination_id,
            groups: [
              {
                id: generateId("grp"),
                line_item_ids: session.line_items.map((li) => li.id),
                options: DEFAULT_SHIPPING_OPTIONS,
              },
            ],
          };
          updatedFulfillment.methods = [newMethod];
          existingMethod = newMethod;
        }

        if (existingMethod) {
          // Update selected destination
          if (methodUpdate.selected_destination_id) {
            existingMethod.selected_destination_id =
              methodUpdate.selected_destination_id;
          }

          // Add new destinations if provided
          if (methodUpdate.destinations) {
            existingMethod.destinations = methodUpdate.destinations;
          }

          // Update group selections
          if (methodUpdate.groups) {
            for (const groupUpdate of methodUpdate.groups) {
              const group = existingMethod.groups.find(
                (g) => g.id === groupUpdate.id
              );
              if (group && groupUpdate.selected_option_id) {
                group.selected_option_id = groupUpdate.selected_option_id;
              }
            }
          }
        }
      }

      updates.fulfillment = updatedFulfillment;
    }

    // Recalculate totals
    const lineItems = updates.line_items || session.line_items;
    const fulfillment = updates.fulfillment || session.fulfillment;
    const fulfillmentPrice = getSelectedFulfillmentPrice(fulfillment);
    updates.totals = calculateTotals(lineItems, fulfillmentPrice);

    // Determine new status
    const tempCheckout: Checkout = {
      ...session,
      ...updates,
    };
    updates.status = determineCheckoutStatus(tempCheckout);

    const updatedSession = updateSession(id, updates);

    if (!updatedSession) {
      return NextResponse.json(
        {
          ucp: { version: UCP_VERSION, request_id: requestId },
          error: {
            code: "internal_error",
            message: "Failed to update checkout session",
          },
        },
        { status: 500 }
      );
    }

    const response: CheckoutResponse = {
      ucp: {
        version: UCP_VERSION,
        request_id: requestId,
      },
      checkout: updatedSession,
    };

    return NextResponse.json(response, {
      headers: { "Request-Id": requestId },
    });
  } catch (error) {
    console.error("Error updating checkout session:", error);
    return NextResponse.json(
      {
        ucp: { version: UCP_VERSION, request_id: requestId },
        error: {
          code: "internal_error",
          message: "Failed to update checkout session",
        },
      },
      { status: 500 }
    );
  }
}
