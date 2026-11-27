import type {
  FormEventHandler,
  SetStateAction,
} from "react";
import { ArrowRight, Utensils } from "lucide-react";

type AuthPageProps = {
  page: string;
  form: Record<string, any>;
  setField: (key: string, value: any) => void;
  notice: string;
  loading: boolean;
  login: FormEventHandler<HTMLFormElement>;
  register: FormEventHandler<HTMLFormElement>;
  setNotice: (value: string) => void;
  setPage: (value: SetStateAction<string>) => void;
};

export function AuthPage({
  page,
  form,
  setField,
  notice,
  loading,
  login,
  register,
  setNotice,
  setPage,
}: AuthPageProps) {
  return (
    <main className="authPage">
      <div className="authFrame">
        <a className="brand">
          <span className="brandIcon">
            <Utensils size={18} />
          </span>{" "}
          COUNTERPOINT
        </a>
        <div className="authPanel">
          <p className="eyebrow">
            {page === "pos" ? "RESTAURANT POS" : "RESTAURANT DASHBOARD"}
          </p>
          <h1>
            {page === "register"
              ? "Start your restaurant profile"
              : page === "pos"
                ? "Sign in to POS"
                : "Welcome back"}
          </h1>
          <p className="muted">
            {page === "register"
              ? "Create your restaurant workspace and owner login."
              : page === "pos"
                ? "Sign in to open this restaurant’s point of sale."
                : "Sign in to manage your restaurant."}
          </p>
          <form onSubmit={page === "register" ? register : login}>
            {page === "register" && (
              <>
                <label>
                  Restaurant name
                  <input
                    required
                    value={form.name || ""}
                    onChange={(e) => setField("name", e.target.value)}
                  />
                </label>
                <label>
                  Restaurant address
                  <input
                    required
                    value={form.address || ""}
                    onChange={(e) => setField("address", e.target.value)}
                  />
                </label>
                <label>
                  Restaurant phone
                  <input
                    required
                    type="tel"
                    value={form.phone || ""}
                    onChange={(e) => setField("phone", e.target.value)}
                  />
                </label>
              </>
            )}
            <label>
              Email
              <input
                required
                type="email"
                value={form.email || ""}
                onChange={(e) => setField("email", e.target.value)}
              />
            </label>
            <label>
              Password
              <input
                required
                type="password"
                minLength={page === "register" ? 12 : 1}
                value={form.password || ""}
                onChange={(e) => setField("password", e.target.value)}
              />
              {page === "register" && (
                <small>Use at least 12 characters.</small>
              )}
            </label>
            {notice && <p className="error">{notice}</p>}
            <button className="primary full" disabled={loading}>
              {loading
                ? "Please wait…"
                : page === "register"
                  ? "Create account"
                  : "Sign in"}{" "}
              <ArrowRight size={16} />
            </button>
          </form>
          <p className="authSwitch">
            {page === "register" ? "Already have access?" : "New restaurant?"}{" "}
            <button
              onClick={() => {
                setNotice("");
                setPage(page === "register" ? "login" : "register");
              }}
            >
              {page === "register" ? "Sign in" : "Create restaurant account"}
            </button>
          </p>
          <p className="hint">
            Your restaurant dashboard is ready as soon as you create an account.
          </p>
        </div>
      </div>
    </main>
  );
}
