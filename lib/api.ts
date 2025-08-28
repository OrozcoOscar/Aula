import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from "axios";

export const API_URL: string | undefined = process.env.NEXT_PUBLIC_BACKEND_URL;

// Crear instancia
const axiosInstance: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Función para obtener tokens (puedes ajustarla según tu storage)
export const getAccessToken = (): string | null => localStorage.getItem("accessToken");
export const getRefreshToken = (): string | null => localStorage.getItem("refreshToken");

// Guardar nuevo access token
export const setAccessToken = (token: string): void => localStorage.setItem("accessToken", token);
export const setRefreshToken = (token: string): void => localStorage.setItem("refreshToken", token);

// Interceptor de REQUEST → añade token a cada petición
axiosInstance.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Types for the queue
type FailedRequest = {
  resolve: (token: string | null) => void;
  reject: (error: unknown) => void;
};

// Flag para evitar múltiples refresh en paralelo
let isRefreshing = false;
let failedQueue: FailedRequest[] = [];

const processQueue = (error: unknown, token: string | null = null): void => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Interceptor de RESPONSE → manejar expiración de token
axiosInstance.interceptors.response.use(
  (response: AxiosResponse): AxiosResponse => response,
  async (error) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

    // Si no es error de autorización, lo rechazamos normal
    if (error.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }

    // Marcar el request para evitar bucle infinito
    originalRequest._retry = true;

    if (isRefreshing) {
      // Esperar a que termine el refresh actual
      return new Promise<string | null>((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      })
        .then((token) => {
          if (token && originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${token}`;
          }
          return axiosInstance(originalRequest);
        })
        .catch((err) => Promise.reject(err));
    }

    isRefreshing = true;

    try {
      const refreshToken = getRefreshToken();

      if (refreshToken === "null" || !refreshToken) {
        throw new Error("No refresh token available");
      }

      // Pedimos un nuevo token
      const response = await axios.post<{ access: string }>(`${API_URL}/api/token/refresh/`, {
        refresh: refreshToken,
      });

      const newAccessToken = response.data.access;
      setAccessToken(newAccessToken);

      axiosInstance.defaults.headers.Authorization = `Bearer ${newAccessToken}`;
      processQueue(null, newAccessToken);

      // Reintentar petición original
      return axiosInstance(originalRequest);
    } catch (err) {
      processQueue(err, null);
      // Aquí podrías forzar logout
      localStorage.clear();
      window.location.href = "/login";
      return Promise.reject(err);
    } finally {
      isRefreshing = false;
    }
  }
);

export const api = axiosInstance;
