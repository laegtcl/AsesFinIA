---
title: AsesFinIA
emoji: 💬
colorFrom: blue
colorTo: indigo
sdk: static
pinned: false
---

# AsesFinIA — Asistente IA de AsesFin

Prototipo de chatbot para responder consultas generales sobre servicios financieros de Ossa Señoret Inversiones y derivar solicitudes comerciales a un formulario de contacto.

## Objetivo y alcance

- Entregar orientación educativa general sobre acciones chilenas, acciones estadounidenses, criptomonedas, dólar y seguros.
- Explicar conceptos y riesgos sin emitir recomendaciones personalizadas de compra o venta.
- Derivar solicitudes comerciales a un formulario con consentimiento explícito.
- Registrar las solicitudes en Google Sheets mediante un backend; nunca desde el navegador con credenciales expuestas.

## Arquitectura

1. **Frontend estático:** `index.html`, HTML/CSS/JavaScript, alojado en Hugging Face Spaces.
2. **API segura:** `worker.js`, desplegado por separado en Cloudflare Workers.
3. **Proveedor LLM:** OpenRouter, con la clave `OPENROUTER_API_KEY` almacenada como secreto del Worker. Modelo por defecto: `openrouter/free`, sujeto a disponibilidad y límites del proveedor.
4. **Captura de contactos:** endpoint `POST /api/contact` del Worker, que valida los campos y deriva el registro a Google Apps Script.
5. **Persistencia:** Google Sheets, pestaña `Prospectos AsesFinIA`. La URL del webhook y el token se guardan en la configuración del servidor, no en el frontend.

## Archivos clave

- `index.html`: interfaz del chat y formulario de contacto.
- `worker.js`: API de chat, control de origen (CORS), validación y puente de contactos.
- `google-apps-script/Code.gs`: validación del token y escritura de solicitudes en Sheets.
- `docs/CONTACTOS_GOOGLE_SHEETS.md`: pasos de configuración y verificación.

## Seguridad y límites

- No se debe publicar ninguna API key, token de webhook ni secreto en el frontend o en el repositorio.
- El chatbot no debe inventar comisiones, productos, rentabilidades, coberturas, datos corporativos ni canales de contacto.
- No entrega recomendaciones personalizadas ni garantiza resultados financieros.
- El formulario exige consentimiento explícito; el patrimonio se pregunta por rangos aproximados y es opcional.
- Antes de abrir el formulario al público, revisar la política de privacidad y añadir medidas anti-spam/rate limiting.
- Los modelos gratuitos pueden tener límites de cuota, latencia o disponibilidad.

## Despliegue

El sitio estático y el backend son despliegues separados. Un cambio en GitHub no implica que el Worker de Cloudflare ya se haya actualizado.

1. Publicar `index.html` en el Space estático.
2. Publicar `worker.js` en Cloudflare Workers, manteniendo los secretos existentes.
3. Verificar `GET /health` y probar una consulta de chat.
4. Probar el formulario con datos ficticios y consentimiento; comprobar una sola fila nueva en `Prospectos AsesFinIA`.
5. Registrar evidencia de las pruebas. No declarar el flujo operativo hasta confirmar tanto la respuesta del endpoint como la fila en Sheets.

## Pruebas recomendadas y evaluación

- Funcionales: preguntas frecuentes, respuestas en español, campos obligatorios, teléfono condicional, consentimiento, validación de correo y guardado del contacto.
- Seguridad: petición desde origen no autorizado, token incorrecto, payload inválido, ausencia de secretos y entradas que intenten inyectar fórmulas en la hoja.
- Calidad del chatbot: evaluar relevancia, fidelidad a información confirmada, utilidad y tasa de respuestas no sustentadas con un conjunto de preguntas etiquetadas.
- Métricas sugeridas: tasa de respuestas fieles, relevancia de respuesta, tasa de derivación correcta, éxito del registro, latencia, errores HTTP y costo por interacción. BLEU/BERTScore/Cosine o LLM-as-a-Judge se pueden usar como apoyo, pero requieren referencias o criterios de evaluación y revisión humana.

## Estado de validación

El código del repositorio incluye los componentes descritos. El estado de despliegue en producción y las pruebas extremo a extremo deben confirmarse con los pasos anteriores; la presencia del código por sí sola no prueba que las integraciones estén operativas.
