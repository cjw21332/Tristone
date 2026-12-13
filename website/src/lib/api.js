// Contact form submission. Set VITE_API_URL to the deployed backend; defaults to the local Flask server.
const API_URL = (import.meta.env.VITE_API_URL ?? "http://localhost:5000").replace(/\/$/, "");

export async function submitInquiry(data) {
  let res;
  try {
    res = await fetch(`${API_URL}/api/contacts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  } catch {
    return { ok: false, offline: true, message: "We couldn't reach our server." };
  }
  const body = await res.json().catch(() => ({}));
  return res.ok && body.success
    ? { ok: true }
    : { ok: false, offline: res.status >= 500, message: body.message || "Something went wrong sending your message." };
}

/** YYYY-MM-DD in local time (toISOString would shift the day in UTC+ timezones). */
export const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
