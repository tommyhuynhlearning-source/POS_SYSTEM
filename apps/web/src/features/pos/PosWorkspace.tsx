import type { Dispatch, SetStateAction } from "react";
import {
  Boxes,
  CalendarDays,
  Clock3,
  ArrowRight,
  Minus,
  Plus,
  Receipt,
  Search,
  Settings,
  ShoppingBag,
  Utensils,
  Users,
} from "lucide-react";
import type { Dish, User } from "../../shared/types";
import { currency, restaurantDateTime } from "../../shared/format";

type PosSection = "tables" | "food" | "reservations" | "settings" | "storage";

type PosWorkspaceProps = {
  page: string;
  posSection: PosSection;
  setPosSection: (section: PosSection) => void;
  reservations: any[];
  restaurant: any;
  selectedTable: number | null;
  tables: any;
  selectTable: (tableNumber: number) => void;
  load: () => void;
  dishes: Dish[];
  search: string;
  setSearch: (value: string) => void;
  category: string;
  setCategory: (value: string) => void;
  filtered: Dish[];
  cart: Record<string, number>;
  setCart: Dispatch<SetStateAction<Record<string, number>>>;
  picked: Dish[];
  total: number;
  money: (amountMinor: number) => string;
  go: (page: string) => void;
  mobileCart: boolean;
  setMobileCart: (value: boolean) => void;
  timezone: string;
};

export function PosWorkspace({
  page,
  posSection,
  setPosSection,
  reservations,
  restaurant,
  selectedTable,
  tables,
  selectTable,
  load,
  dishes,
  search,
  setSearch,
  category,
  setCategory,
  filtered,
  cart,
  setCart,
  picked,
  total,
  money,
  go,
  mobileCart,
  setMobileCart,
  timezone,
}: PosWorkspaceProps) {
  return (
    <>
        {page === "pos" && (
          <div
            className={`posLayout ${posSection === "food" ? "" : "fullWorkspace"}`}
          >
            <nav className="posRail" aria-label="POS sections">
              <button
                className={posSection === "tables" ? "active" : ""}
                onClick={() => setPosSection("tables")}
              >
                <CalendarDays size={20} />
                <span>Tables</span>
              </button>
              <button
                className={posSection === "food" ? "active" : ""}
                disabled={!selectedTable}
                onClick={() => setPosSection("food")}
              >
                <Utensils size={20} />
                <span>Order</span>
              </button>
              <button
                className={posSection === "settings" ? "active" : ""}
                onClick={() => setPosSection("settings")}
              >
                <Settings size={20} />
                <span>Settings</span>
              </button>
              <button
                className={posSection === "reservations" ? "active" : ""}
                onClick={() => setPosSection("reservations")}
              >
                <Users size={20} />
                <span>
                  Reservations
                  {reservations.some(
                    (booking) =>
                      booking.status === "CONFIRMED" &&
                      new Date(booking.startAt).getTime() > Date.now(),
                  ) ? (
                    <small className="navBadge">
                      {
                        reservations.filter(
                          (booking) =>
                            booking.status === "CONFIRMED" &&
                            new Date(booking.startAt).getTime() > Date.now(),
                        ).length
                      }
                    </small>
                  ) : null}
                </span>
              </button>
              <button
                className={posSection === "storage" ? "active" : ""}
                onClick={() => setPosSection("storage")}
              >
                <Boxes size={20} />
                <span>Storage</span>
              </button>
            </nav>
            {posSection === "tables" && (
              <section className="workspace tablesWorkspace">
                <div className="pageHeading">
                  <div>
                    <p className="eyebrow">FLOOR PLAN</p>
                    <h1>Tables</h1>
                    <p className="muted">
                      {restaurant?.tableCount || 0} tables · select a table to
                      start service.
                    </p>
                  </div>
                  <button className="subtleButton" onClick={() => load()}>
                    Refresh
                  </button>
                </div>
                <div className="tableLegend">
                  <span>
                    <i className="tableDot available" /> Available
                  </span>
                  <span>
                    <i className="tableDot occupied" /> Occupied
                  </span>
                  <span>
                    <i className="tableDot reserved" /> Reserved now
                  </span>
                </div>
                <div className="floorPlan">
                  {Array.from(
                    { length: Number(restaurant?.tableCount || 0) },
                    (_, i) => i + 1,
                  ).map((number) => {
                    const occupied = tables.occupied.find(
                      (table: any) => table.tableNumber === number,
                    );
                    const reserved = tables.reserved.find(
                      (table: any) => table.tableNumber === number,
                    );
                    const status = occupied
                      ? "occupied"
                      : reserved
                        ? "reserved"
                        : "available";
                    const reservedForLater =
                      reserved &&
                      new Date(reserved.startAt).getTime() > Date.now();
                    return (
                      <button
                        key={number}
                        className={`floorTable ${status}`}
                        disabled={!!reservedForLater}
                        onClick={() => selectTable(number)}
                      >
                        <span className="floorTableNumber">
                          {String(number).padStart(2, "0")}
                        </span>
                        <span className="floorTableStatus">
                          {occupied
                            ? "Occupied"
                            : reserved
                              ? reserved.customerName
                              : "Available"}
                        </span>
                        {occupied && (
                          <small>
                            Opened{" "}
                            {new Date(occupied.openedAt).toLocaleTimeString(
                              [],
                              { hour: "2-digit", minute: "2-digit" },
                            )}
                          </small>
                        )}
                        {reserved && <small>{reserved.partySize} guests</small>}
                      </button>
                    );
                  })}
                </div>
              </section>
            )}
            {posSection === "food" && (
              <section className="workspace">
                <div className="pageHeading">
                  <div>
                    <p className="eyebrow">
                      {restaurant?.name || "RESTAURANT"}
                    </p>
                    <h1>
                      {selectedTable
                        ? `Table ${String(selectedTable).padStart(2, "0")}`
                        : "Order"}
                    </h1>
                    <p className="muted">
                      {selectedTable
                        ? "Choose dishes for this table."
                        : "Choose dishes to add them to this order."}
                    </p>
                  </div>
                  <span className="datePill">
                    <Clock3 size={15} /> Today
                  </span>
                </div>
                <div className="filterRow">
                  <div className="searchBox">
                    <Search size={17} />
                    <input
                      aria-label="Search dishes"
                      placeholder="Find a dish"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>
                  <div className="chips">
                    {["All dishes", "Available"].map((c) => (
                      <button
                        className={category === c ? "selected" : ""}
                        onClick={() => setCategory(c)}
                        key={c}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
                {dishes.length ? (
                  <div className="dishGrid">
                    {filtered
                      .filter((d) => d.available)
                      .map((d, i) => (
                        <button
                          className="dishCard"
                          onClick={() =>
                            setCart((x) => ({
                              ...x,
                              [d.id]: (x[d.id] || 0) + 1,
                            }))
                          }
                          key={d.id}
                          aria-label={`Add ${d.name} to order`}
                        >
                          <span className={`dishGlyph g${i % 4}`}>
                            <Utensils size={18} />
                          </span>
                          <span className="dishName">{d.name}</span>
                          <span className="dishDescription">
                            {d.description || "Available today"}
                          </span>
                          <span className="dishBottom">
                            <b>{money(d.priceMinor)}</b>
                            <span className="addMark">
                              <Plus size={16} />
                            </span>
                          </span>
                        </button>
                      ))}
                  </div>
                ) : (
                  <div className="empty">
                    <span className="emptyIcon">
                      <Utensils />
                    </span>
                    <h3>Your menu is ready for its first dish</h3>
                    <p>
                      No dishes are available for sale. Add dishes to the
                      restaurant menu before taking an order.
                    </p>
                  </div>
                )}
              </section>
            )}
            {posSection === "reservations" && (
              <section className="workspace">
                <div className="pageHeading">
                  <div>
                    <p className="eyebrow">TABLE BOOKINGS</p>
                    <h1>Reservations</h1>
                    <p className="muted">
                      Online bookings are confirmed automatically when a table
                      is available.
                    </p>
                  </div>
                  {restaurant?.published ? (
                    <a
                      className="subtleButton"
                      href={`/reserve/${restaurant.slug}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open booking page
                    </a>
                  ) : (
                    <button
                      className="subtleButton"
                      onClick={() => go("settings")}
                    >
                      Enable online bookings
                    </button>
                  )}
                </div>
                <section className="posInfoPanel">
                  <div className="panelHeading">
                    <div>
                      <h2>Upcoming bookings</h2>
                      <p>{reservations.length} reservations</p>
                    </div>
                    <button className="subtleButton" onClick={() => load()}>
                      Refresh
                    </button>
                  </div>
                  {reservations.length ? (
                    reservations.map((booking) => (
                      <div className="tableRow onlineOrderRow" key={booking.id}>
                        <span>
                          <b>{booking.customerName}</b>
                          <small>
                            {booking.customerPhone} · {booking.partySize} guests
                          </small>
                        </span>
                        <span
                          className={`status ${booking.status === "SEATED" ? "paid" : "pending"}`}
                        >
                          {booking.status === "SEATED" ? "Seated" : "Confirmed"}
                        </span>
                        <b>
                          Table {String(booking.tableNumber).padStart(2, "0")}
                        </b>
                        <time>{restaurantDateTime(booking.startAt)}</time>
                        {booking.status === "CONFIRMED" &&
                          new Date(booking.startAt).getTime() <= Date.now() && (
                            <button
                              className="subtleButton"
                              onClick={() => selectTable(booking.tableNumber)}
                            >
                              Seat guests
                            </button>
                          )}
                      </div>
                    ))
                  ) : (
                    <div className="empty compact">
                      <CalendarDays />
                      <p>No reservations yet.</p>
                    </div>
                  )}
                </section>
              </section>
            )}
            {posSection === "settings" && (
              <section className="workspace">
                <div className="pageHeading">
                  <div>
                    <p className="eyebrow">POINT OF SALE</p>
                    <h1>Settings</h1>
                    <p className="muted">Current settings used by this POS.</p>
                  </div>
                </div>
                <section className="posInfoPanel">
                  <div className="settingRow">
                    <span>Restaurant</span>
                    <b>{restaurant?.name || "—"}</b>
                  </div>
                  <div className="settingRow">
                    <span>Currency</span>
                    <b>{currency}</b>
                  </div>
                  <div className="settingRow">
                    <span>Business timezone</span>
                    <b>{timezone}</b>
                  </div>
                  <div className="settingRow">
                    <span>Payment method</span>
                    <b>Cash · staff confirmed</b>
                  </div>
                  <p className="hint">
                    Cash payments require staff confirmation after receiving the
                    money. No terminal is required.
                  </p>
                </section>
              </section>
            )}
            {posSection === "storage" && (
              <section className="workspace">
                <div className="pageHeading">
                  <div>
                    <p className="eyebrow">STORAGE</p>
                    <h1>Availability</h1>
                    <p className="muted">
                      Dish availability from the restaurant menu.
                    </p>
                  </div>
                </div>
                <section className="posInfoPanel">
                  <div className="panelHeading">
                    <div>
                      <h2>Menu item availability</h2>
                      <p>
                        {dishes.filter((d) => d.available).length} available ·{" "}
                        {dishes.filter((d) => !d.available).length} unavailable
                      </p>
                    </div>
                  </div>
                  {dishes.length ? (
                    dishes.map((d) => (
                      <div className="tableRow" key={d.id}>
                        <span>
                          <b>{d.name}</b>
                          <small>{d.description || "Menu item"}</small>
                        </span>
                        <span
                          className={`status ${d.available ? "paid" : "pending"}`}
                        >
                          {d.available ? "Available" : "Unavailable"}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="empty compact">
                      <Boxes />
                      <p>No dishes in the restaurant menu yet.</p>
                    </div>
                  )}
                  <p className="hint">
                    Ingredient stock counts are not tracked yet; this view
                    reflects menu availability only.
                  </p>
                </section>
              </section>
            )}
            {posSection === "food" && (
              <aside
                className={`orderPanel ${mobileCart ? "mobileOpen" : ""}`}
              >
                <div className="orderHead">
                  <div>
                    <p className="eyebrow">
                      {selectedTable ? "TABLE ORDER" : "ORDER SUMMARY"}
                    </p>
                    <h2>
                      {selectedTable
                        ? `Table ${String(selectedTable).padStart(2, "0")}`
                        : "Order"}
                    </h2>
                  </div>
                  <div className="orderActions">
                    <button
                      className="iconButton"
                      onClick={() => setCart({})}
                      aria-label="Clear order"
                    >
                      <Receipt size={18} />
                    </button>
                    <button
                      className="cartCloseButton"
                      onClick={() => setMobileCart(false)}
                    >
                      Close
                    </button>
                  </div>
                </div>
                {picked.length ? (
                  <div className="orderLines">
                    {picked.map((d) => (
                      <div className="orderLine" key={d.id}>
                        <div className="lineInfo">
                          <b>{d.name}</b>
                          <span>{money(d.priceMinor)} each</span>
                        </div>
                        <div className="quantity">
                          <button
                            aria-label={`Remove one ${d.name}`}
                            onClick={() =>
                              setCart((x) => ({
                                ...x,
                                [d.id]: Math.max(0, x[d.id] - 1),
                              }))
                            }
                          >
                            <Minus size={14} />
                          </button>
                          <span>{cart[d.id]}</span>
                          <button
                            aria-label={`Add one ${d.name}`}
                            onClick={() =>
                              setCart((x) => ({ ...x, [d.id]: x[d.id] + 1 }))
                            }
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                        <b className="lineTotal">
                          {money(d.priceMinor * cart[d.id])}
                        </b>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="cartEmpty">
                    <span className="cartIcon">
                      <ShoppingBag />
                    </span>
                    <b>No items yet</b>
                    <span>Select food from the menu.</span>
                  </div>
                )}
                <div className="orderFoot">
                  <div className="totalLine">
                    <span>Subtotal</span>
                    <span>{money(total)}</span>
                  </div>
                  <div className="totalLine">
                    <span>Tax</span>
                    <span>—</span>
                  </div>
                  <div className="grandTotal">
                    <span>Total</span>
                    <b>{money(total)}</b>
                  </div>
                  <button
                    className="primary full"
                    disabled={!picked.length}
                    onClick={() => go("checkout")}
                  >
                    Payment <ArrowRight size={17} />
                  </button>
                  <p className="hint">Checkout opens as a separate page.</p>
                </div>
              </aside>
            )}
            {posSection === "food" && (
              <button
                className="mobileCartButton"
                onClick={() => setMobileCart(!mobileCart)}
              >
                <ShoppingBag size={17} />
                {mobileCart ? "Hide order" : `Order · ${money(total)}`}
                {picked.length > 0 && (
                  <span>{picked.reduce((n, d) => n + cart[d.id], 0)}</span>
                )}
              </button>
            )}
          </div>
        )}
    </>
  );
}
