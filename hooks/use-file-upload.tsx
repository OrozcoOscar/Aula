"use client";

import { api } from "@/lib/api";
import { useState } from "react";
import { useAuth } from "./use-auth";

interface UploadResult {
  success: boolean;
  error?: string;
  avatarUrl?: string;
}

export function useFileUpload() {
  const [isUploading, setIsUploading] = useState(false);
  const { loadData } = useAuth();

  const uploadAvatar = async (file: File): Promise<UploadResult> => {
    // Validar tipo de archivo
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      return {
        success: false,
        error: "Tipo de archivo no válido. Solo se permiten JPG, PNG y WebP.",
      };
    }

    // Validar tamaño (5MB máx)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      return {
        success: false,
        error: "El archivo es demasiado grande. Máximo 5MB.",
      };
    }
    //el nombre del archivo no debe ser superior a 100 caracteres
    if (file.name.length > 100) {
      return {
        success: false,
        error: "El nombre del archivo no debe superar los 100 caracteres.",
      };
    }

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("foto", file);

      await api.patch("/api/perfil/foto/", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      await loadData();
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message || "Error de conexión" };
    } finally {
      setIsUploading(false);
    }
  };

  return {
    uploadAvatar,
    isUploading,
  };
}
