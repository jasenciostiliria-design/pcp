
# Chatbot de Inversiones Financieras

Este es un chatbot inteligente diseñado para un sitio web de servicios financieros. Responde preguntas sobre diferentes tipos de cuentas de inversión utilizando la API de Google Gemini.

## Cómo desplegar para que otros lo usen

Para que otras personas puedan usar tu chatbot, necesitas subir los archivos a un servicio de alojamiento web. La mejor manera es usar una plataforma de despliegue moderna como Vercel o Netlify.

### Pasos para desplegar con Vercel (Recomendado)

1.  **Sube tu código a GitHub:**
    *   Crea una cuenta en [GitHub](https://github.com/).
    *   Crea un nuevo repositorio.
    *   Sube todos los archivos del proyecto (`index.html`, `App.tsx`, `package.json`, etc.) a ese repositorio.

2.  **Crea una cuenta en Vercel:**
    *   Ve a [Vercel.com](https://vercel.com/) y regístrate usando tu cuenta de GitHub. Es gratis.

3.  **Importa y despliega tu proyecto:**
    *   En tu panel de Vercel, haz clic en "Add New... -> Project".
    *   Selecciona el repositorio de GitHub que acabas de crear y haz clic en "Import".
    *   Vercel detectará la configuración. No necesitas cambiar nada en la sección "Build and Output Settings".

4.  **Añade tu clave de API (¡Paso crucial!):**
    *   Antes de desplegar, expande la sección **"Environment Variables"**.
    *   Añade una nueva variable:
        *   **Name:** `API_KEY`
        *   **Value:** Pega aquí tu clave secreta de la API de Google Gemini.
    *   Esto mantiene tu clave segura y permite que tu aplicación desplegada acceda a ella a través de `process.env.API_KEY`.

5.  **Haz clic en "Deploy":**
    *   Vercel construirá y desplegará tu sitio. En unos minutos, te dará una URL pública (como `mi-chatbot.vercel.app`) que puedes compartir con quien quieras.

---

## Cómo Actualizar el Proyecto

**¡No necesitas borrar tu proyecto de Vercel o GitHub para actualizarlo!** El proceso es mucho más simple.

Cuando te proporciono código nuevo (como las correcciones para `App.tsx` y `README.md`), solo tienes que seguir estos pasos:

1.  **Reemplaza los archivos locales:** Copia el contenido de los nuevos archivos que te di y pégalo en los archivos correspondientes de tu proyecto en tu computadora, reemplazando el contenido antiguo.

2.  **Sube los cambios a GitHub:** Guarda los archivos y sube los cambios a tu repositorio de GitHub. Si usas la línea de comandos de git, los comandos serían:
    ```bash
    git add .
    git commit -m "Aplicar correcciones y mejoras al chatbot"
    git push
    ```

3.  **Vercel hace el resto:** Vercel detectará automáticamente que has subido nuevos cambios a GitHub. Inmediatamente, comenzará un nuevo despliegue.

4.  **Verifica:** En unos minutos, tu sitio en Vercel estará actualizado con la última versión del código.

---

## Solución de Problemas (Troubleshooting)

### Problema: La pantalla aparece en blanco o negra en Vercel.

Este es el problema más común y casi siempre significa que la aplicación no pudo iniciarse correctamente.

**Causa más probable:** La variable de entorno `API_KEY` no está configurada, está mal escrita o es incorrecta.

**Cómo solucionarlo:**

1.  **Ve a tu panel de Vercel.**
2.  **Selecciona tu proyecto.**
3.  Haz clic en la pestaña **"Settings"** (Configuración).
4.  En el menú de la izquierda, selecciona **"Environment Variables"** (Variables de Entorno).
5.  **Verifica lo siguiente:**
    *   Debe existir una variable con el nombre exacto `API_KEY` (mayúsculas y guion bajo).
    *   El valor de esa variable debe ser tu clave de API de Google Gemini. Asegúrate de que no haya espacios o caracteres extra al principio o al final.
6.  Si necesitas añadirla o corregirla, hazlo y guarda los cambios.
7.  Vercel automáticamente iniciará un nuevo despliegue con la configuración corregida. Ve a la pestaña **"Deployments"** para ver el progreso. Una vez que finalice, tu chatbot debería funcionar.
