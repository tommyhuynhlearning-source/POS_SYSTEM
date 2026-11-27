import { Dispatch, SetStateAction } from "react";
import { money } from "../../shared/format";

type PaymentReturnPageProps = {
  restaurantName: string;
  result: string;
  status: any;
  loading: boolean;
  notice: string;
  orderId: string;
  cancelling: boolean;
  setRetry: Dispatch<SetStateAction<number>>;
  onCancel: () => void;
};

export function PaymentReturnPage({
  restaurantName,
  result,
  status,
  loading,
  notice,
  orderId,
  cancelling,
  setRetry,
  onCancel,
}: PaymentReturnPageProps) {
  return (
    <main className="posCheckoutShell" data-ui="pos-payment-return">
      <header className="posTopbar">
        <strong>{restaurantName || "Restaurant"} · QR payment</strong>
      </header>
      <section className="checkoutCard qrPaymentReturn">
        <h1>Checking QR payment</h1>
        <p>
          {result === "cancel"
            ? "SePay returned from checkout. Confirm the order status here before taking another payment."
            : result === "error"
              ? "SePay could not complete checkout. The server is checking whether any payment was received."
              : "Waiting for SePay’s verified payment notification."}
        </p>
        <p className="paymentNote" role="status">
          {status?.status === "PENDING_PAYMENT"
            ? `Order is still awaiting payment. Do not collect cash until this QR order is canceled. Amount: ${money(status.totalMinor)}.`
            : loading
              ? "Checking order status…"
              : notice || "Payment status is not available yet."}
        </p>
        {notice && <p className="error">{notice}</p>}
        <div className="qrPaymentActions">
          <button
            className="primary full"
            disabled={loading || cancelling}
            onClick={() => setRetry((current) => current + 1)}
          >
            Check payment status
          </button>
          <button
            className="subtleButton"
            disabled={cancelling || !orderId}
            onClick={onCancel}
          >
            {cancelling
              ? "Canceling QR payment…"
              : "Cancel QR payment and return to checkout"}
          </button>
        </div>
      </section>
    </main>
  );
}
