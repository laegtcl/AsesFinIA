# Configuración de captación de contactos con Google Sheets

Este flujo registra solicitudes del formulario de AsesFinIA en una pestaña llamada `Prospectos AsesFinIA`. No se debe confirmar una solicitud hasta que Google Apps Script devuelva `{"status":"ok"}`.

## 1. Preparar Google Apps Script

1. Abre la hoja de cálculo de destino con una cuenta autorizada.
2. En Google Sheets, abre **Extensiones → Apps Script** (o crea un proyecto en https://script.google.com/ y usa el ID de la hoja).
3. Copia el contenido de [`google-apps-script/Code.gs`](../google-apps-script/Code.gs) en el editor y guarda.
4. En **Configuración del proyecto → Propiedades del script**, agrega:
   - `SPREADSHEET_ID`: ID de la hoja de cálculo de destino.
   - `WEBHOOK_TOKEN`: una cadena aleatoria larga, única y privada (mínimo recomendado 32 bytes aleatorios).
5. En **Implementar → Nueva implementación → Aplicación web**, selecciona ejecutar como tu cuenta. Para que el Worker pueda invocarla sin iniciar sesión de Google, selecciona el acceso permitido por tu organización para solicitudes externas (si la política permite acceso público, “Cualquier persona”). La validación del token es obligatoria.
6. Implementa y copia la URL de la aplicación web terminada en `/exec`. No la publiques en el frontend ni en un repositorio.

## 2. Configurar Cloudflare Worker

En la configuración del Worker de API, agrega estas variables/secrets:

- `GOOGLE_SHEETS_WEBHOOK_URL`: URL de la aplicación web de Apps Script terminada en `/exec`. Guárdala como secret si está disponible.
- `GOOGLE_SHEETS_WEBHOOK_TOKEN`: el mismo valor que `WEBHOOK_TOKEN` en las propiedades del script; guárdalo como **secret**.

Después, publica el Worker con el contenido actualizado de `worker.js`. Conserva `OPENROUTER_API_KEY` y `ALLOWED_ORIGINS`; no los reemplaces.

## 3. Publicar y verificar

1. Publica la versión actualizada de `index.html` en el hosting estático.
2. Abre el sitio y selecciona **Hablar con un ejecutivo**.
3. Antes de una prueba real, confirma que tienes autorización para recopilar los datos y que existe una política de privacidad adecuada.
4. Envía una solicitud de prueba con datos de prueba y consentimiento explícito.
5. Verifica que aparezca una única fila en la pestaña `Prospectos AsesFinIA` y que la interfaz confirme el envío solo después de guardarse correctamente.

## Datos recopilados

Nombre, correo, teléfono opcional, servicio de interés, rango aproximado de patrimonio disponible para invertir (CLP, opcional), preferencia de contacto, marca de consentimiento y versión del texto de consentimiento. No se recopilan montos exactos ni datos bancarios.

## Seguridad y privacidad

- Nunca incluyas el token ni la URL privada del webhook en `index.html`.
- Limita los permisos de la hoja a personal autorizado.
- No uses la información para fines distintos a los informados al usuario.
- La implementación actual valida campos y consentimiento, pero antes de abrir el formulario al público conviene añadir protección anti-spam/rate limiting y revisar el texto de privacidad con el responsable correspondiente.
- No hagas pruebas con datos personales reales hasta que la configuración y los permisos estén verificados.
