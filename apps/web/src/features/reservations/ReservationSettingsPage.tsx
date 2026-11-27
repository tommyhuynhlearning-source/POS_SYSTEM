import { api } from "../../shared/api";

type ReservationSettingsPageProps = {
  page: string;
  restaurant: any;
  togglePublish: () => void;
  form: Record<string, any>;
  setField: (key: string, value: any) => void;
  setRestaurant: (value: any) => void;
  setNotice: (notice: string) => void;
};

export function ReservationSettingsPage({
  page,
  restaurant,
  togglePublish,
  form,
  setField,
  setRestaurant,
  setNotice,
}: ReservationSettingsPageProps) {
  return page === "settings" ? (
          <div className="contentPage">
            <div className="pageHeading">
              <div>
                <p className="eyebrow">TABLE RESERVATIONS</p>
                <h1>Reservation settings</h1>
                <p className="muted">
                  Set table capacity and the hours available for online
                  bookings.
                </p>
              </div>
            </div>
            <div className="panel settingsPanel">
              <h2>{restaurant?.name}</h2>
              <div className="settingRow">
                <span>Accept online reservations</span>
                <button
                  className={`statusToggle ${restaurant?.published ? "isAvailable" : ""}`}
                  onClick={togglePublish}
                >
                  {restaurant?.published ? "Enabled" : "Disabled"}
                </button>
              </div>
              {restaurant?.slug && (
                <div className="settingRow">
                  <span>Public reservation link</span>
                  <a
                    href={`/reserve/${restaurant.slug}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {location.origin}/reserve/{restaurant.slug}
                  </a>
                </div>
              )}
              <p className="hint">
                When enabled, guests can book one table per one-hour time slot.
              </p>
            </div>
            <form
              className="panel reservationSettingsForm"
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  const updated = await api(
                    `/api/catalog/restaurants/${restaurant.id}/settings`,
                    {
                      method: "PATCH",
                      body: JSON.stringify({
                        tableCount: Number(
                          form.tableCount ?? restaurant.tableCount,
                        ),
                        openingTime: form.openingTime || restaurant.openingTime,
                        closingTime: form.closingTime || restaurant.closingTime,
                      }),
                    },
                  );
                  setRestaurant({ ...restaurant, ...updated });
                  setField("tableCount", String(updated.tableCount));
                  setField("openingTime", updated.openingTime);
                  setField("closingTime", updated.closingTime);
                  setNotice("Reservation settings saved");
                } catch (e: any) {
                  setNotice(e.message);
                }
              }}
            >
              <div>
                <h2>Tables and opening hours</h2>
                <p>Online bookings use one-hour slots during these hours.</p>
              </div>
              <div className="reservationSettingsFields">
                <label>
                  Total tables
                  <input
                    type="number"
                    min="1"
                    max="200"
                    required
                    value={form.tableCount ?? restaurant?.tableCount ?? 10}
                    onChange={(e) => setField("tableCount", e.target.value)}
                  />
                </label>
                <label>
                  Opens
                  <select
                    value={
                      form.openingTime ?? restaurant?.openingTime ?? "11:00"
                    }
                    onChange={(e) => setField("openingTime", e.target.value)}
                  >
                    {Array.from(
                      { length: 24 },
                      (_, i) => `${String(i).padStart(2, "0")}:00`,
                    ).map((time) => (
                      <option key={time}>{time}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Closes
                  <select
                    value={
                      form.closingTime ?? restaurant?.closingTime ?? "22:00"
                    }
                    onChange={(e) => setField("closingTime", e.target.value)}
                  >
                    {Array.from(
                      { length: 24 },
                      (_, i) => `${String(i).padStart(2, "0")}:00`,
                    ).map((time) => (
                      <option key={time}>{time}</option>
                    ))}
                  </select>
                </label>
              </div>
              <button className="primary">Save reservation settings</button>
            </form>
          </div>
  ) : null;
}
