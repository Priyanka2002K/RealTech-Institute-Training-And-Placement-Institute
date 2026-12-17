/* One place for every backend call.
   Set VITE_API_URL in frontend/.env, e.g. http://localhost:5000/api */
const BASE_URL = import.meta.env.VITE_API_URL;
export const HAS_BACKEND = Boolean(BASE_URL);

const TOKEN_KEY = "realtech_token";
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => localStorage.setItem(TOKEN_KEY, t);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

export async function api(path, { method = "GET", body, headers = {} } = {}) {
  const token = getToken();
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Can't reach the server. Check your connection and try again.");
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) clearToken();
  if (!res.ok) throw new Error(data.message || "Something went wrong. Please try again.");
  return data;
}