# Publicar la interfaz estática de AsesFinIA

## Estado

Este repositorio contiene una interfaz web demostrativa. No tiene aún backend de IA ni conexión a Google Sheets.

## 1. Crear el Space

1. Abre https://huggingface.co/new-space
2. Selecciona un nombre como `asesfinia`, si está disponible.
3. En SDK/template selecciona **Static**.
4. Para integrarlo en Google Sites, el Space debe ofrecer una URL pública de la aplicación. No pongas claves ni datos sensibles en el frontend.
5. Crea el Space y copia su identificador completo, por ejemplo `tuusuario/asesfinia`.

## 2. Conectar GitHub con Hugging Face

Se ha añadido el workflow `.github/workflows/sync-huggingface.yml`. Al hacer push a `main`, GitHub Actions copiará los archivos del repositorio al Space.

En GitHub, dentro de **Settings → Secrets and variables → Actions**:

1. Añade un **Repository secret** llamado `HF_TOKEN`, con un token Hugging Face que tenga permiso de escritura SOLO en el Space de destino. No compartas el token en conversaciones ni lo guardes en el código.
2. Añade una **Repository variable** llamada `HF_SPACE_ID`, con el identificador completo del Space, como `tuusuario/asesfinia`.
3. Guarda ambos valores. Luego abre **Actions** y ejecuta `Sync AsesFinIA to Hugging Face Static Space` con **Run workflow** para la primera sincronización.

La acción oficial refleja las eliminaciones de archivos en GitHub, por eso el Space de destino debe ser dedicado exclusivamente a esta aplicación.

## 3. Comprobar el despliegue

Cuando el workflow termine correctamente, abre la URL del Space que proporciona Hugging Face y comprueba el chat en escritorio y móvil. Luego intégralo en Google Sites con **Insertar → Incorporar → Por URL**.

## Limitación de la fase estática

Un Static Space sirve HTML/CSS/JavaScript. No ejecuta FastAPI ni debe contener la clave del proveedor de IA. El chat seguirá en modo demostración hasta que se despliegue un backend HTTPS independiente. La conexión con Google Sheets y el registro de leads deben hacerse desde ese backend usando credenciales de servidor.
