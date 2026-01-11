"use client";

import { useState } from "react";
import { products } from "@/lib/products";

export default function Home() {
  const [response, setResponse] = useState<object | null>(null);
  const [sessionId, setSessionId] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const formatJson = (obj: object) => JSON.stringify(obj, null, 2);

  async function createCheckout() {
    setLoading(true);
    try {
      const res = await fetch("/api/ucp/v1/checkout-sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          line_items: [
            { item: { id: "prod_1" }, quantity: 2 },
            { item: { id: "prod_2" }, quantity: 1 },
          ],
          currency: "USD",
        }),
      });
      const data = await res.json();
      setResponse(data);
      if (data.checkout?.id) {
        setSessionId(data.checkout.id);
      }
    } catch (e) {
      setResponse({ error: String(e) });
    }
    setLoading(false);
  }

  async function addBuyer() {
    if (!sessionId) return alert("Create a checkout first!");
    setLoading(true);
    try {
      const res = await fetch(`/api/ucp/v1/checkout-sessions/${sessionId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          buyer: {
            email: "test@example.com",
            name: "Test User",
            shipping_address: {
              line1: "123 Main St",
              city: "San Francisco",
              state: "CA",
              postal_code: "94102",
              country: "US",
            },
          },
        }),
      });
      const data = await res.json();
      setResponse(data);
    } catch (e) {
      setResponse({ error: String(e) });
    }
    setLoading(false);
  }

  async function addShipping() {
    if (!sessionId) return alert("Create a checkout first!");
    setLoading(true);
    try {
      // First get the session to find the group ID
      const getRes = await fetch(`/api/ucp/v1/checkout-sessions/${sessionId}`);
      const getData = await getRes.json();

      const res = await fetch(`/api/ucp/v1/checkout-sessions/${sessionId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fulfillment: {
            methods: [
              {
                id: "fm_shipping",
                destinations: [
                  {
                    id: "dest_1",
                    type: "shipping",
                    address: {
                      line1: "123 Main St",
                      city: "San Francisco",
                      state: "CA",
                      postal_code: "94102",
                      country: "US",
                    },
                  },
                ],
                selected_destination_id: "dest_1",
              },
            ],
          },
        }),
      });
      const data = await res.json();
      setResponse(data);
    } catch (e) {
      setResponse({ error: String(e) });
    }
    setLoading(false);
  }

  async function selectShippingOption() {
    if (!sessionId) return alert("Create a checkout first!");
    setLoading(true);
    try {
      // Get current session to find group ID
      const getRes = await fetch(`/api/ucp/v1/checkout-sessions/${sessionId}`);
      const getData = await getRes.json();
      const groupId = getData.checkout?.fulfillment?.methods?.[0]?.groups?.[0]?.id;

      if (!groupId) {
        setResponse({ error: "Add shipping destination first!" });
        setLoading(false);
        return;
      }

      const res = await fetch(`/api/ucp/v1/checkout-sessions/${sessionId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fulfillment: {
            methods: [
              {
                id: "fm_shipping",
                groups: [
                  {
                    id: groupId,
                    selected_option_id: "express",
                  },
                ],
              },
            ],
          },
        }),
      });
      const data = await res.json();
      setResponse(data);
    } catch (e) {
      setResponse({ error: String(e) });
    }
    setLoading(false);
  }

  async function addPayment() {
    if (!sessionId) return alert("Create a checkout first!");
    setLoading(true);
    try {
      const res = await fetch(`/api/ucp/v1/checkout-sessions/${sessionId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payment_instruments: [
            {
              handler_id: "mock-card-handler",
              data: {
                card_number: "4242424242424242",
                exp_month: 12,
                exp_year: 2025,
                cvc: "123",
              },
            },
          ],
        }),
      });
      const data = await res.json();
      setResponse(data);
    } catch (e) {
      setResponse({ error: String(e) });
    }
    setLoading(false);
  }

  async function completeCheckout() {
    if (!sessionId) return alert("Create a checkout first!");
    setLoading(true);
    try {
      const res = await fetch(
        `/api/ucp/v1/checkout-sessions/${sessionId}/complete`,
        { method: "POST" }
      );
      const data = await res.json();
      setResponse(data);
    } catch (e) {
      setResponse({ error: String(e) });
    }
    setLoading(false);
  }

  async function cancelCheckout() {
    if (!sessionId) return alert("Create a checkout first!");
    setLoading(true);
    try {
      const res = await fetch(
        `/api/ucp/v1/checkout-sessions/${sessionId}/cancel`,
        { method: "POST" }
      );
      const data = await res.json();
      setResponse(data);
    } catch (e) {
      setResponse({ error: String(e) });
    }
    setLoading(false);
  }

  async function getSession() {
    if (!sessionId) return alert("Create a checkout first!");
    setLoading(true);
    try {
      const res = await fetch(`/api/ucp/v1/checkout-sessions/${sessionId}`);
      const data = await res.json();
      setResponse(data);
    } catch (e) {
      setResponse({ error: String(e) });
    }
    setLoading(false);
  }

  function reset() {
    setResponse(null);
    setSessionId("");
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-8 px-4">
      <main className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">
            UCP Starter
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400">
            Universal Commerce Protocol implementation for Next.js
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Column - Controls */}
          <div className="space-y-6">
            {/* Discovery */}
            <section className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-4">
                Discovery
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-4">
                UCP discovery profile is available at:
              </p>
              <code className="block bg-zinc-100 dark:bg-zinc-800 px-3 py-2 rounded text-sm mb-4 break-all">
                GET /.well-known/ucp
              </code>
              <a
                href="/.well-known/ucp"
                target="_blank"
                className="inline-flex items-center text-sm text-blue-600 dark:text-blue-400 hover:underline"
              >
                View Discovery Profile →
              </a>
            </section>

            {/* Products */}
            <section className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-4">
                Sample Products
              </h2>
              <div className="space-y-2">
                {products.map((p) => (
                  <div
                    key={p.id}
                    className="flex justify-between items-center text-sm"
                  >
                    <span className="text-zinc-700 dark:text-zinc-300">
                      {p.title}
                    </span>
                    <span className="text-zinc-500 dark:text-zinc-500 font-mono">
                      ${(p.price / 100).toFixed(2)} ({p.id})
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Test Flow */}
            <section className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-4">
                Test Checkout Flow
              </h2>

              {sessionId && (
                <div className="mb-4 p-3 bg-green-50 dark:bg-green-900/20 rounded border border-green-200 dark:border-green-800">
                  <p className="text-sm text-green-800 dark:text-green-200">
                    Session: <code className="font-mono">{sessionId}</code>
                  </p>
                </div>
              )}

              <div className="space-y-3">
                <button
                  onClick={createCheckout}
                  disabled={loading}
                  className="w-full py-2 px-4 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-lg hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-50 text-sm font-medium"
                >
                  1. Create Checkout Session
                </button>

                <button
                  onClick={addBuyer}
                  disabled={loading || !sessionId}
                  className="w-full py-2 px-4 bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-700 disabled:opacity-50 text-sm font-medium"
                >
                  2. Add Buyer Info
                </button>

                <button
                  onClick={addShipping}
                  disabled={loading || !sessionId}
                  className="w-full py-2 px-4 bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-700 disabled:opacity-50 text-sm font-medium"
                >
                  3. Add Shipping Destination
                </button>

                <button
                  onClick={selectShippingOption}
                  disabled={loading || !sessionId}
                  className="w-full py-2 px-4 bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-700 disabled:opacity-50 text-sm font-medium"
                >
                  4. Select Shipping Option (Express)
                </button>

                <button
                  onClick={addPayment}
                  disabled={loading || !sessionId}
                  className="w-full py-2 px-4 bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-700 disabled:opacity-50 text-sm font-medium"
                >
                  5. Add Payment Instrument
                </button>

                <button
                  onClick={completeCheckout}
                  disabled={loading || !sessionId}
                  className="w-full py-2 px-4 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 text-sm font-medium"
                >
                  6. Complete Checkout
                </button>

                <div className="flex gap-2 pt-2">
                  <button
                    onClick={getSession}
                    disabled={loading || !sessionId}
                    className="flex-1 py-2 px-4 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-50 text-sm"
                  >
                    Get Session
                  </button>
                  <button
                    onClick={cancelCheckout}
                    disabled={loading || !sessionId}
                    className="flex-1 py-2 px-4 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-50 text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={reset}
                    className="flex-1 py-2 px-4 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 text-sm"
                  >
                    Reset
                  </button>
                </div>
              </div>
            </section>
          </div>

          {/* Right Column - Response & Curl */}
          <div className="space-y-6">
            {/* Response */}
            <section className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-4">
                API Response
              </h2>
              <pre className="bg-zinc-950 text-zinc-100 p-4 rounded-lg text-xs overflow-auto max-h-96">
                {response
                  ? formatJson(response)
                  : "// Response will appear here"}
              </pre>
            </section>

            {/* Curl Examples */}
            <section className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-4">
                Curl Examples
              </h2>
              <div className="space-y-4 text-xs">
                <div>
                  <p className="text-zinc-600 dark:text-zinc-400 mb-1 font-medium">
                    Create Checkout:
                  </p>
                  <pre className="bg-zinc-100 dark:bg-zinc-800 p-3 rounded overflow-x-auto whitespace-pre-wrap">
{`curl -X POST http://localhost:3000/api/ucp/v1/checkout-sessions \\
  -H "Content-Type: application/json" \\
  -d '{"line_items":[{"item":{"id":"prod_1"},"quantity":1}],"currency":"USD"}'`}
                  </pre>
                </div>
                <div>
                  <p className="text-zinc-600 dark:text-zinc-400 mb-1 font-medium">
                    Update with Buyer:
                  </p>
                  <pre className="bg-zinc-100 dark:bg-zinc-800 p-3 rounded overflow-x-auto whitespace-pre-wrap">
{`curl -X PUT http://localhost:3000/api/ucp/v1/checkout-sessions/{id} \\
  -H "Content-Type: application/json" \\
  -d '{"buyer":{"email":"test@example.com"}}'`}
                  </pre>
                </div>
                <div>
                  <p className="text-zinc-600 dark:text-zinc-400 mb-1 font-medium">
                    Complete Checkout:
                  </p>
                  <pre className="bg-zinc-100 dark:bg-zinc-800 p-3 rounded overflow-x-auto whitespace-pre-wrap">
{`curl -X POST http://localhost:3000/api/ucp/v1/checkout-sessions/{id}/complete`}
                  </pre>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
