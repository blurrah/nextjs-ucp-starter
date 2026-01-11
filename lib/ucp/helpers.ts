import { LineItem, Total, Checkout, CheckoutStatus, Fulfillment } from "./types";
import { TAX_RATE } from "./config";

export function generateId(prefix: string = ""): string {
  const random = Math.random().toString(36).substring(2, 15);
  const timestamp = Date.now().toString(36);
  return prefix ? `${prefix}_${timestamp}${random}` : `${timestamp}${random}`;
}

export function generateRequestId(): string {
  return `req_${generateId()}`;
}

export function calculateTotals(
  lineItems: LineItem[],
  fulfillmentPrice?: number
): Total[] {
  const subtotal = lineItems.reduce(
    (sum, li) => sum + li.item.price * li.quantity,
    0
  );
  const tax = Math.round(subtotal * TAX_RATE);

  const totals: Total[] = [
    { type: "subtotal", amount: subtotal, display_text: "Subtotal" },
    { type: "tax", amount: tax, display_text: "Tax" },
  ];

  if (fulfillmentPrice !== undefined && fulfillmentPrice > 0) {
    totals.push({
      type: "fulfillment",
      amount: fulfillmentPrice,
      display_text: "Shipping",
    });
  }

  const total = subtotal + tax + (fulfillmentPrice || 0);
  totals.push({ type: "total", amount: total, display_text: "Total" });

  return totals;
}

export function getSelectedFulfillmentPrice(
  fulfillment?: Fulfillment
): number | undefined {
  if (!fulfillment?.methods) return undefined;

  let totalFulfillmentPrice = 0;
  let hasSelection = false;

  for (const method of fulfillment.methods) {
    for (const group of method.groups) {
      if (group.selected_option_id) {
        const selectedOption = group.options.find(
          (o) => o.id === group.selected_option_id
        );
        if (selectedOption) {
          totalFulfillmentPrice += selectedOption.price;
          hasSelection = true;
        }
      }
    }
  }

  return hasSelection ? totalFulfillmentPrice : undefined;
}

export function determineCheckoutStatus(checkout: Checkout): CheckoutStatus {
  // If already completed or canceled, don't change
  if (
    checkout.status === "completed" ||
    checkout.status === "canceled" ||
    checkout.status === "complete_in_progress"
  ) {
    return checkout.status;
  }

  const hasBuyerEmail = !!checkout.buyer?.email;
  const hasPaymentInstrument =
    checkout.payment_instruments && checkout.payment_instruments.length > 0;

  // Check if fulfillment is required and selected
  let fulfillmentSatisfied = true;
  if (checkout.fulfillment?.methods && checkout.fulfillment.methods.length > 0) {
    for (const method of checkout.fulfillment.methods) {
      // Need a selected destination
      if (!method.selected_destination_id) {
        fulfillmentSatisfied = false;
        break;
      }
      // Need selected options for all groups
      for (const group of method.groups) {
        if (!group.selected_option_id) {
          fulfillmentSatisfied = false;
          break;
        }
      }
      if (!fulfillmentSatisfied) break;
    }
  }

  if (hasBuyerEmail && hasPaymentInstrument && fulfillmentSatisfied) {
    return "ready_for_complete";
  }

  return "incomplete";
}

export function formatCurrency(amount: number, currency: string = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(amount / 100);
}
