import { NextRequest, NextResponse } from "next/server";
import { DiscoveryProfile } from "@/lib/ucp/types";
import { UCP_VERSION, UCP_CAPABILITIES, MOCK_PAYMENT_HANDLER } from "@/lib/ucp/config";

export async function GET(request: NextRequest) {
  const host = request.headers.get("host") || "localhost:3000";
  const protocol = host.includes("localhost") ? "http" : "https";

  const profile: DiscoveryProfile = {
    ucp: {
      version: UCP_VERSION,
      services: {
        "dev.ucp.shopping": {
          version: UCP_VERSION,
          rest: {
            endpoint: `${protocol}://${host}/api/ucp/v1`,
          },
        },
      },
      capabilities: UCP_CAPABILITIES,
    },
    payment: {
      handlers: [MOCK_PAYMENT_HANDLER],
    },
  };

  return NextResponse.json(profile, {
    headers: {
      "Cache-Control": "public, max-age=3600",
    },
  });
}
