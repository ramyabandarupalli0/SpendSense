  const API_BASE_URL = "https://spendsense-backend-0xv8.onrender.com";
  export async function apiFetch(endpoint, options = {}) {
    const token = localStorage.getItem("access_token");
    const headers = {
      "Content-Type": "application/json",
      ...options.headers,
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = response.status === 204
      ? null
      : await response.json();

    if (!response.ok) {
      throw new Error(data?.detail || "Something went wrong");
    }

    return data;
  }
