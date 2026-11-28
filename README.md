---
title: AsesFinIA
emoji: 💬
colorFrom: blue
colorTo: indigo
sdk: docker
app_port: 7860
pinned: false
---

# AsesFinIA — Asistente IA

Asistente virtual de AsesFin con backend FastAPI y respuestas mediante OpenRouter.

## Estado

La aplicación usa FastAPI dentro de un Docker Space. La clave OPENROUTER_API_KEY debe configurarse como secreto en Settings del Space. Nunca la añadas al repositorio ni al frontend.

## Próximos pasos

- Interfaz del chat: `index.html`.
- Backend seguro: `app.py`.
- Modelo: `openrouter/free` (solo modelos gratuitos, sujeto a límites y disponibilidad).
- Configurar Google Sheets mediante credenciales de servidor.
- Probar el iframe dentro de Google Sites antes de publicarlo.
