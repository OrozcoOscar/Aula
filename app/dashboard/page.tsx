"use client"

import { Header } from "@/components/header"
import { ProtectedRoute } from "@/components/protected-route"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/hooks/use-auth"
import { Shield, User } from "lucide-react"
import { useRouter } from "next/navigation"

export default function DashboardPage() {
  const { user, fullProfile } = useAuth()
  const router = useRouter()

  if (!user) return null



  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background">
        <Header />
        <main className="py-8 px-6">
          {fullProfile && (
            <>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Información Personal</CardTitle>
                    <User className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {fullProfile.basic_info.first_name} {fullProfile.basic_info.last_name}
                    </div>
                    <p className="text-xs text-muted-foreground">Nombre completo</p>
                    <div className="mt-2 text-sm">
                      <span className="block">Email: {fullProfile.basic_info.email}</span>
                      <span className="block">Teléfono: {fullProfile.basic_info.telefono}</span>
                      <span className="block">Documento: {fullProfile.basic_info.documento}</span>
                      <span className="block">Usuario: {fullProfile.basic_info.username}</span>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Redes Sociales</CardTitle>
                    <User className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-sm">
                      <span className="block">GitHub: {fullProfile.basic_info.redes_sociales.github}</span>
                      <span className="block">LinkedIn: {fullProfile.basic_info.redes_sociales.linkedin}</span>
                      <span className="block">Twitter: {fullProfile.basic_info.redes_sociales.twitter}</span>
                      <span className="block">Sitio Web: {fullProfile.basic_info.redes_sociales.sitio_web}</span>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Tipo de Usuario</CardTitle>
                    <Shield className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2">
                      <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                        { fullProfile.tipo_usuario}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">Nivel de acceso</p>
                  </CardContent>
                </Card>
              </div>

              {/* CV: Educación */}
              {fullProfile.educacion && fullProfile.educacion.length > 0 && (
                <Card className="mb-6">
                  <CardHeader>
                    <CardTitle>Educación</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="list-disc ml-6">
                      {fullProfile.educacion.map((edu: any, idx: number) => (
                        <li key={idx} className="mb-2">
                          <div className="font-semibold">{edu.titulo} - {edu.institucion}</div>
                          <div className="text-xs text-muted-foreground">
                            {edu.fecha_inicio} - {edu.fecha_fin || 'Actualidad'}
                          </div>
                          {edu.descripcion && <div className="text-sm">{edu.descripcion}</div>}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {/* CV: Experiencia */}
              {fullProfile.experiencia && fullProfile.experiencia.length > 0 && (
                <Card className="mb-6">
                  <CardHeader>
                    <CardTitle>Experiencia Laboral</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="list-disc ml-6">
                      {fullProfile.experiencia.map((exp: any, idx: number) => (
                        <li key={idx} className="mb-2">
                          <div className="font-semibold">{exp.puesto} - {exp.empresa}</div>
                          <div className="text-xs text-muted-foreground">
                            {exp.fecha_inicio} - {exp.fecha_fin || 'Actualidad'}
                          </div>
                          {exp.descripcion && <div className="text-sm">{exp.descripcion}</div>}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {/* CV: Habilidades */}
              {fullProfile.habilidades && fullProfile.habilidades.length > 0 && (
                <Card className="mb-6">
                  <CardHeader>
                    <CardTitle>Habilidades</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {fullProfile.habilidades.map((hab: any, idx: number) => {
                        // Si es objeto, mostrar hab.habilidad__nombre o hab.nombre
                        const label = typeof hab === 'string' ? hab : (hab.habilidad__nombre || hab.nombre || hab.id || '');
                        return (
                          <Badge key={idx} variant="secondary">{label}</Badge>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* CV: Portafolio */}
              {fullProfile.portafolio && fullProfile.portafolio.length > 0 && (
                <Card className="mb-6">
                  <CardHeader>
                    <CardTitle>Portafolio</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="list-disc ml-6">
                      {fullProfile.portafolio.map((item: any, idx: number) => (
                        <li key={idx} className="mb-2">
                          <a href={item.url} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
                            {item.titulo}
                          </a>
                          {item.descripcion && <div className="text-sm">{item.descripcion}</div>}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}
            </>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Acciones Rápidas</CardTitle>
              <CardDescription>Gestiona tu cuenta y personaliza tu experiencia</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                <Button onClick={() => router.push("/profile")} className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Ver Perfil
                </Button>
              </div>
            </CardContent>
          </Card>
          
          {fullProfile?.basic_info?.biografia && (
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Biografía</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{fullProfile.basic_info.biografia}</p>
              </CardContent>
            </Card>
          )}
        </main>
      </div>
    </ProtectedRoute>
  )
}
