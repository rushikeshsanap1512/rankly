export const API_URL = import.meta.env.VITE_API_URL as string;

export async function api(path: string, options: RequestInit = {}) {
  const token = localStorage.getItem("token");

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(
      data.error || data.errors?.[0]?.message || "Something went wrong"
    );
  }

  return data;
}