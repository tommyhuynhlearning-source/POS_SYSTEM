import type { Dispatch, FormEventHandler, SetStateAction } from "react";
import {
  ArrowDownLeft,
  ArrowRight,
  Check,
  Minus,
  Plus,
  ShoppingBag,
  Utensils,
} from "lucide-react";
import type { Dish } from "../../shared/types";

type PaymentMethod = "COD" | "CARD" | "QR";

type PublicOrderPagesProps = {
  page: string;
  slug: string;
  publicMenu: any;
  notice: string;
  cart: Record<string, number>;
  setCart: Dispatch<SetStateAction<Record<string, number>>>;
  picked: Dish[];
  total: number;
  money: (amountMinor: number) => string;
  go: (page: string) => void;
  form: Record<string, any>;
  setField: (key: string, value: any) => void;
  onlinePaymentMethod: PaymentMethod;
  setOnlinePaymentMethod: Dispatch<SetStateAction<PaymentMethod>>;
  loading: boolean;
  submitOrder: FormEventHandler<HTMLFormElement>;
  success: any;
};

export function PublicOrderPages({
  page,
  slug,
  publicMenu,
  notice,
  cart,
  setCart,
  picked,
  total,
  money,
  go,
  form,
  setField,
  onlinePaymentMethod,
  setOnlinePaymentMethod,
  loading,
  submitOrder,
  success,
}: PublicOrderPagesProps) {
  if (page === "online")
    return (
      <main className="public publicOrder">
        <header className="publicHead">
          <a className="brand" href="#">
            <span className="brandIcon">
              <Utensils size={18} />
            </span>{" "}
            {publicMenu?.name || "Restaurant menu"}
          </a>
          <span className="publicHeadLabel">
            <span className="publicOpenDot" /> Ordering online
          </span>
        </header>
        {notice && <div className="notice">{notice}</div>}
        {publicMenu ? (
          <>
            <section className="publicIntro">
              <div className="publicIntroCopy">
                <p className="publicKicker">Made fresh at {publicMenu.name}</p>
                <h1>
                  Something good
                  <br />
                  is on the way.
                </h1>
                <p className="publicAddress">{publicMenu.address}</p>
              </div>
              <div className="plateMotif" aria-hidden="true">
                <span />
                <b>
                  GOOD
                  <br />
                  FOOD
                </b>
              </div>
            </section>
            <div className="publicGrid">
              <section className="publicMenuSection" id="menu">
                <div className="publicSectionHead">
                  <div>
                    <p className="publicKicker">From our kitchen</p>
                    <h2>Today’s menu</h2>
                  </div>
                  <span>
                    {publicMenu.dishes.length}{" "}
                    {publicMenu.dishes.length === 1 ? "dish" : "dishes"}
                  </span>
                </div>
                {publicMenu.dishes.length ? (
                  publicMenu.dishes.map((d: Dish) => (
                    <article className="publicDish" key={d.id}>
                      <span className="dishDot" aria-hidden="true" />
                      <div className="publicDishCopy">
                        <h3>{d.name}</h3>
                        <p>
                          {d.description || "Prepared fresh in our kitchen."}
                        </p>
                        <b>{money(d.priceMinor)}</b>
                      </div>
                      <div className="publicDishAction">
                        {cart[d.id] ? (
                          <div className="publicQuantity">
                            <button
                              aria-label={`Remove one ${d.name}`}
                              onClick={() =>
                                setCart((x) => ({
                                  ...x,
                                  [d.id]: Math.max(0, (x[d.id] || 0) - 1),
                                }))
                              }
                            >
                              <Minus size={15} />
                            </button>
                            <span>{cart[d.id]}</span>
                            <button
                              aria-label={`Add one ${d.name}`}
                              onClick={() =>
                                setCart((x) => ({
                                  ...x,
                                  [d.id]: (x[d.id] || 0) + 1,
                                }))
                              }
                            >
                              <Plus size={15} />
                            </button>
                          </div>
                        ) : (
                          <button
                            className="round"
                            aria-label={`Add ${d.name}`}
                            onClick={() =>
                              setCart((x) => ({ ...x, [d.id]: 1 }))
                            }
                          >
                            <Plus size={18} />
                          </button>
                        )}
                      </div>
                    </article>
                  ))
                ) : (
                  <div className="publicNoDishes">
                    <ShoppingBag size={22} />
                    <p>No dishes are available just yet.</p>
                  </div>
                )}
              </section>
              <aside className="publicCart">
                <div className="publicCartHead">
                  <span className="publicCartIcon">
                    <ShoppingBag size={17} />
                  </span>
                  <div>
                    <h2>Your order</h2>
                    <small>
                      {picked.reduce((n, d) => n + cart[d.id], 0)} items
                    </small>
                  </div>
                </div>
                {picked.length ? (
                  <div className="publicCartLines">
                    {picked.map((d) => (
                      <div className="publicCartLine" key={d.id}>
                        <span>
                          {cart[d.id]} × {d.name}
                        </span>
                        <b>{money(d.priceMinor * cart[d.id])}</b>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="publicCartEmpty">
                    Your order will show up here as you add dishes.
                  </div>
                )}
                <div className="totalLine">
                  <span>Total</span>
                  <b>{money(total)}</b>
                </div>
                <button
                  className="primary full publicCheckoutButton"
                  disabled={!picked.length}
                  onClick={() => go("checkout")}
                >
                  Continue to checkout <ArrowRight size={16} />
                </button>
                <p className="publicCartNote">
                  You’ll add your delivery details next.
                </p>
              </aside>
            </div>
            <button
              className="publicMobileCart"
              disabled={!picked.length}
              onClick={() => go("checkout")}
            >
              <span>
                <ShoppingBag size={17} />{" "}
                {picked.reduce((n, d) => n + cart[d.id], 0)} items
              </span>
              <b>{money(total)}</b>
              <strong>
                Checkout <ArrowRight size={15} />
              </strong>
            </button>
          </>
        ) : (
          <div className="centerState">{notice || "Loading menu…"}</div>
        )}
      </main>
    );
  if (page === "checkout" && slug) {
    return (
      <main className="public publicCheckout">
        <header className="publicHead">
          <button className="textButton" onClick={() => go("online")}>
            <ArrowDownLeft size={17} /> Back to menu
          </button>
          <span>
            {publicMenu?.name || "Your order"} <i>/</i> Checkout
          </span>
        </header>
        <form className="checkoutCard" onSubmit={submitOrder}>
          <p className="publicKicker">Almost there</p>
          <h1>Where should we bring it?</h1>
          <section className="checkoutSummary">
            <div className="checkoutSummaryHead">
              <b>Your order</b>
              <button
                type="button"
                className="textButton"
                onClick={() => go("online")}
              >
                Edit order
              </button>
            </div>
            {picked.map((d) => (
              <div className="checkoutSummaryLine" key={d.id}>
                <span>
                  {cart[d.id]} × {d.name}
                </span>
                <b>{money(d.priceMinor * cart[d.id])}</b>
              </div>
            ))}
            <div className="totalLine">
              <span>Total</span>
              <b>{money(total)}</b>
            </div>
          </section>
          <label>
            Full name
            <input
              autoComplete="name"
              required
              value={form.customerName || ""}
              onChange={(e) => setField("customerName", e.target.value)}
            />
          </label>
          <label>
            Phone number
            <input
              autoComplete="tel"
              required
              type="tel"
              value={form.phone || ""}
              onChange={(e) => setField("phone", e.target.value)}
            />
          </label>
          <label>
            Delivery address
            <input
              autoComplete="street-address"
              required
              value={form.address || ""}
              onChange={(e) => setField("address", e.target.value)}
            />
          </label>
          <label>
            Email (optional)
            <input
              autoComplete="email"
              type="email"
              value={form.customerEmail || ""}
              onChange={(e) => setField("customerEmail", e.target.value)}
            />
          </label>
          <div className="consentOptions">
            <label className="consent">
              <input
                type="checkbox"
                checked={!!form.emailConsent}
                onChange={(e) => setField("emailConsent", e.target.checked)}
              />{" "}
              Email me restaurant offers
            </label>
            <label className="consent">
              <input
                type="checkbox"
                checked={!!form.smsConsent}
                onChange={(e) => setField("smsConsent", e.target.checked)}
              />{" "}
              Text me restaurant offers
            </label>
          </div>
          <fieldset className="paymentMethods">
            <legend>How would you like to pay?</legend>
            <div className="paymentMethodGrid onlineMethods">
              {(["COD", "CARD", "QR"] as const).map((method) => (
                <button
                  type="button"
                  key={method}
                  className={
                    "paymentMethod " +
                    (onlinePaymentMethod === method ? "selected" : "")
                  }
                  onClick={() => setOnlinePaymentMethod(method)}
                  aria-pressed={onlinePaymentMethod === method}
                >
                  <span>
                    {method === "COD"
                      ? "Cash on delivery"
                      : method === "CARD"
                        ? "Card"
                        : "QR"}
                  </span>
                  <small>
                    {method === "COD"
                      ? "Pay when your order arrives"
                      : "Online payment"}
                  </small>
                </button>
              ))}
            </div>
          </fieldset>
          <p className="paymentNote" role="status">
            {onlinePaymentMethod === "COD"
              ? "Pay cash when the restaurant delivers your order."
              : `${onlinePaymentMethod === "CARD" ? "Card" : "QR"} payment needs a connected payment provider.`}
          </p>
          {notice && <p className="error">{notice}</p>}
          <button
            className="primary full"
            disabled={
              !picked.length || loading || onlinePaymentMethod !== "COD"
            }
          >
            {loading
              ? "Submitting…"
              : onlinePaymentMethod === "COD"
                ? "Place COD order"
                : `${onlinePaymentMethod} payment unavailable`}{" "}
            <ArrowRight size={16} />
          </button>
          <p className="hint">
            Cash on delivery orders stay unpaid until the restaurant confirms
            the cash was received. Card and QR checkout are not connected yet.
          </p>
        </form>
      </main>
    );
  }
  if (page === "success")
    return (
      <main className={slug ? "public publicSuccess" : "centerState"}>
        <section className="centerState">
          <div className="successIcon">
            <Check />
          </div>
          <h1>Order received</h1>
          <p>
            {success?.paymentMethod === "COD"
              ? `Order ${success?.id?.slice(0, 8)} received. Pay cash when it arrives.`
              : success?.status === "PAID"
                ? `Order ${success?.id?.slice(0, 8)} paid with ${success?.paymentMethod === "QR" ? "QR" : "cash"}.`
                : `Order ${success?.id?.slice(0, 8)} is awaiting payment confirmation.`}
          </p>
          <button
            className="primary"
            onClick={() => (slug ? go("online") : go("pos"))}
          >
            {slug ? "Back to menu" : "New sale"}
          </button>
        </section>
      </main>
    );
  return null;
}
