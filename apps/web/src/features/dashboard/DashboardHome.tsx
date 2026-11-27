import type { FormEventHandler } from "react";
import {
  ArrowRight,
  CalendarDays,
  Receipt,
  ShoppingBag,
  Utensils,
  Users,
} from "lucide-react";
import type { Dish } from "../../shared/types";

type DashboardHomeProps = {
  restaurant: any;
  tables: any;
  reservations: any[];
  revenue: any;
  orders: any[];
  dishes: Dish[];
  dataState: "loading" | "ready" | "error";
  form: Record<string, any>;
  setField: (key: string, value: any) => void;
  onRefresh: () => void;
  onGo: (page: string) => void;
  onSubmitSale: FormEventHandler<HTMLFormElement>;
  money: (amountMinor: number) => string;
  timezone: string;
};

export function DashboardHome({
  restaurant,
  tables,
  reservations,
  revenue,
  orders,
  dishes,
  dataState,
  form,
  setField,
  onRefresh,
  onGo,
  onSubmitSale,
  money,
  timezone,
}: DashboardHomeProps) {
  const tableCount = Number(restaurant?.tableCount || 0);
  const occupiedTables = new Set(
    (tables.occupied || []).map((table: any) => Number(table.tableNumber)),
  );
  const reservedTables = new Set(
    (tables.reserved || []).map((table: any) => Number(table.tableNumber)),
  );
  const usedTables = new Set([...occupiedTables, ...reservedTables]);
  const availableTables = Math.max(0, tableCount - usedTables.size);
  const upcomingReservations = reservations.filter(
    (booking) => new Date(booking.startAt).getTime() > Date.now(),
  ).length;
  const dayMinor = Number(revenue?.dayMinor || 0);
  const dayOrders = Number(revenue?.dayOrders || 0);
  const averageOrder = dayOrders > 0 ? Math.round(dayMinor / dayOrders) : null;
  const recentOrders = orders.slice(0, 100);
  const orderSources = recentOrders.reduce(
    (counts: { inStore: number; online: number }, order: any) => {
      counts[order.channel === "ONLINE" ? "online" : "inStore"] += 1;
      return counts;
    },
    { inStore: 0, online: 0 },
  );
  const orderTotal = orderSources.inStore + orderSources.online;
  const ringLength = 2 * Math.PI * 44;
  const inStoreArc = orderTotal
    ? (orderSources.inStore / orderTotal) * ringLength
    : 0;
  const onlineArc = orderTotal
    ? (orderSources.online / orderTotal) * ringLength
    : 0;
  const popularDishes = recentOrders
    .filter((order: any) => order.status === "PAID")
    .reduce<Record<string, number>>((counts, order: any) => {
      for (const item of order.items || []) {
        counts[item.name] = (counts[item.name] || 0) + Number(item.quantity);
      }
      return counts;
    }, {});
  const topDishes = Object.entries(popularDishes)
    .map(([name, quantity]) => ({ name, quantity }))
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);
  const topDishQuantity = Math.max(1, ...topDishes.map((dish) => dish.quantity));

  return (
    <div className="contentPage dashboardHome" data-ui="dashboard">
      <section className="dashboardMetrics" aria-label="Today's performance">
        <article className="dashboardKpi">
          <div className="dashboardKpiLabel">
            <span>Paid sales today</span>
            <span className="dashboardKpiIcon sales">
              <Receipt size={18} />
            </span>
          </div>
          <strong>{revenue ? money(dayMinor) : "—"}</strong>
          <small>
            {revenue
              ? `${dayOrders} paid ${dayOrders === 1 ? "order" : "orders"}`
              : dataState === "error"
                ? "Sales unavailable"
                : "Loading sales"}
          </small>
        </article>
        <article className="dashboardKpi">
          <div className="dashboardKpiLabel">
            <span>Paid orders today</span>
            <span className="dashboardKpiIcon orders">
              <ShoppingBag size={18} />
            </span>
          </div>
          <strong>{revenue ? dayOrders : "—"}</strong>
          <small>
            {dataState === "error" && !revenue
              ? "Sales unavailable"
              : "Cash sales confirmed by staff"}
          </small>
        </article>
        <article className="dashboardKpi">
          <div className="dashboardKpiLabel">
            <span>Average paid sale</span>
            <span className="dashboardKpiIcon average">
              <Receipt size={18} />
            </span>
          </div>
          <strong>
            {averageOrder === null ? "—" : money(averageOrder)}
          </strong>
          <small>Today's paid sales divided by orders</small>
        </article>
        <article className="dashboardKpi">
          <div className="dashboardKpiLabel">
            <span>Tables occupied</span>
            <span className="dashboardKpiIcon tables">
              <CalendarDays size={18} />
            </span>
          </div>
          <strong>{restaurant ? occupiedTables.size : "—"}</strong>
          <small>
            {restaurant
              ? `of ${tableCount} configured tables`
              : dataState === "error"
                ? "Table status unavailable"
                : "Loading table status"}
          </small>
        </article>
      </section>

      <div className="dashboardMainGrid">
        <section className="dashboardPanel recentOrdersPanel">
          <header className="dashboardPanelHeader">
            <div>
              <h2>Recent orders</h2>
              <p>
                {recentOrders.length
                  ? `Latest ${recentOrders.length} ${recentOrders.length === 1 ? "order" : "orders"}`
                  : "Orders recorded for this restaurant"}
              </p>
            </div>
          </header>
          {orders.length ? (
            <div className="dashboardOrders">
              <div className="dashboardOrderHead">
                <span>Order</span>
                <span>Customer</span>
                <span>Channel</span>
                <span>Status</span>
                <span>Total</span>
              </div>
              {recentOrders.slice(0, 6).map((order: any) => (
                <div className="dashboardOrderRow" key={order.id}>
                  <span className="orderIdentity">
                    <b>#{String(order.id).slice(0, 8).toUpperCase()}</b>
                    <small>
                      {new Date(order.createdAt).toLocaleTimeString(undefined, {
                        hour: "2-digit",
                        minute: "2-digit",
                        timeZone: timezone,
                      })}
                    </small>
                  </span>
                  <span className="orderCustomer">
                    {order.customerName || "In-store sale"}
                  </span>
                  <span className="orderChannel">
                    {order.channel === "ONLINE" ? "Online" : "In-store"}
                  </span>
                  <span
                    className={`orderStatus ${order.status === "PAID" ? "paid" : "pending"}`}
                  >
                    {order.status === "PAID" ? "Paid" : "Awaiting payment"}
                  </span>
                  <b className="orderAmount">{money(order.totalMinor)}</b>
                </div>
              ))}
            </div>
          ) : (
            <div className="dashboardEmpty">
              <Receipt size={21} />
              <p>
                {dataState === "error"
                  ? "Could not load orders."
                  : dataState === "loading"
                    ? "Loading recent orders."
                    : "No orders recorded yet."}
              </p>
              {dataState === "error" && (
                <button className="dashboardTextAction" onClick={onRefresh}>
                  Retry <ArrowRight size={15} />
                </button>
              )}
            </div>
          )}
        </section>

        <section className="dashboardPanel servicePanel">
          <header className="dashboardPanelHeader">
            <div>
              <h2>Live service</h2>
              <p>Tables and reservations</p>
            </div>
          </header>
          <div className="serviceRows">
            <div className="serviceRow">
              <span>
                <i className="serviceDot available" /> Available tables
              </span>
              <b>{restaurant ? availableTables : "—"}</b>
            </div>
            <div className="serviceRow">
              <span>
                <i className="serviceDot occupied" /> Occupied tables
              </span>
              <b>{restaurant ? occupiedTables.size : "—"}</b>
            </div>
            <div className="serviceRow">
              <span>
                <i className="serviceDot reserved" /> Upcoming reservations
              </span>
              <b>{restaurant ? upcomingReservations : "—"}</b>
            </div>
            <div className="serviceRow">
              <span>
                <i className="serviceDot dishes" /> Dishes available
              </span>
              <b>
                {restaurant
                  ? dishes.filter((dish) => dish.available).length
                  : "—"}
              </b>
            </div>
          </div>
        </section>
      </div>

      <div className="dashboardLowerGrid">
        <section className="dashboardPanel popularPanel">
          <header className="dashboardPanelHeader">
            <div>
              <h2>Most ordered dishes</h2>
              <p>
                {recentOrders.length
                  ? `Paid line items in the latest ${recentOrders.length} ${recentOrders.length === 1 ? "order" : "orders"}`
                  : "Paid line items in recent orders"}
              </p>
            </div>
            <button
              className="dashboardTextAction"
              onClick={() => onGo("menu")}
            >
              Menu <ArrowRight size={15} />
            </button>
          </header>
          {topDishes.length ? (
            <div className="popularDishList">
              {topDishes.map((dish) => (
                <div className="popularDish" key={dish.name}>
                  <div className="popularDishLine">
                    <b>{dish.name}</b>
                    <span>{dish.quantity} sold</span>
                  </div>
                  <div className="popularDishTrack">
                    <span
                      style={{
                        width: `${(dish.quantity / topDishQuantity) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="dashboardEmpty compact">
              <Utensils size={20} />
              <p>
                {dataState === "error" && !recentOrders.length
                  ? "Could not load dish orders."
                  : dataState === "loading" && !recentOrders.length
                    ? "Loading dish orders."
                    : "Paid dish orders will appear here."}
              </p>
              {dataState === "error" && !recentOrders.length && (
                <button className="dashboardTextAction" onClick={onRefresh}>
                  Retry <ArrowRight size={15} />
                </button>
              )}
            </div>
          )}
        </section>

        <section className="dashboardPanel orderSourcePanel">
          <header className="dashboardPanelHeader">
            <div>
              <h2>Order source</h2>
              <p>
                {dataState === "error" && !orders.length
                  ? "Order data unavailable"
                  : orders.length >= 100
                    ? "Latest 100 orders"
                    : `${orders.length} recent ${orders.length === 1 ? "order" : "orders"}`}
              </p>
            </div>
          </header>
          <div className="orderSourceContent">
            <div className="orderSourceRing">
              <svg viewBox="0 0 120 120" aria-hidden="true">
                <circle
                  className="ringTrack"
                  cx="60"
                  cy="60"
                  r="44"
                  fill="none"
                  strokeWidth="10"
                />
                <circle
                  className="ringInStore"
                  cx="60"
                  cy="60"
                  r="44"
                  fill="none"
                  strokeWidth="10"
                  strokeDasharray={`${inStoreArc} ${ringLength - inStoreArc}`}
                  transform="rotate(-90 60 60)"
                />
                <circle
                  className="ringOnline"
                  cx="60"
                  cy="60"
                  r="44"
                  fill="none"
                  strokeWidth="10"
                  strokeDasharray={`${onlineArc} ${ringLength - onlineArc}`}
                  strokeDashoffset={-inStoreArc}
                  transform="rotate(-90 60 60)"
                />
              </svg>
              <strong>{orderTotal}</strong>
            </div>
            <div className="orderSourceLegend">
              <div>
                <span>
                  <i className="sourceDot inStore" /> In-store
                </span>
                <b>{orderSources.inStore}</b>
              </div>
              <div>
                <span>
                  <i className="sourceDot online" /> Online
                </span>
                <b>{orderSources.online}</b>
              </div>
            </div>
          </div>
        </section>

        <section className="dashboardPanel cashSalePanel">
          <header className="dashboardPanelHeader">
            <div>
              <h2>Record a cash sale</h2>
              <p>For a sale taken outside the POS</p>
            </div>
          </header>
          <form
            className="dashboardCashForm"
            onSubmit={onSubmitSale}
          >
            <label>
              Sale amount
              <input
                required
                type="number"
                min="0.01"
                step="0.01"
                value={form.saleAmount || ""}
                onChange={(e) => setField("saleAmount", e.target.value)}
              />
            </label>
            <label>
              Note
              <input
                value={form.saleNote || ""}
                onChange={(e) => setField("saleNote", e.target.value)}
              />
            </label>
            <button className="primary" disabled={!restaurant}>
              Record sale
            </button>
          </form>
        </section>
      </div>

      <nav className="dashboardQuickActions" aria-label="Quick actions">
        <button onClick={() => onGo("settings")}>
          <Users size={17} /> Reservations
        </button>
        <button onClick={() => onGo("menu")}>
          <Utensils size={17} /> Menu
        </button>
      </nav>
    </div>
  );
}
