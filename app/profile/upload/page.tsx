"use client"

import type React from "react"

import { useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { useFileUpload } from "@/hooks/use-file-upload"
import { Header } from "@/components/header"
import { ProtectedRoute } from "@/components/protected-route"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { ArrowLeft, Upload, Camera, X, Check } from "lucide-react"

export default function UploadAvatarPage() {
  const { user } = useAuth()
  const { uploadAvatar, isUploading } = useFileUpload()
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const [uploadProgress, setUploadProgress] = useState(0)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      setMessage(null)

      // Create preview URL
      const reader = new FileReader()
      reader.onload = (e) => {
        setPreviewUrl(e.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleUpload = async () => {
    if (!selectedFile) return

    // Simulate upload progress
    setUploadProgress(0)
    const progressInterval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval)
          return 90
        }
        return prev + 10
      })
    }, 100)

    const result = await uploadAvatar(selectedFile)

    clearInterval(progressInterval)
    setUploadProgress(100)

    if (result.success) {
      setMessage({ type: "success", text: "Foto de perfil actualizada exitosamente" })
      // Si hay nueva URL, mostrarla en el preview
      if (result.avatarUrl) {
        setPreviewUrl(result.avatarUrl)
      }
      setTimeout(() => {
        router.push("/profile")
      }, 2000)
    } else {
      setMessage({ type: "error", text: result.error || "Error al subir la foto" })
      setUploadProgress(0)
    }
  }

  const handleCancel = () => {
    setSelectedFile(null)
    setPreviewUrl(null)
    setMessage(null)
    setUploadProgress(0)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file && file.type.startsWith("image/")) {
      setSelectedFile(file)
      setMessage(null)

      const reader = new FileReader()
      reader.onload = (e) => {
        setPreviewUrl(e.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  if (!user) return null

  const userInitials = `${user.first_name?.[0] ?? ''}${user.last_name?.[0] ?? ''}`.toUpperCase()

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background">
        <Header />

        <main className="container py-8">
          <div className="max-w-2xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
              <Button variant="ghost" size="sm" onClick={() => router.push("/profile")}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Volver al Perfil
              </Button>
            </div>

            <Card>
              <CardHeader className="text-center">
                <CardTitle className="text-2xl">Cambiar Foto de Perfil</CardTitle>
                <CardDescription>Sube una nueva foto para personalizar tu perfil</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {message && (
                  <Alert variant={message.type === "error" ? "destructive" : "default"}>
                    <AlertDescription className="flex items-center gap-2">
                      {message.type === "success" && <Check className="h-4 w-4" />}
                      {message.text}
                    </AlertDescription>
                  </Alert>
                )}

                {/* Current Avatar */}
                <div className="text-center">
                  <h3 className="text-lg font-medium mb-4">Foto Actual</h3>
                  <Avatar className="h-32 w-32 mx-auto">
                    <AvatarImage src={user.foto || "/placeholder.svg"} alt={`${user.first_name} ${user.last_name}`} />
                    <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
                      {userInitials}
                    </AvatarFallback>
                  </Avatar>
                </div>

                {/* File Upload Area */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Nueva Foto</h3>

                  {!selectedFile ? (
                    <div
                      className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center hover:border-muted-foreground/50 transition-colors cursor-pointer"
                      onDragOver={handleDragOver}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Camera className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <p className="text-lg font-medium mb-2">Selecciona o arrastra una imagen</p>
                      <p className="text-sm text-muted-foreground mb-4">
                        Formatos soportados: JPG, PNG, WebP (máximo 5MB)
                      </p>
                      <Button variant="outline">
                        <Upload className="h-4 w-4 mr-2" />
                        Seleccionar Archivo
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Preview */}
                      <div className="text-center">
                        <div className="relative inline-block">
                          <Avatar className="h-32 w-32">
                            <AvatarImage src={previewUrl || ""} alt="Preview" />
                            <AvatarFallback>Preview</AvatarFallback>
                          </Avatar>
                          <Button
                            size="sm"
                            variant="destructive"
                            className="absolute -top-2 -right-2 rounded-full h-6 w-6 p-0"
                            onClick={handleCancel}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                        <p className="text-sm text-muted-foreground mt-2">
                          {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                        </p>
                      </div>

                      {/* Upload Progress */}
                      {isUploading && (
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Subiendo...</span>
                            <span>{uploadProgress}%</span>
                          </div>
                          <Progress value={uploadProgress} className="w-full" />
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="flex gap-4 justify-center">
                        <Button onClick={handleUpload} disabled={isUploading} className="min-w-32">
                          {isUploading ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                              Subiendo...
                            </>
                          ) : (
                            <>
                              <Upload className="h-4 w-4 mr-2" />
                              Subir Foto
                            </>
                          )}
                        </Button>
                        <Button variant="outline" onClick={handleCancel} disabled={isUploading}>
                          Cancelar
                        </Button>
                      </div>
                    </div>
                  )}

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </div>

                {/* Tips */}
                <div className="bg-muted p-4 rounded-lg">
                  <h4 className="font-medium mb-2">Consejos para una mejor foto:</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Usa una imagen cuadrada para mejores resultados</li>
                    <li>• Asegúrate de que tu rostro esté bien iluminado</li>
                    <li>• Evita fondos muy ocupados o distractores</li>
                    <li>• La resolución recomendada es de al menos 400x400 píxeles</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
