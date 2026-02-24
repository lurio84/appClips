# AppClips 🎬

¡Bienvenido a AppClips! Una plataforma privada, alojada en tu propio servidor (self-hosted), para que tú y tus amigos podáis guardar y compartir vuestros mejores momentos de *gaming* (optimizada para clips de Nvidia Shadowplay u OBS).

## Características Principales 🚀
- **Diseño Premium:** Interfaz oscura, elegante, con estilo "glassmorphism" y muy fluida.
- **Autenticación Segura (Invite-Only):** Sin registros públicos. Solo el administrador puede crear cuentas para los amigos.
- **Compresión Integrada:** Utiliza FFmpeg en el *backend* para convertir pesados vídeos de local de PC a formato H.264 optimizado para la web, generando además miniaturas automáticamente.
- **Gestión Propia:** Cada usuario ve quién subió qué, y puede borrar exclusivamente sus propios vídeos.
- **Ligero:** Desarrollado con Next.js y base de datos SQLite. Todo se empaqueta en un simple contenedor de Docker.

---

## 🛠️ Guía de Despliegue para el Servidor (Ubuntu / Home Server)

Esta guía es para el administrador del servidor (o tu amigo que te va a ayudar a alojarlo). 

### Requisitos Previos
El servidor debe tener instalados:
1. [Docker](https://docs.docker.com/engine/install/)
2. [Docker Compose](https://docs.docker.com/compose/install/)
3. Git (para clonar/traer este código al servidor)

### Paso a Paso para Desplegar 🚀

**1. Clonar o copiar los archivos al servidor**
Asegúrate de llevar toda la carpeta del proyecto `appClips` a tu máquina Ubuntu (ej: `/opt/appclips` o `~/appclips`).

**2. Iniciar el Contenedor**
Abre una terminal en el servidor, navega a la carpeta del proyecto y ejecuta:
```bash
docker-compose up -d --build
```
*Esto descargará un entorno de Node.js, instalará FFmpeg internamente y levantará todo el servicio en el puerto `3000`.*

**3. (La Primera Vez) Configurar la Base de Datos y Semilla**
Es necesario crear la estructura inicial y el primer usuario Administrador. Con el contenedor corriendo, ejecuta estos comandos en tu servidor:
```bash
docker-compose exec appclips npx prisma db push
docker-compose exec appclips npx tsx prisma/seed.ts
```
> **¡Atención!** El script `seed` creará un usuario administrador por defecto con las siguientes credenciales:
> - **Usuario:** `admin`
> - **Contraseña:** `admin123` 
> *(Recuerda que una vez ingreses, puedes cambiar contraseñas desde la base de datos o manejarlas mediante la UI en el futuro)*

**4. ¡Acceder!**
Si tu servidor Ubuntu tiene la IP local `192.168.1.100`, dile a tus amigos que, estando en la misma red (o si has abierto el puerto en el router / configurado un túnel como Cloudflare Tunnels o Tailscale para acceso remoto), entren en sus navegadores a:
`http://192.168.1.100:3000`

---

## 💾 Backups y Seguridad de Datos

Todos los vídeos locales, pesando gigabytes, junto a la pequeña base de datos SQLite están expuestos en los *volúmenes* y mapeados a la carpeta de tu servidor.

- Los vídeos se guardan en la carpeta física de tu servidor `public/clips/`.
- La base de datos está en `prisma/dev.db`.

Para proteger todo, el proyecto incluye un script `backup.sh`. 
Puedes configurar una tarea cron en Ubuntu para ejecutarlo a diario:
1. Dale permisos de ejecución: `chmod +x backup.sh`
2. Ejecútalo manualmente o mediante `crontab -e`:
   `0 3 * * * /ruta/a/tu/appclips/backup.sh` (Esto ejecutará un backup completo a las 3:00 AM cada noche).

---

## 💻 Entorno de Desarrollo Local (Windows / Mac)

Si solo quieres probar la app en tu ordenador actual o añadir código:

1. Instala las dependencias: `npm install`
2. Construye la DB y el Admin inicial: 
   ```bash
   npx prisma db push
   npx tsx prisma/seed.ts
   ```
3. Inicia el servidor de pruebas: `npm run dev`
4. Abre [http://localhost:3000](http://localhost:3000)
> *Nota: Para que funcione la compresión de vídeo en desarrollo local sin Docker, tu máquina física en Windows debe tener instalado FFmpeg en las variables de entorno.*
