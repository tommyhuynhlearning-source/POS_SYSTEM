import assert from "node:assert/strict";
import test from "node:test";
import { matchesSepaySecret, parseSepayPaidEvent } from "./sepay";

const paidEvent = {
  notification_type: "ORDER_PAID",
  order: {
    order_status: "CAPTURED",
    order_currency: "VND",
    order_amount: "125000",
    order_invoice_number: "POS-123",
  },
  transaction: {
    transaction_status: "APPROVED",
    transaction_type: "PAYMENT",
    transaction_currency: "VND",
    transaction_amount: "125000",
    transaction_id: "transaction-123",
  },
};

test("accepts a paid VND order only when the transaction amount matches", () => {
  assert.deepEqual(parseSepayPaidEvent(paidEvent), {
    invoiceNumber: "POS-123",
    amount: 125000,
    transactionId: "transaction-123",
  });
  assert.equal(
    parseSepayPaidEvent({
      ...paidEvent,
      transaction: { ...paidEvent.transaction, transaction_amount: "124999" },
    }),
    null,
  );
});

test("rejects unsuccessful, non-VND, and fractional payment events", () => {
  assert.equal(
    parseSepayPaidEvent({
      ...paidEvent,
      notification_type: "TRANSACTION_VOID",
    }),
    null,
  );
  assert.equal(
    parseSepayPaidEvent({
      ...paidEvent,
      order: { ...paidEvent.order, order_currency: "USD" },
    }),
    null,
  );
  assert.equal(
    parseSepayPaidEvent({
      ...paidEvent,
      order: { ...paidEvent.order, order_amount: "125000.5" },
    }),
    null,
  );
});

test("compares configured IPN secrets without timing-sensitive equality", () => {
  assert.equal(matchesSepaySecret("ipn-secret", "ipn-secret"), true);
  assert.equal(matchesSepaySecret("wrong", "ipn-secret"), false);
  assert.equal(matchesSepaySecret(undefined, "ipn-secret"), false);
});
