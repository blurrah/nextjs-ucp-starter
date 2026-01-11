import { NextRequest, NextResponse } from "next/server";
import { CheckoutResponse } from "@/lib/ucp/types";
import { UCP_VERSION } from "@/lib/ucp/config";
import { getSession, updateSession } from "@/lib/ucp/store";
import { generateRequestId } from "@/lib/ucp/helpers";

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

  // Cannot cancel already completed or canceled sessions
  if (session.status === "completed") {
    return NextResponse.json(
      {
        ucp: { version: UCP_VERSION, request_id: requestId },
        error: {
          code: "invalid_state",
          message: "Cannot cancel a completed checkout session",
        },
      },
      { status: 400 }
    );
  }

  if (session.status === "canceled") {
    // Already canceled, just return success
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

  const canceledSession = updateSession(id, {
    status: "canceled",
    messages: [
      {
        type: "info",
        text: "This checkout session has been canceled.",
        code: "session_canceled",
      },
    ],
  });

  if (!canceledSession) {
    return NextResponse.json(
      {
        ucp: { version: UCP_VERSION, request_id: requestId },
        error: {
          code: "internal_error",
          message: "Failed to cancel checkout session",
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
    checkout: canceledSession,
  };

  return NextResponse.json(response, {
    headers: { "Request-Id": requestId },
  });
}
