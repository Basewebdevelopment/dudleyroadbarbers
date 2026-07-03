const API_URL = import.meta.env.DEV ? "http://127.0.0.1:8787/api" : "/api";

const request = async (path, options = {}) => {
  const res = await fetch(`${API_URL}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
};

export const fetchBootstrap = () => request("/bootstrap");

export const loginStaff = (credentials) => request("/auth/login", {
  method: "POST",
  body: JSON.stringify(credentials),
});

export const logoutStaff = () => request("/auth/logout", {
  method: "POST",
});

export const createBooking = (booking) => request("/bookings", {
  method: "POST",
  body: JSON.stringify(booking),
});

export const updateAvailability = (change) => request("/availability", {
  method: "PATCH",
  body: JSON.stringify(change),
});
