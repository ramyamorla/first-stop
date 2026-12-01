const API_BASE_URL = "http://localhost:8080/api";
const TOKEN_KEY = "firststop.token";

export function getToken() {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function clearSession() {
  sessionStorage.removeItem(TOKEN_KEY);
}

async function apiRequest(endpoint, options = {}, authenticated = false) {
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (authenticated) {
    const token = getToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const raw = await response.text();
  let data = null;

  if (raw) {
    try {
      data = JSON.parse(raw);
    } catch {
      data = raw;
    }
  }

  if (!response.ok) {
    if (response.status === 401 && authenticated) {
      clearSession();
    }

    const message =
      typeof data === "string"
        ? data
        : data?.message || "Something went wrong. Please try again.";

    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return data;
}

export function registerFarmer(farmerData) {
  return apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(farmerData),
  });
}

export async function loginFarmer(credentials) {
  const data = await apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });

  if (!data?.token || !data?.farmer) {
    throw new Error("Login did not return a session.");
  }

  sessionStorage.setItem(TOKEN_KEY, data.token);
  return data.farmer;
}

export function getCurrentFarmer() {
  return apiRequest("/auth/me", { method: "GET" }, true);
}

export function getFarmerProfile(farmerId) {
  return apiRequest(`/farmers/${farmerId}`, { method: "GET" }, true);
}

export function saveBusinessCategory(businessCategory) {
  return apiRequest("/farmers/me/category", {
    method: "PUT",
    body: JSON.stringify({ businessCategory }),
  }, true);
}

export function saveProductCatalog(products) {
  return apiRequest("/farmers/me/products", {
    method: "PUT",
    body: JSON.stringify({ products }),
  }, true);
}

export function updateFarmerProfile(profile) {
  return apiRequest("/farmers/me", {
    method: "PUT",
    body: JSON.stringify(profile),
  }, true);
}
