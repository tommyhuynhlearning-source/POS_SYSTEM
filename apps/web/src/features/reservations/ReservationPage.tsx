import type { FormEventHandler, SetStateAction } from "react";
import { ArrowRight, Check, Utensils } from "lucide-react";
import { localDate, restaurantDateTime } from "../../shared/format";

type ReservationConfirmation = {
  id: string;
  restaurantName: string;
  tableNumber: number;
  startAt: string;
};

type ReservationPageProps = {
  page: "reservation" | "reservationSuccess";
  publicMenu: any;
  notice: string;
  reservationResult: ReservationConfirmation | null;
  setReservationResult: (value: SetStateAction<ReservationConfirmation | null>) => void;
  slug: string;
  setPage: (value: SetStateAction<string>) => void;
  bookingDate: string;
  setBookingDate: (value: string) => void;
  availability: { time: string; availableCount: number }[];
  selectedTime: string;
  setSelectedTime: (value: string) => void;
  timezone: string;
  form: Record<string, any>;
  setField: (key: string, value: any) => void;
  loading: boolean;
  submitReservation: FormEventHandler<HTMLFormElement>;
};

export function ReservationPage({
  page,
  publicMenu,
  notice,
  reservationResult,
  setReservationResult,
  slug,
  setPage,
  bookingDate,
  setBookingDate,
  availability,
  selectedTime,
  setSelectedTime,
  timezone,
  form,
  setField,
  loading,
  submitReservation,
}: ReservationPageProps) {
  return (
    <main className="reservationPage">
      <header className="reservationHeader">
        <a className="brand" href="/">
          <span className="brandIcon">
            <Utensils size={18} />
          </span>
          {publicMenu?.name || "Restaurant"}
        </a>
        <span>TABLE RESERVATIONS</span>
      </header>
      {notice && <div className="notice">{notice}</div>}
      {page === "reservationSuccess" ? (
        <section className="reservationSuccess">
          <div className="successIcon">
            <Check />
          </div>
          <p className="eyebrow">TABLE CONFIRMED</p>
          <h1>Your table is reserved.</h1>
          <p>
            {reservationResult
              ? `${reservationResult.restaurantName} · Table ${reservationResult.tableNumber} · ${restaurantDateTime(reservationResult.startAt)}`
              : "Your reservation was confirmed. Contact the restaurant if you need to make a change."}
          </p>
          {reservationResult && (
            <small>
              Confirmation {reservationResult.id.slice(0, 8).toUpperCase()}
            </small>
          )}
          <div>
            <button
              className="textButton"
              onClick={() => {
                setReservationResult(null);
                history.pushState({}, "", `/reserve/${slug}`);
                setPage("reservation");
              }}
            >
              Make another reservation
            </button>
          </div>
        </section>
      ) : (
        <div className="reservationLayout">
          <section className="reservationIntro">
            <p className="eyebrow">A PLACE AT THE TABLE</p>
            <h1>
              Save your
              <br />
              seat.
            </h1>
            <p>{publicMenu?.name || "Restaurant"}</p>
            <p>{publicMenu?.address}</p>
          </section>
          <form className="reservationForm" onSubmit={submitReservation}>
            <div>
              <p className="eyebrow">ONLINE RESERVATION</p>
              <h2>Choose a time</h2>
              <p className="muted">
                Available tables update by date and time.
              </p>
            </div>
            <label>
              Date
              <input
                type="date"
                min={localDate(new Date())}
                value={bookingDate}
                onChange={(e) => setBookingDate(e.target.value)}
                required
              />
            </label>
            <div className="reservationSlotsLabel">
              <span>
                Time ·{" "}
                {availability.reduce(
                  (count, slot) => count + (slot.availableCount > 0 ? 1 : 0),
                  0,
                )}{" "}
                slots available · {timezone}
              </span>
              <span>
                {availability.find((slot) => slot.time === selectedTime)
                  ?.availableCount || 0}{" "}
                tables left
              </span>
            </div>
            <div className="reservationSlots">
              {availability.map((slot) => (
                <button
                  key={slot.time}
                  type="button"
                  disabled={slot.availableCount === 0}
                  className={selectedTime === slot.time ? "selected" : ""}
                  onClick={() => setSelectedTime(slot.time)}
                >
                  <b>{slot.time}</b>
                  <small>
                    {slot.availableCount}{" "}
                    {slot.availableCount === 1 ? "table" : "tables"}
                  </small>
                </button>
              ))}
              {!availability.length && (
                <p className="hint">
                  No reservation times are available for this date.
                </p>
              )}
            </div>
            <div className="reservationFields">
              <label>
                Your name
                <input
                  autoComplete="name"
                  required
                  maxLength={120}
                  value={form.reservationName || ""}
                  onChange={(e) =>
                    setField("reservationName", e.target.value)
                  }
                />
              </label>
              <label>
                Phone number
                <input
                  autoComplete="tel"
                  type="tel"
                  required
                  maxLength={40}
                  value={form.reservationPhone || ""}
                  onChange={(e) =>
                    setField("reservationPhone", e.target.value)
                  }
                />
              </label>
              <label>
                Guests
                <select
                  value={form.partySize || "2"}
                  onChange={(e) => setField("partySize", e.target.value)}
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((count) => (
                    <option key={count} value={count}>
                      {count} {count === 1 ? "guest" : "guests"}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <button className="primary full" disabled={!selectedTime || loading}>
              {loading ? "Confirming…" : "Confirm reservation"}
              <ArrowRight size={16} />
            </button>
            <p className="hint">
              Your booking is confirmed immediately when a table is available.
              No payment is needed now.
            </p>
          </form>
        </div>
      )}
    </main>
  );
}
