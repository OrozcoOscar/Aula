# Aula Next.js Auth App

Aplicación web construida con Next.js que permite autenticación de usuarios, gestión de perfil y subida de foto de perfil, mostrando información extendida tipo CV en el dashboard.

## Instalación

1. Clona el repositorio:
	```bash
	git clone <repo-url>
	cd <carpeta-del-proyecto>
	```
2. Instala las dependencias:
	```bash
	pnpm install
	# o npm install / yarn install
	```
3. Crea un archivo `.env.local` en la raíz con la URL del backend:
	```env
	NEXT_PUBLIC_BACKEND_URL=http://46.202.88.87:8010/usuarios
	```
4. Inicia el servidor de desarrollo:
	```bash
	pnpm dev
	# o npm run dev / yarn dev
	```
5. Accede a la app en http://localhost:3000

## Funcionalidades

- Registro y login de usuarios
- Visualización y edición de perfil
- Subida de foto de perfil (campo `file`, `multipart/form-data`)
- Dashboard con información extendida (CV, educación, experiencia, habilidades, portafolio)
- Menú de usuario con acceso rápido a perfil y logout
- UI moderna y responsiva

## Notas
- El backend debe estar corriendo y accesible en la URL configurada.
- Si tienes problemas con la subida de archivos, revisa que el backend acepte correctamente `multipart/form-data` y el campo `file`.

---
Desarrollado para fines educativos.
