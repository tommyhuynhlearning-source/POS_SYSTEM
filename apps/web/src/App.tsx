import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownLeft,
  ArrowRight,
  Boxes,
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  LayoutDashboard,
  LogOut,
  Minus,
  Plus,
  Receipt,
  Search,
  Settings,
  ShoppingBag,
  Utensils,
  Users,
} from "lucide-react";
import { api, storedQrCheckout } from "./shared/api";
import {
  currency,
  locale,
  localDate,
  minorFactor,
  money,
  restaurantDateTime,
  timezone,
} from "./shared/format";
import type { Dish, User } from "./shared/types";
import { ReservationPage } from "./features/reservations/ReservationPage";
import { AuthPage } from "./features/auth/AuthPage";
import { PaymentReturnPage } from "./features/pos/PaymentReturnPage";
import { PosCheckoutPage } from "./features/pos/PosCheckoutPage";
import { DashboardHome } from "./features/dashboard/DashboardHome";
import { PosWorkspace } from "./features/pos/PosWorkspace";
import { PublicOrderPages } from "./features/public-order/PublicOrderPages";
import { MenuPage } from "./features/menu/MenuPage";
import { ReservationSettingsPage } from "./features/reservations/ReservationSettingsPage";
import { PromotionsPage } from "./features/promotions/PromotionsPage";
export default function App() {
  const path = location.pathname;
  const route = path.split("/").filter(Boolean)[0] || "login";
  const savedQrCheckout = path === "/pos" ? storedQrCheckout() : null;
  const [page, setPage] = useState(
    path === "/pos/payment" || savedQrCheckout?.orderId
      ? "payment-return"
      : path.startsWith("/reserve/") || path.startsWith("/order/")
      ? path.endsWith("/confirmed") && history.state?.reservation
        ? "reservationSuccess"
        : "reservation"
      : [
            "dashboard",
            "menu",
            "promotions",
            "settings",
            "register",
            "login",
            "checkout",
            "pos",
          ].includes(route)
        ? route
        : "login",
  );
  const [slug] = useState(
    path.startsWith("/order/") || path.startsWith("/reserve/")
      ? path.split("/")[2] || ""
      : "",
  );
  const [user, setUser] = useState<User | null>(() => {
    try {
      return JSON.parse(localStorage.getItem("pos_user") || "null");
    } catch {
      return null;
    }
  });
  const [restaurant, setRestaurant] = useState<any>(null);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [category, setCategory] = useState("All dishes");
  const [posSection, setPosSection] = useState<
    "tables" | "food" | "reservations" | "settings" | "storage"
  >("tables");
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [mobileCart, setMobileCart] = useState(false);
  const [sepayQrEnabled, setSepayQrEnabled] = useState(false);
  const [paymentReturnOrderId, setPaymentReturnOrderId] = useState(
    () =>
      new URLSearchParams(location.search).get("orderId") ||
      savedQrCheckout?.orderId ||
      "",
  );
  const [paymentReturnResult, setPaymentReturnResult] = useState(
    () => new URLSearchParams(location.search).get("result") || "",
  );
  const [qrPaymentStatus, setQrPaymentStatus] = useState<any>(null);
  const [qrPaymentLoading, setQrPaymentLoading] = useState(false);
  const [qrPaymentRetry, setQrPaymentRetry] = useState(0);
  const [qrCancelLoading, setQrCancelLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<
    "CASH" | "CARD" | "QR" | "GIFT"
  >("CASH");
  const [orders, setOrders] = useState<any[]>([]);
  const [tables, setTables] = useState<any>({ occupied: [], reserved: [] });
  const [reservations, setReservations] = useState<any[]>([]);
  const [selectedTable, setSelectedTable] = useState<number | null>(null);
  const [revenue, setRevenue] = useState<any>(null);
  const [dashboardDataState, setDashboardDataState] = useState<
    "loading" | "ready" | "error"
  >("loading");
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [form, setForm] = useState<any>({});
  const [publicMenu, setPublicMenu] = useState<any>(null);
  const [success, setSuccess] = useState<any>(null);
  const [bookingDate, setBookingDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    return localDate(date);
  });
  const [availability, setAvailability] = useState<any[]>([]);
  const [selectedTime, setSelectedTime] = useState("");
  const [reservationResult, setReservationResult] = useState<any>(
    () => history.state?.reservation || null,
  );
  const [onlinePaymentMethod, setOnlinePaymentMethod] = useState<
    "COD" | "CARD" | "QR"
  >("COD");
  const setField = (k: string, v: any) =>
    setForm((x: any) => ({ ...x, [k]: v }));
  const go = (p: string) => {
    setPage(p);
    const target =
      p === "reservation"
        ? `/reserve/${slug}`
        : p === "reservationSuccess"
          ? `/reserve/${slug}/confirmed`
          : p === "online"
            ? `/order/${slug}`
            : p === "checkout" && slug
              ? `/order/${slug}/checkout`
              : `/${p === "pos" ? "pos" : p}`;
    history.pushState({}, "", target);
    setNotice("");
  };
  useEffect(() => {
    if (location.pathname.startsWith("/order/") && slug)
      history.replaceState({}, "", `/reserve/${slug}`);
    if (
      location.pathname.endsWith("/confirmed") &&
      !history.state?.reservation &&
      slug
    )
      history.replaceState({}, "", `/reserve/${slug}`);
    const f = () => {
      const reservationRoute =
        location.pathname.startsWith("/reserve/") ||
        location.pathname.startsWith("/order/");
      const confirmation = history.state?.reservation || null;
      setReservationResult(confirmation);
      setPage(
        reservationRoute
          ? location.pathname.endsWith("/confirmed") && confirmation
            ? "reservationSuccess"
            : "reservation"
          : location.pathname === "/pos/payment"
            ? "payment-return"
            : location.pathname === "/pos" && storedQrCheckout()?.orderId
              ? "payment-return"
            : location.pathname.slice(1) || "pos",
      );
      setPaymentReturnOrderId(
        new URLSearchParams(location.search).get("orderId") ||
          storedQrCheckout()?.orderId ||
          "",
      );
      setPaymentReturnResult(
        new URLSearchParams(location.search).get("result") || "",
      );
    };
    addEventListener("popstate", f);
    return () => removeEventListener("popstate", f);
  }, []);
  const load = async (u = user) => {
    if (!u) return;
    if (dashboardDataState !== "ready") {
      setDashboardDataState("loading");
      setNotice("");
    }
    try {
      const m = await api("/api/catalog/me");
      setRestaurant(m.restaurant);
      if (m.restaurant?.id) {
        setDishes(
          await api(`/api/catalog/restaurants/${m.restaurant.id}/dishes`),
        );
        const [tableData, reservationData] = await Promise.all([
          api(`/api/orders/${m.restaurant.id}/tables`),
          api(`/api/orders/${m.restaurant.id}/reservations`),
        ]);
        const paymentOptions = await api(
          `/api/orders/${m.restaurant.id}/payment-options`,
        );
        setSepayQrEnabled(paymentOptions.sepayQrEnabled === true);
        setTables(tableData);
        setReservations(reservationData);
        setOrders(await api(`/api/orders/${m.restaurant.id}`));
        setRevenue(await api(`/api/orders/${m.restaurant.id}/revenue`));
        setCampaigns(await api(`/api/orders/${m.restaurant.id}/promotions`));
      }
      setDashboardDataState("ready");
    } catch (e: any) {
      setDashboardDataState("error");
      if (e.message === "Please sign in again") {
        localStorage.clear();
        setUser(null);
        setPage("login");
        history.replaceState({}, "", "/login");
      }
      setNotice(e.message);
    }
  };
  useEffect(() => {
    if (user) load(user);
  }, [user]);
  const returnToCheckout = () => {
    const saved = storedQrCheckout();
    if (saved && typeof saved.cart === "object") setCart(saved.cart);
    if (saved?.tableNumber != null)
      setSelectedTable(Number(saved.tableNumber));
    sessionStorage.removeItem("pos_qr_checkout");
    setPaymentMethod("CASH");
    setNotice("QR payment canceled. Choose cash or start another QR payment.");
    history.replaceState({}, "", "/checkout");
    setPage("checkout");
  };
  useEffect(() => {
    const currentUser = user;
    if (
      page !== "payment-return" ||
      !currentUser?.restaurantId ||
      !paymentReturnOrderId
    )
      return;
    const restaurantId = currentUser.restaurantId;
    let stopped = false;
    let timer = 0;
    let attempts = 0;
    const checkStatus = async () => {
      setQrPaymentLoading(true);
      try {
        const status = await api(
          `/api/orders/${restaurantId}/${paymentReturnOrderId}/sepay-status`,
        );
        if (stopped) return;
        setQrPaymentStatus(status);
        if (status.status === "PAID") {
          sessionStorage.removeItem("pos_qr_checkout");
          setCart({});
          setSelectedTable(null);
          setSuccess({ id: status.id, status: "PAID", paymentMethod: "QR" });
          history.replaceState({}, "", "/pos");
          setPage("success");
          void load(currentUser);
          return;
        }
        if (status.status === "CANCELLED") {
          returnToCheckout();
          return;
        }
        if (attempts < 20) {
          attempts += 1;
          timer = window.setTimeout(checkStatus, 2000);
        } else {
          setQrPaymentLoading(false);
        }
      } catch (error: any) {
        if (!stopped) {
          setNotice(error.message);
          setQrPaymentLoading(false);
        }
      }
    };
    void checkStatus();
    return () => {
      stopped = true;
      window.clearTimeout(timer);
    };
  }, [page, user, paymentReturnOrderId, qrPaymentRetry]);
  useEffect(() => {
    if (page !== "pos" || !restaurant?.id) return;
    const timer = window.setInterval(
      () =>
        Promise.all([
          api(`/api/orders/${restaurant.id}/tables`).then(setTables),
          api(`/api/orders/${restaurant.id}/reservations`).then(
            setReservations,
          ),
        ]).catch((e: any) => setNotice(e.message)),
      10000,
    );
    return () => window.clearInterval(timer);
  }, [page, posSection, restaurant?.id]);
  useEffect(() => {
    if (
      (page === "online" || page === "checkout" || page === "reservation") &&
      slug
    )
      api(`/api/catalog/public/${slug}`)
        .then(setPublicMenu)
        .catch((e: any) => setNotice(e.message));
  }, [page, slug]);
  useEffect(() => {
    if (page !== "reservation" || !slug || !bookingDate) return;
    api(
      `/api/orders/public/${encodeURIComponent(slug)}/availability?date=${bookingDate}`,
    )
      .then((data) => {
        setAvailability(data.slots || []);
        setSelectedTime((current: string) =>
          data.slots?.some(
            (slot: any) => slot.time === current && slot.availableCount > 0,
          )
            ? current
            : "",
        );
      })
      .catch((e: any) => setNotice(e.message));
  }, [page, slug, bookingDate]);
  const picked = useMemo<Dish[]>(() => {
    const source = slug ? publicMenu?.dishes || [] : dishes;
    return source.filter((d: Dish) => cart[d.id]);
  }, [dishes, cart, publicMenu, slug]);
  const total = picked.reduce((n, d) => n + d.priceMinor * cart[d.id], 0);
  const filtered = dishes.filter(
    (d) =>
      (category === "All dishes" || category === "Available"
        ? category === "All dishes" || d.available
        : true) && d.name.toLowerCase().includes(search.toLowerCase()),
  );
  const login = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    try {
      const d = await api("/api/catalog/login", {
        method: "POST",
        body: JSON.stringify(form),
      });
      localStorage.setItem("pos_token", d.token);
      localStorage.setItem("pos_user", JSON.stringify(d.user));
      setUser(d.user);
      const next = location.pathname === "/pos" ? "pos" : "dashboard";
      setPage(next);
      history.pushState({}, "", `/${next}`);
    } catch (x: any) {
      setNotice(x.message);
    } finally {
      setLoading(false);
    }
  };
  const register = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    try {
      const d = await api("/api/catalog/register", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setNotice(d.message);
      setPage("login");
    } catch (x: any) {
      setNotice(x.message);
    } finally {
      setLoading(false);
    }
  };
  const logout = () => {
    localStorage.clear();
    setUser(null);
    setPage("login");
    history.pushState({}, "", "/login");
  };
  const addDish = async (e: any) => {
    e.preventDefault();
    if (!restaurant?.id) return;
    try {
      await api(`/api/catalog/restaurants/${restaurant.id}/dishes`, {
        method: "POST",
        body: JSON.stringify({
          name: form.dishName,
          description: form.description,
          priceMinor: Math.round(Number(form.price) * minorFactor),
        }),
      });
      setField("dishName", "");
      setField("description", "");
      setField("price", "");
      load();
    } catch (x: any) {
      setNotice(x.message);
    }
  };
  const selectTable = async (tableNumber: number) => {
    if (
      selectedTable !== tableNumber &&
      Object.values(cart).some((n) => n > 0)
    ) {
      setNotice(
        "Finish checkout for the current table before switching tables.",
      );
      return;
    }
    const occupied = tables.occupied.some(
      (table: any) => table.tableNumber === tableNumber,
    );
    if (!occupied) {
      try {
        await api(`/api/orders/${restaurant.id}/tables/${tableNumber}/open`, {
          method: "POST",
        });
        await api(`/api/orders/${restaurant.id}/tables`).then(setTables);
        setCart({});
      } catch (e: any) {
        setNotice(e.message);
        await api(`/api/orders/${restaurant.id}/tables`)
          .then(setTables)
          .catch(() => {});
        return;
      }
    }
    setSelectedTable(tableNumber);
    setPosSection("food");
  };
  const togglePublish = async () => {
    try {
      const d = await api(`/api/catalog/restaurants/${restaurant.id}/publish`, {
        method: "PATCH",
        body: JSON.stringify({ published: !restaurant.published }),
      });
      setRestaurant({ ...restaurant, ...d });
      setNotice("Online reservation availability updated");
    } catch (x: any) {
      setNotice(x.message);
    }
  };
  const submitOrder = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    try {
      const d = await api("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          slug,
          items: picked.map((x) => ({ id: x.id, quantity: cart[x.id] })),
          paymentMethod: onlinePaymentMethod,
          customer: {
            name: form.customerName,
            phone: form.phone,
            address: form.address,
            email: form.customerEmail,
            smsConsent: form.smsConsent === true,
            emailConsent: form.emailConsent === true,
          },
        }),
      });
      setSuccess(d);
      setCart({});
      if (user) load(user);
      setPage("success");
    } catch (x: any) {
      setNotice(x.message);
    } finally {
      setLoading(false);
    }
  };
  const submitReservation = async (e: any) => {
    e.preventDefault();
    if (!selectedTime) return setNotice("Choose an available time");
    setLoading(true);
    try {
      const result = await api(
        `/api/orders/public/${encodeURIComponent(slug)}/reservations`,
        {
          method: "POST",
          body: JSON.stringify({
            name: form.reservationName,
            phone: form.reservationPhone,
            partySize: Number(form.partySize || 2),
            date: bookingDate,
            time: selectedTime,
          }),
        },
      );
      const confirmation = {
        id: result.id,
        restaurantName: result.restaurantName,
        tableNumber: result.tableNumber,
        startAt: result.startAt,
      };
      setReservationResult(confirmation);
      history.pushState(
        { reservation: confirmation },
        "",
        `/reserve/${slug}/confirmed`,
      );
      setPage("reservationSuccess");
    } catch (e: any) {
      setNotice(e.message);
      api(
        `/api/orders/public/${encodeURIComponent(slug)}/availability?date=${bookingDate}`,
      )
        .then((data) => setAvailability(data.slots || []))
        .catch(() => {});
    } finally {
      setLoading(false);
    }
  };
  if (page === "reservation" || page === "reservationSuccess") {
    return (
      <ReservationPage
        page={page}
        publicMenu={publicMenu}
        notice={notice}
        reservationResult={reservationResult}
        setReservationResult={setReservationResult}
        slug={slug}
        setPage={setPage}
        bookingDate={bookingDate}
        setBookingDate={setBookingDate}
        availability={availability}
        selectedTime={selectedTime}
        setSelectedTime={setSelectedTime}
        timezone={timezone}
        form={form}
        setField={setField}
        loading={loading}
        submitReservation={submitReservation}
      />
    );
  }
  if (page === "online" || (page === "checkout" && slug) || page === "success")
    return (
      <PublicOrderPages
        page={page}
        slug={slug}
        publicMenu={publicMenu}
        notice={notice}
        cart={cart}
        setCart={setCart}
        picked={picked}
        total={total}
        money={money}
        go={go}
        form={form}
        setField={setField}
        onlinePaymentMethod={onlinePaymentMethod}
        setOnlinePaymentMethod={setOnlinePaymentMethod}
        loading={loading}
        submitOrder={submitOrder}
        success={success}
      />
    );
  if (!user || page === "login" || page === "register")
    return (
      <AuthPage
        page={page}
        form={form}
        setField={setField}
        notice={notice}
        loading={loading}
        login={login}
        register={register}
        setNotice={setNotice}
        setPage={setPage}
      />
    );
  const paymentReturnRestaurantId = user?.restaurantId;
  if (page === "payment-return")
    return (
      <PaymentReturnPage
        restaurantName={restaurant?.name || user?.restaurantName || ""}
        result={paymentReturnResult}
        status={qrPaymentStatus}
        loading={qrPaymentLoading}
        notice={notice}
        orderId={paymentReturnOrderId}
        cancelling={qrCancelLoading}
        setRetry={setQrPaymentRetry}
        onCancel={async () => {
          if (!paymentReturnRestaurantId) {
            setNotice("Sign in again to manage this QR payment.");
            return;
          }
          setQrCancelLoading(true);
          try {
            await api(
              `/api/orders/${paymentReturnRestaurantId}/${paymentReturnOrderId}/cancel-sepay`,
              { method: "POST" },
            );
            returnToCheckout();
          } catch (error: any) {
            setNotice(error.message);
            setQrPaymentRetry((current) => current + 1);
          } finally {
            setQrCancelLoading(false);
          }
        }}
      />
    );
  const submitStaffCheckout = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    if (paymentMethod === "QR") {
      sessionStorage.setItem(
        "pos_qr_checkout",
        JSON.stringify({ cart, tableNumber: selectedTable }),
      );
      try {
        const payment = await api("/api/orders/staff/qr-checkouts", {
          method: "POST",
          body: JSON.stringify({
            tableNumber: selectedTable,
            items: picked.map((dish) => ({
              id: dish.id,
              quantity: cart[dish.id],
            })),
          }),
        });
        sessionStorage.setItem(
          "pos_qr_checkout",
          JSON.stringify({
            cart,
            tableNumber: selectedTable,
            orderId: payment.orderId,
          }),
        );
        const checkoutForm = document.createElement("form");
        checkoutForm.method = "POST";
        checkoutForm.action = payment.checkoutUrl;
        checkoutForm.style.display = "none";
        for (const [name, value] of Object.entries(payment.fields)) {
          const input = document.createElement("input");
          input.type = "hidden";
          input.name = name;
          input.value = String(value);
          checkoutForm.appendChild(input);
        }
        document.body.appendChild(checkoutForm);
        checkoutForm.submit();
      } catch (x: any) {
        sessionStorage.removeItem("pos_qr_checkout");
        setNotice(x.message);
        setLoading(false);
      }
      return;
    }
    try {
      const d = await api("/api/orders/staff", {
        method: "POST",
        body: JSON.stringify({
          paymentMethod: "CASH",
          tableNumber: selectedTable,
          items: picked.map((dish) => ({
            id: dish.id,
            quantity: cart[dish.id],
          })),
        }),
      });
      setSuccess(d);
      setCart({});
      setSelectedTable(null);
      setPosSection("tables");
      if (user) load(user);
      setPage("success");
    } catch (x: any) {
      setNotice(x.message);
    } finally {
      setLoading(false);
    }
  };
  if (page === "checkout" && user) {
    return (
      <PosCheckoutPage
        user={user}
        restaurantName={restaurant?.name || ""}
        selectedTable={selectedTable}
        go={go}
        logout={logout}
        onSubmit={submitStaffCheckout}
        picked={picked}
        cart={cart}
        total={total}
        money={money}
        paymentMethod={paymentMethod}
        setPaymentMethod={setPaymentMethod}
        sepayQrEnabled={sepayQrEnabled}
        notice={notice}
        loading={loading}
      />
    );
  }
  const submitManualSale = async (e: any) => {
    e.preventDefault();
    try {
      await api(`/api/orders/${restaurant.id}/manual-sale`, {
        method: "POST",
        body: JSON.stringify({
          amountMinor: Math.round(Number(form.saleAmount) * minorFactor),
          note: form.saleNote,
        }),
      });
      setField("saleAmount", "");
      setField("saleNote", "");
      await load();
    } catch (x: any) {
      setNotice(x.message);
    }
  };
  const title =
    page === "dashboard"
      ? "Restaurant dashboard"
      : page === "menu"
        ? "Menu"
        : page === "promotions"
          ? "Promotions"
          : "Reservations";
  return (
    <main
      className={
        page === "pos" ? "appShell posShell" : "appShell dashboardShell"
      }
      data-ui={
        page === "pos" ? "pos" : page === "dashboard" ? "dashboard" : undefined
      }
    >
      {page !== "pos" && (
        <aside className="sideNav">
          <a className="brand">
            <span className="brandIcon">
              <Utensils size={18} />
            </span>
            <span>
              COUNTERPOINT<small>RESTAURANT DASHBOARD</small>
            </span>
          </a>
          <div className="navGroup">
            <p className="navLabel">RESTAURANT</p>
            <button
              className={page === "dashboard" ? "active" : ""}
              onClick={() => go("dashboard")}
            >
              <LayoutDashboard /> Dashboard
            </button>
            <button
              className={page === "menu" ? "active" : ""}
              onClick={() => go("menu")}
            >
              <Utensils /> Menu
            </button>
            <button
              className={page === "promotions" ? "active" : ""}
              onClick={() => go("promotions")}
            >
              <Receipt /> Promotions
            </button>
            <button
              onClick={() => go("settings")}
              className={page === "settings" ? "active" : ""}
            >
              <CalendarDays /> Reservations
            </button>
          </div>
          <div className="sideBottom">
            <div className="userChip">
              <span className="avatar">
                {(user?.restaurantName || "P").slice(0, 1)}
              </span>
              <span>
                {user?.restaurantName || "Restaurant"}
                <small>{user?.email}</small>
              </span>
              <ChevronDown size={15} />
            </div>
            <button onClick={logout}>
              <LogOut /> Sign out
            </button>
          </div>
        </aside>
      )}
      <section className="mainColumn">
        <header
          className={`topbar ${page === "pos" ? "posTopbar" : "dashboardTopbar"}`}
        >
          {page === "pos" ? (
            <>
              <div className="posBrand">
                <span className="brandIcon">
                  <Receipt size={17} />
                </span>
                <span>
                  COUNTERPOINT<small>POINT OF SALE</small>
                </span>
                <span className="posRestaurant">
                  {restaurant?.name || user?.restaurantName}
                </span>
              </div>
              <div className="topActions">
                <span>{user?.email}</span>
                <button className="textButton" onClick={logout}>
                  <LogOut size={15} /> Sign out
                </button>
              </div>
            </>
          ) : page === "dashboard" ? (
            <>
              <div className="dashboardWelcome">
                <h1>Dashboard</h1>
                <p>{restaurant?.name || user?.restaurantName}</p>
              </div>
              <div className="topActions dashboardTopActions">
                <span className="dashboardDate">
                  {new Intl.DateTimeFormat(locale, {
                    dateStyle: "medium",
                    timeZone: timezone,
                  }).format(new Date())}
                </span>
                <button className="subtleButton" onClick={() => load()}>
                  Refresh
                </button>
                <button
                  className="avatar topAvatar"
                  aria-label="Reservation settings"
                  onClick={() => go("settings")}
                >
                  {(user?.restaurantName || "P").slice(0, 1)}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="crumb">
                Restaurant dashboard <span>/</span> {title}
              </div>
              <div className="topActions">
                <span className="liveDot">●</span> Restaurant workspace{" "}
                <button
                  className="avatar topAvatar"
                  onClick={() => go("settings")}
                >
                  {(user?.restaurantName || "P").slice(0, 1)}
                </button>
              </div>
            </>
          )}
        </header>
        {notice && (
          <div className="notice inlineNotice">
            {notice}
            <button onClick={() => setNotice("")}>×</button>
          </div>
        )}
        <PosWorkspace
          page={page}
          posSection={posSection}
          setPosSection={setPosSection}
          reservations={reservations}
          restaurant={restaurant}
          selectedTable={selectedTable}
          tables={tables}
          selectTable={selectTable}
          load={() => load()}
          dishes={dishes}
          search={search}
          setSearch={setSearch}
          category={category}
          setCategory={setCategory}
          filtered={filtered}
          cart={cart}
          setCart={setCart}
          picked={picked}
          total={total}
          money={money}
          go={go}
          mobileCart={mobileCart}
          setMobileCart={setMobileCart}
          timezone={timezone}
        />
        {page === "dashboard" && (
          <DashboardHome
            restaurant={restaurant}
            tables={tables}
            reservations={reservations}
            revenue={revenue}
            orders={orders}
            dishes={dishes}
            dataState={dashboardDataState}
            form={form}
            setField={setField}
            onRefresh={() => load()}
            onGo={go}
            onSubmitSale={submitManualSale}
            money={money}
            timezone={timezone}
          />
        )}
        <MenuPage
          page={page}
          restaurant={restaurant}
          togglePublish={togglePublish}
          form={form}
          setField={setField}
          addDish={addDish}
          dishes={dishes}
          money={money}
          load={() => load()}
          setNotice={setNotice}
        />
        <ReservationSettingsPage
          page={page}
          restaurant={restaurant}
          togglePublish={togglePublish}
          form={form}
          setField={setField}
          setRestaurant={setRestaurant}
          setNotice={setNotice}
        />
        <PromotionsPage
          page={page}
          restaurant={restaurant}
          campaigns={campaigns}
          setCampaigns={setCampaigns}
          form={form}
          setField={setField}
          setNotice={setNotice}
        />
      </section>
    </main>
  );
}
