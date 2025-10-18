import useAuthStore from "@/store/useAuthStore";
import axios from "axios";

// 🔹 Get auth header from Zustand store
const getAuthHeader = () => {
  const authState = useAuthStore.getState();
  const accessToken = authState.data?.access_token;
  return accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
};

// 🔹 Get current locale (same as your original)
const getCurrentLocale = () => {
  if (typeof window !== "undefined") {
    const pathname = window.location.pathname;
    const localeMatch = pathname.match(/^\/([a-z]{2})(?:\/|$)/);
    if (localeMatch) return localeMatch[1];

    const cookies = document.cookie.split(";");
    const localeCookie = cookies.find((cookie) =>
      cookie.trim().startsWith("NEXT_LOCALE=")
    );
    if (localeCookie) return localeCookie.split("=")[1];
  }
  return "en";
};

// 🔹 Refresh token function
const refreshAccessToken = async () => {
  try {
    const authStore = useAuthStore.getState();
    const refreshToken = authStore.data?.refresh_token;

    if (!refreshToken) {
      console.warn("No refresh token found");
      return null;
    }

    const response = await axios.post(
      `${process.env.NEXT_PUBLIC_AUTH_API_URL}/users/refresh_token`,
      { token: refreshToken },
      { headers: { "Content-Type": "application/json" } }
    );

    const newAccessToken = response.data?.data?.access_token;

    if (newAccessToken) {
      // ✅ Update Zustand store
      authStore.updateUser({ access_token: newAccessToken });

      // ✅ Force persist to immediately save to localStorage
      localStorage.setItem(
        "auth-storage",
        JSON.stringify({ state: useAuthStore.getState(), version: 0 })
      );

      console.log("✅ Access token updated in Zustand + localStorage");
      return newAccessToken;
    }

    return null;
  } catch (err) {
    console.error("Refresh token failed:", err);
    useAuthStore.getState().logout();
    return null;
  }
};

// 🔹 Create Axios instance
const createInstance = (baseURL, isMultipart = false) => {
  const instance = axios.create({
    baseURL,
    headers: isMultipart
      ? {}
      : { "Content-Type": "application/json", platform: "web" },
  });

  // Request interceptor
  instance.interceptors.request.use((config) => {
    const currentLocale = getCurrentLocale();
    config.headers = {
      ...config.headers,
      ...getAuthHeader(),
      "Accept-Language": currentLocale === "ar" ? "ar" : "en",
    };

    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }
    return config;
  });

  // Response interceptor
  instance.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config;

      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;

        const newAccessToken = await refreshAccessToken();
        if (newAccessToken) {
          originalRequest.headers["Authorization"] = `Bearer ${newAccessToken}`;
          return axios(originalRequest);
        }

        if (typeof window !== "undefined") {
          localStorage.removeItem("auth-storage");
        }
      }
      return Promise.reject(error);
    }
  );

  return instance;
};

// 🔹 Export API instances
const jsonConfig = {
  authAPI: createInstance(process.env.NEXT_PUBLIC_AUTH_API_URL),
  communityAPI: createInstance(process.env.NEXT_PUBLIC_COMMUNITY_API_URL),
  postAPI: createInstance(process.env.NEXT_PUBLIC_POST_API_URL),
  likeAPI: createInstance(process.env.NEXT_PUBLIC_LIKE_API_URL),
  commentAPI: createInstance(process.env.NEXT_PUBLIC_COMMENT_API_URL),
  shareAPI: createInstance(process.env.NEXT_PUBLIC_SHARE_API_URL),
  notiAPI: createInstance(process.env.NEXT_PUBLIC_NOTIFICATION_API_URL),
  adminAPi:createInstance(process.env.NEXT_PUBLIC_ADMIN_API_URL),
  pageAPi:createInstance(process.env.NEXT_PUBLIC_PAGES_API_URL)
};

const multipartConfig = {
  authAPI: createInstance(process.env.NEXT_PUBLIC_AUTH_API_URL, true),
  communityAPI: createInstance(process.env.NEXT_PUBLIC_COMMUNITY_API_URL, true),
  postAPI: createInstance(process.env.NEXT_PUBLIC_POST_API_URL, true),
};

export { jsonConfig, multipartConfig };
