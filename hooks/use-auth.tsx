"use client";

import {
  api,
  getAccessToken,
  setAccessToken,
  setRefreshToken,
} from "@/lib/api";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  username: string;
  biografia?: string;
  documento?: string;
  esta_verificado?: boolean;
  foto?: string;
  github?: string;
  linkedin?: string;
  sitio_web?: string;
  telefono?: string;
  tipo_naturaleza?: string;
  tipo_usuario: "admin" | "user" | "premium" | "instructor";
  twitter?: string;
  user?: {
    id: number;
    email: string;
    first_name: string;
    last_name: string;
    username: string;
  };
}

interface AuthContextType {
  user: Omit<User, "password"> | null;
  fullProfile: any | null;
  login: (
    email: string,
    password: string
  ) => Promise<{ success: boolean; error?: string }>;
  register: (
    email: string,
    password: string,
    first_name: string,
    last_name: string
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateProfile: (
    updates: Partial<User>
  ) => Promise<{ success: boolean; error?: string }>;
  isLoading: boolean;
  getFullProfile: () => Promise<any | null>;
  loadData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Omit<User, "password"> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [fullProfile, setFullProfile] = useState<any | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    const userProfile = await api.get("/api/usuario/perfil");
    // jsonwebtoken.decode retorna el payload sin verificar la firma
    const userFromToken = userProfile.data.data;
    const fotoResponse = await api.get(userFromToken.foto, {
      responseType: "blob",
    });

    const fotoUrl = URL.createObjectURL(fotoResponse.data);

    setUser({
      ...userFromToken,
      ...userFromToken.user,
      foto: fotoUrl,
    });
    setIsLoading(false);
  };
  useEffect(() => {
    const token = getAccessToken();
    if (!user && token !== "null" && token) {
      loadData();
    } else {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      const data = await getFullProfile();
      setFullProfile(data);
      setIsLoading(false);
      if(window.location.pathname === '/login' || window.location.pathname === '/register'){
        window.location.href = '/dashboard'
      }
    };

    if (user && !fullProfile) {
      loadData();
    }
  }, [user]);

  const login = async (username: string, password: string) => {
    try {
      const response = await api.post("/api/login", { username, password });
      const data = response.data.data;
      setAccessToken(data.access);
      setRefreshToken(data.refresh);

      // Decodificar el JWT y extraer info de usuario usando jsonwebtoken
      try {
        const userProfile = await api.get("/api/usuario/perfil");
        // jsonwebtoken.decode retorna el payload sin verificar la firma
        const userFromToken = userProfile.data.data;
        setUser({
          ...userFromToken,
          ...userFromToken.user,
        });
      } catch {
        logout();
        return { success: false };
      }
      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || "Error de conexión",
      };
    }
  };

  const register = async (
    email: string,
    password: string,
    first_name: string,
    last_name: string
  ) => {
    try {
      const response = await api.post("/api/register", {
        email,
        password,
        first_name,
        last_name,
      });
      const data = response.data;

      setUser(data.user);

      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || "Error de conexión",
      };
    }
  };

  const logout = () => {
    setUser(null);
    setFullProfile(null);
    setAccessToken("null");
    setRefreshToken("null");
    setIsLoading(false);
  };

  const updateProfile = async (updates: Partial<User>) => {
    // Adaptar el objeto updates al formato requerido por la API (plano)
    const payload: any = {
      user: {
        first_name: updates.first_name,
        last_name: updates.last_name,
        email: updates.email,
        username: updates.username,
        id: updates.id,
      },
      telefono: updates.telefono,
      tipo_usuario: updates.tipo_usuario,
      tipo_naturaleza: updates.tipo_naturaleza,
      biografia: updates.biografia,
      documento: updates.documento,
      linkedin: updates.linkedin,
      twitter: updates.twitter,
      github: updates.github,
      sitio_web: updates.sitio_web,
      esta_verificado: updates.esta_verificado,
      foto: updates.foto,
    };

    try {
      const response = await api.put("/usuario/perfil/", payload);
      const data = response.data.data;

      setUser({
        ...data,
        ...data.user,
      });
      localStorage.setItem("auth_user", JSON.stringify(data.user));
      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error:
          Object.entries(error.response?.data.data || {})
            .map(([key, value]) => `${key}: ${value}`)
            .join(", ") || "Error de conexión",
      };
    }
  };

  const getFullProfile = async () => {
    try {
      const response = await api.get("/api/perfil/");
      return response.data.data;
    } catch (error: any) {
      return null;
    }
  };
  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        updateProfile,
        isLoading,
        getFullProfile,
        fullProfile,
        loadData
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
