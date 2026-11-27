import type {
  Dispatch,
  FormEventHandler,
  SetStateAction,
} from "react";
import { ArrowDownLeft, ArrowRight, LogOut } from "lucide-react";
import type { Dish, User } from "../../shared/types";

type PaymentMethod = "CASH" | "CARD" | "QR" | "GIFT";

type PosCheckoutPageProps = {
  user: User;
  restaurantName: string;
  selectedTable: number | null;
  go: (page: string) => void;
  logout: () => void;
  onSubmit: FormEventHandler<HTMLFormElement>;
  picked: Dish[];
  cart: Record<string, number>;
  total: number;
  money: (amountMinor: number) => string;
  paymentMethod: PaymentMethod;
  setPaymentMethod: Dispatch<SetStateAction<PaymentMethod>>;
  sepayQrEnabled: boolean;
  notice: string;
  loading: boolean;
};

export function PosCheckoutPage({
  user,
  restaurantName,
  selectedTable,
  go,
  logout,
  onSubmit,
  picked,
  cart,
  total,
  money,
  paymentMethod,
  setPaymentMethod,
  sepayQrEnabled,
  notice,
  loading,
}: PosCheckoutPageProps) {
  return (
    <main className="posCheckoutShell" data-ui="pos-checkout">
      <header className="posTopbar">
        <button className="textButton" onClick={() => go("pos")}>
          <ArrowDownLeft size={16} /> Back to POS
        </button>
        <strong>
          {restaurantName || user.restaurantName}
          {selectedTable
            ? ` · Table ${String(selectedTable).padStart(2, "0")}`
            : ""}{" "}
          · Checkout
        </strong>
        <button className="textButton" onClick={logout}>
          <LogOut size={15} /> Sign out
        </button>
      </header>
      <form className="checkoutCard" onSubmit={onSubmit}>
        <p className="eyebrow">CHECKOUT</p>
        <h1>
          {selectedTable
            ? `Table ${String(selectedTable).padStart(2, "0")} · Review order`
            : "Review this order"}
        </h1>
        {picked.map((dish) => (
          <div className="totalLine" key={dish.id}>
            <span>
              {cart[dish.id]} × {dish.name}
            </span>
            <b>{money(dish.priceMinor * cart[dish.id])}</b>
          </div>
        ))}
        <div className="totalLine">
          <span>Total due</span>
          <b>{money(total)}</b>
        </div>
        <fieldset className="paymentMethods">
          <legend>Payment method</legend>
          <div className="paymentMethodGrid">
            {(["CASH", "CARD", "QR", "GIFT"] as const).map((method) => (
              <button
                type="button"
                key={method}
                className={
                  "paymentMethod " +
                  (paymentMethod === method ? "selected" : "")
                }
                onClick={() => setPaymentMethod(method)}
                aria-pressed={paymentMethod === method}
              >
                <span>
                  {method === "CASH"
                    ? "Cash"
                    : method === "CARD"
                      ? "Card"
                      : method === "QR"
                        ? "QR"
                        : "Gift"}
                </span>
                <small>
                  {method === "CASH"
                    ? "Available now"
                    : method === "QR"
                      ? sepayQrEnabled
                        ? "SePay Sandbox"
                        : "Configure SePay first"
                      : "Setup required"}
                </small>
              </button>
            ))}
          </div>
        </fieldset>
        <p className="paymentNote" role="status">
          {paymentMethod === "CASH"
            ? "After receiving cash, confirm it here."
            : paymentMethod === "CARD"
              ? "Card payments need a connected card terminal or provider."
              : paymentMethod === "QR"
                ? sepayQrEnabled
                  ? "SePay Sandbox opens a bank-transfer checkout. The order is paid only after the server verifies SePay’s IPN."
                  : "SePay Sandbox QR needs merchant credentials and a configured IPN secret."
                : "Gift card balance and redemption are not set up yet."}
        </p>
        {notice && <p className="error">{notice}</p>}
        <button
          className="primary full"
          disabled={
            !picked.length ||
            loading ||
            (paymentMethod !== "CASH" &&
              !(paymentMethod === "QR" && sepayQrEnabled))
          }
        >
          {loading
            ? paymentMethod === "QR"
              ? "Opening SePay…"
              : "Saving…"
            : paymentMethod === "CASH"
              ? "Confirm cash received"
              : paymentMethod === "QR"
                ? "Continue to SePay Sandbox"
                : paymentMethod + " unavailable"}{" "}
          <ArrowRight size={16} />
        </button>
      </form>
    </main>
  );
}
