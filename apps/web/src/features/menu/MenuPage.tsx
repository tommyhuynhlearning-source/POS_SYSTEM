import type { FormEventHandler } from "react";
import { Plus, Utensils } from "lucide-react";
import { api } from "../../shared/api";
import type { Dish } from "../../shared/types";

type MenuPageProps = {
  page: string;
  restaurant: any;
  togglePublish: () => void;
  form: Record<string, any>;
  setField: (key: string, value: any) => void;
  addDish: FormEventHandler<HTMLFormElement>;
  dishes: Dish[];
  money: (amountMinor: number) => string;
  load: () => void;
  setNotice: (notice: string) => void;
};

export function MenuPage({
  page,
  restaurant,
  togglePublish,
  form,
  setField,
  addDish,
  dishes,
  money,
  load,
  setNotice,
}: MenuPageProps) {
  return page === "menu" || page === "inventory" ? (
          <div className="contentPage">
            <div className="pageHeading">
              <div>
                <p className="eyebrow">CATALOG</p>
                <h1>{page === "menu" ? "Menu" : "Availability & stock"}</h1>
                <p className="muted">
                  Manage the dishes customers and staff can order.
                </p>
              </div>
              {restaurant?.slug && (
                <button className="subtleButton" onClick={togglePublish}>
                  {restaurant.published
                    ? "Pause online reservations"
                    : "Enable online reservations"}
                </button>
              )}
            </div>
            <div className="panel addPanel">
              <div>
                <h2>Add a dish</h2>
                <p>
                  Prices use the selected currency’s standard fraction digits.
                </p>
              </div>
              <form className="addForm" onSubmit={addDish}>
                <input
                  required
                  placeholder="Dish name"
                  value={form.dishName || ""}
                  onChange={(e) => setField("dishName", e.target.value)}
                />
                <input
                  placeholder="Short description"
                  value={form.description || ""}
                  onChange={(e) => setField("description", e.target.value)}
                />
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Price"
                  value={form.price || ""}
                  onChange={(e) => setField("price", e.target.value)}
                />
                <button className="primary">
                  <Plus size={16} /> Add dish
                </button>
              </form>
            </div>
            <div className="panel">
              <div className="panelHeading">
                <div>
                  <h2>Current menu</h2>
                  <p>{dishes.length} items</p>
                </div>
              </div>
              {dishes.length ? (
                <div className="tableScroll">
                  <table className="menuTable">
                    <thead>
                      <tr>
                        <th>Dish</th>
                        <th>Description</th>
                        <th>Price</th>
                        <th>Availability</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dishes.map((d) => (
                        <tr key={d.id}>
                          <td>
                            <b>{d.name}</b>
                          </td>
                          <td>{d.description || "—"}</td>
                          <td>{money(d.priceMinor)}</td>
                          <td>
                            <button
                              className={`statusToggle ${d.available ? "isAvailable" : ""}`}
                              onClick={async () => {
                                try {
                                  await api(
                                    `/api/catalog/restaurants/${restaurant.id}/dishes/${d.id}`,
                                    {
                                      method: "PATCH",
                                      body: JSON.stringify({
                                        available: !d.available,
                                      }),
                                    },
                                  );
                                  load();
                                } catch (e: any) {
                                  setNotice(e.message);
                                }
                              }}
                            >
                              {d.available ? "Available" : "Unavailable"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="empty compact">
                  <Utensils />
                  <p>Nothing here yet. Add your first dish above.</p>
                </div>
              )}
            </div>
          </div>
  ) : null;
}
