import { NextRequest, NextResponse } from "next/server";
import { CheckoutResponse } from "@/lib/ucp/types";
import { UCP_VERSION } from "@/lib/ucp/config";
import { getSession, updateSession } from "@/lib/ucp/store";
import { generateRequestId, generateId } from "@/lib/ucp/helpers";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, { params }: RouteParams) {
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

  // Validate session can be completed
  if (session.status !== "ready_for_complete") {
    return NextResponse.json(
      {
        ucp: { version: UCP_VERSION, request_id: requestId },
        error: {
          code: "invalid_state",
          message: `Checkout session must be in "ready_for_complete" status to complete. Current status: "${session.status}"`,
        },
      },
      { status: 400 }
    );
  }

  // Transition to complete_in_progress
  updateSession(id, { status: "complete_in_progress" });

  // Simulate payment processing (in real implementation, this would call payment handler)
  // For demo, we just immediately complete
  const orderId = generateId("ord");

  const completedSession = updateSession(id, {
    status: "completed",
    metadata: {
      ...session.metadata,
      order_id: orderId,
      completed_at: new Date().toISOString(),
    },
    messages: [
      {
        type: "info",
        text: `Order ${orderId} has been successfully placed. Thank you for your purchase!`,
        code: "order_completed",
      },
    ],
  });

  if (!completedSession) {
    return NextResponse.json(
      {
        ucp: { version: UCP_VERSION, request_id: requestId },
        error: {
          code: "internal_error",
          message: "Failed to complete checkout session",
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
    checkout: completedSession,
  };

  return NextResponse.json(response, {
    headers: { "Request-Id": requestId },
  });
}
