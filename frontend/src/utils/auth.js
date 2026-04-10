// src/utils/auth.js

// ✅ Save tokens
export const saveTokens = (tokens) => {
  localStorage.setItem("access_token", tokens.access);
  localStorage.setItem("refresh_token", tokens.refresh);
};

// ✅ Clear tokens
export const clearTokens = () => {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
};

// ✅ Get access token
export const getAccessToken = () => {
  return localStorage.getItem("access_token");
};

// ✅ Auth Fetch (with auto 401 handling)
export const authFetch = async (url, options = {}) => {
  const token = getAccessToken();

  const headers = options.headers ? { ...options.headers } : {};

  // ✅ Attach token if exists
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  // ✅ Default content type
  if (!headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    // ✅ Handle unauthorized (401)
    if (response.status === 401) {
      clearTokens();

      // redirect to login
      window.location.href = "/login";
      return null;
    }

    return response;
  } catch (error) {
    console.error("AuthFetch Error:", error);
    throw error;
  }
};