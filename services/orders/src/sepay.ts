import { timingSafeEqual } from "node:crypto";

type SepayPaidEvent = {
  invoiceNumber: string;
  amount: number;
  transactionId: string;
};

function record(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : null;
}

function vndAmount(value: unknown): number | null {
  if (typeof value !== "string" && typeof value !== "number") return null;
  const amount = Number(value);
  return Number.isSafeInteger(amount) && amount > 0 ? amount : null;
}

export function matchesSepaySecret(
  provided: string | undefined,
  expected: string,
): boolean {
  if (!provided || !expected) return false;
  const providedBytes = Buffer.from(provided);
  const expectedBytes = Buffer.from(expected);
  return (
    providedBytes.length === expectedBytes.length &&
    timingSafeEqual(providedBytes, expectedBytes)
  );
}

export function parseSepayPaidEvent(value: unknown): SepayPaidEvent | null {
  const payload = record(value);
  const order = record(payload?.order);
  const transaction = record(payload?.transaction);
  if (
    payload?.notification_type !== "ORDER_PAID" ||
    order?.order_status !== "CAPTURED" ||
    order?.order_currency !== "VND" ||
    transaction?.transaction_status !== "APPROVED" ||
    transaction?.transaction_type !== "PAYMENT" ||
    transaction?.transaction_currency !== "VND" ||
    typeof order.order_invoice_number !== "string" ||
    !order.order_invoice_number ||
    typeof transaction.transaction_id !== "string" ||
    !transaction.transaction_id
  )
    return null;

  const orderAmount = vndAmount(order.order_amount);
  const transactionAmount = vndAmount(transaction.transaction_amount);
  if (
    orderAmount === null ||
    transactionAmount === null ||
    orderAmount !== transactionAmount
  )
    return null;

  return {
    invoiceNumber: order.order_invoice_number,
    amount: orderAmount,
    transactionId: transaction.transaction_id,
  };
}
