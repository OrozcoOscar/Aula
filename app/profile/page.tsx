"use client";

import type React from "react";

import { useState, useEffect } from "react";
import { useAuth, User } from "@/hooks/use-auth";
import { Header } from "@/components/header";
import { ProtectedRoute } from "@/components/protected-route";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  User as UserIcon,
  Mail,
  Github,
  Linkedin,
  Twitter,
  Save,
  Camera,
  ArrowLeft,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { api, API_URL } from "@/lib/api";

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [formData, setFormData] = useState<Partial<User>>({
    first_name: "",
    last_name: "",
    email: "",
    biografia: "",
    telefono: "",
    github: "",
    linkedin: "",
    twitter: "",
    sitio_web: "",
    documento: "",
    tipo_naturaleza: "",
    tipo_usuario: "user",
    esta_verificado: false,
    foto: "",
  });

  useEffect(() => {
    if (user) {
      setFormData({
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        email: user.email || "",
        biografia: user.biografia || "",
        telefono: user.telefono || "",
        github: user.github || "",
        linkedin: user.linkedin || "",
        twitter: user.twitter || "",
        sitio_web: user.sitio_web || "",
        documento: user.documento || "",
        tipo_naturaleza: user.tipo_naturaleza || "",
        tipo_usuario: user.tipo_usuario || "user",
        esta_verificado: user.esta_verificado ?? false,
        foto: user.foto || "",
      });
    }
  }, [user]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);

    const result = await updateProfile(formData);

    if (result.success) {
      setMessage({ type: "success", text: "Perfil actualizado exitosamente" });
      setIsEditing(false);
    } else {
      setMessage({
        type: "error",
        text: result.error || "Error al actualizar el perfil",
      });
    }

    setIsLoading(false);
  };

  const handleCancel = () => {
    if (user) {
      setFormData({
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        biografia: user.biografia || "",
        telefono: user.telefono || "",
        github: user.github || "",
        linkedin: user.linkedin || "",
        twitter: user.twitter || "",
        sitio_web: user.sitio_web || "",
        documento: user.documento || "",
        tipo_naturaleza: user.tipo_naturaleza || "",
        tipo_usuario: user.tipo_usuario || "user",
        esta_verificado: user.esta_verificado ?? false,
        foto: user.foto || "",
      });
    }
    setIsEditing(false);
    setMessage(null);
  };

  if (!user) return null;

  const userInitials = `${user.first_name?.[0] ?? ''}${user.last_name?.[0] ?? ''}`.toUpperCase();

 
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background">
        <Header />

        <main className="container py-8">
          <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push("/dashboard")}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Volver al Dashboard
              </Button>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              {/* Profile Picture & Basic Info */}
              <div className="lg:col-span-1">
                <Card>
                  <CardHeader className="text-center">
                    <div className="flex justify-center mb-4">
                      <div className="relative">
                        <Avatar className="h-32 w-32">
                          <AvatarImage
                            src={user.foto}
                            alt={`${user?.first_name} ${user?.last_name}`}
                          />
                          <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
                            {userInitials}
                          </AvatarFallback>
                        </Avatar>
                        <Button
                          size="sm"
                          className="absolute bottom-0 right-0 rounded-full h-8 w-8 p-0"
                          onClick={() => router.push("/profile/upload")}
                        >
                          <Camera className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <CardTitle className="text-xl">
                      {user?.first_name} {user?.last_name}
                    </CardTitle>
                    <CardDescription className="flex justify-center gap-2 items-center">
                       <Mail className="h-4 w-4" />{user?.email}</CardDescription>
                    <div className="flex justify-center mt-2">
                      <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                        {user?.tipo_usuario}
                      </Badge>
                    </div>
                  </CardHeader>
                </Card>
              </div>

              {/* Profile Form */}
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>Información Personal</CardTitle>
                        <CardDescription>
                          Gestiona tu información de perfil y configuración de
                          cuenta
                        </CardDescription>
                      </div>
                      {!isEditing && (
                        <Button onClick={() => setIsEditing(true)}>
                          <UserIcon className="h-4 w-4 mr-2" />
                          Editar Perfil
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    {message && (
                      <Alert
                        variant={
                          message.type === "error" ? "destructive" : "default"
                        }
                        className="mb-6"
                      >
                        <AlertDescription>{message.text}</AlertDescription>
                      </Alert>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                      {/* Basic Information */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-medium">
                          Información Básica
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="first_name">Nombre</Label>
                            <Input
                              id="first_name"
                              name="first_name"
                              value={formData.first_name}
                              onChange={handleInputChange}
                              disabled={!isEditing}
                              required
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="last_name">Apellido</Label>
                            <Input
                              id="last_name"
                              name="last_name"
                              value={formData.last_name}
                              onChange={handleInputChange}
                              disabled={!isEditing}
                              required
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="documento">Documento</Label>
                            <Input
                              id="documento"
                              name="documento"
                              value={formData.documento}
                              onChange={handleInputChange}
                              disabled={!isEditing}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="telefono">Teléfono</Label>
                            <Input
                              id="telefono"
                              name="telefono"
                              value={formData.telefono}
                              onChange={handleInputChange}
                              disabled={!isEditing}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="tipo_naturaleza">Tipo de Naturaleza</Label>
                            <Input
                              id="tipo_naturaleza"
                              name="tipo_naturaleza"
                              value={formData.tipo_naturaleza}
                              onChange={handleInputChange}
                              disabled={!isEditing}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="tipo_usuario">Tipo de Usuario</Label>
                            <Input
                              id="tipo_usuario"
                              name="tipo_usuario"
                              value={formData.tipo_usuario}
                              onChange={handleInputChange}
                              disabled={!isEditing}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="esta_verificado">¿Verificado?</Label>
                            <Input
                              id="esta_verificado"
                              name="esta_verificado"
                              value={formData.esta_verificado ? "Sí" : "No"}
                              onChange={e => setFormData(prev => ({ ...prev, esta_verificado: e.target.value === "Sí" }))}
                              disabled={!isEditing}
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="email">Correo Electrónico</Label>
                          <Input
                            id="email"
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            disabled={!isEditing}
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="biografia">Biografía</Label>
                          <Textarea
                            id="biografia"
                            name="biografia"
                            value={formData.biografia}
                            onChange={handleInputChange}
                            disabled={!isEditing}
                            placeholder="Cuéntanos un poco sobre ti..."
                            rows={4}
                          />
                        </div>
                      </div>

                      <Separator />

                      {/* Social Links */}
                      <div className="space-y-4">
                        <h3 className="text-lg font-medium">Redes Sociales</h3>
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="twitter">Twitter</Label>
                            <div className="relative">
                              <Twitter className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                              <Input
                                id="twitter"
                                name="twitter"
                                value={formData.twitter}
                                onChange={handleInputChange}
                                disabled={!isEditing}
                                placeholder="@tuusuario"
                                className="pl-10"
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="linkedin">LinkedIn</Label>
                            <div className="relative">
                              <Linkedin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                              <Input
                                id="linkedin"
                                name="linkedin"
                                value={formData.linkedin}
                                onChange={handleInputChange}
                                disabled={!isEditing}
                                placeholder="tu-perfil-linkedin"
                                className="pl-10"
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="github">GitHub</Label>
                            <div className="relative">
                              <Github className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                              <Input
                                id="github"
                                name="github"
                                value={formData.github}
                                onChange={handleInputChange}
                                disabled={!isEditing}
                                placeholder="tuusuario"
                                className="pl-10"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      {isEditing && (
                        <div className="flex gap-4 pt-4">
                          <Button type="submit" disabled={isLoading}>
                            {isLoading ? (
                              <>
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                Guardando...
                              </>
                            ) : (
                              <>
                                <Save className="h-4 w-4 mr-2" />
                                Guardar Cambios
                              </>
                            )}
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={handleCancel}
                            disabled={isLoading}
                          >
                            Cancelar
                          </Button>
                        </div>
                      )}
                    </form>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
