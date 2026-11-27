import { Receipt } from "lucide-react";
import { api } from "../../shared/api";

type PromotionsPageProps = {
  page: string;
  restaurant: any;
  campaigns: any[];
  setCampaigns: (campaigns: any[]) => void;
  form: Record<string, any>;
  setField: (key: string, value: any) => void;
  setNotice: (notice: string) => void;
};

export function PromotionsPage({
  page,
  restaurant,
  campaigns,
  setCampaigns,
  form,
  setField,
  setNotice,
}: PromotionsPageProps) {
  return page === "promotions" ? (
          <div className="contentPage">
            <div className="pageHeading">
              <div>
                <p className="eyebrow">CUSTOMER MESSAGES</p>
                <h1>Promotions</h1>
                <p className="muted">
                  Send offers by email or SMS to customers who opted in at
                  checkout.
                </p>
              </div>
            </div>
            <section className="panel addPanel">
              <div>
                <h2>New promotion</h2>
                <p>
                  Provider credentials are configured by the system operator.
                </p>
              </div>
              <form
                className="campaignForm"
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    await api(`/api/orders/${restaurant.id}/promotions`, {
                      method: "POST",
                      body: JSON.stringify({
                        channel: form.channel || "EMAIL",
                        title: form.promoTitle,
                        message: form.promoMessage,
                      }),
                    });
                    setField("promoTitle", "");
                    setField("promoMessage", "");
                    setCampaigns(
                      await api(`/api/orders/${restaurant.id}/promotions`),
                    );
                    setNotice("Promotion submitted to opted-in customers");
                  } catch (x: any) {
                    setNotice(x.message);
                  }
                }}
              >
                <select
                  value={form.channel || "EMAIL"}
                  onChange={(e) => setField("channel", e.target.value)}
                >
                  <option value="EMAIL">Email</option>
                  <option value="SMS">SMS</option>
                </select>
                <input
                  required
                  placeholder="Promotion title"
                  value={form.promoTitle || ""}
                  onChange={(e) => setField("promoTitle", e.target.value)}
                />
                <textarea
                  required
                  maxLength={1000}
                  placeholder="Write your offer"
                  value={form.promoMessage || ""}
                  onChange={(e) => setField("promoMessage", e.target.value)}
                />
                <button className="primary">Send promotion</button>
              </form>
            </section>
            <section className="panel">
              <div className="panelHeading">
                <div>
                  <h2>Campaign history</h2>
                  <p>
                    Delivery counts are reported by the configured provider
                    response.
                  </p>
                </div>
              </div>
              {campaigns.length ? (
                campaigns.map((c) => (
                  <div className="tableRow" key={c.id}>
                    <span>
                      <b>{c.title}</b>
                      <small>
                        {c.channel} · {new Date(c.createdAt).toLocaleString()}
                      </small>
                    </span>
                    <span
                      className={`status ${c.status === "SENT" ? "paid" : "pending"}`}
                    >
                      {c.status}
                    </span>
                    <span>
                      {c.recipientCount} delivered · {c.failedCount} failed
                    </span>
                  </div>
                ))
              ) : (
                <div className="empty compact">
                  <Receipt />
                  <p>No promotions sent yet.</p>
                </div>
              )}
            </section>
          </div>
  ) : null;
}
