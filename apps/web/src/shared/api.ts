const token = () => localStorage.getItem("pos_token") || "";

export async function api(path: string, init: RequestInit = {}) {
  const response = await fetch(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token() ? { Authorization: `Bearer ${token()}` } : {}),
      ...init.headers,
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw Error(data.error || "Request failed");
  return data;
}

export function storedQrCheckout() {
  try {
    return JSON.parse(sessionStorage.getItem("pos_qr_checkout") || "null");
  } catch {
    return null;
  }
}
