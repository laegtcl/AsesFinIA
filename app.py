import os
import time
from collections import defaultdict, deque
from pathlib import Path

import httpx
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

BASE_DIR = Path(__file__).resolve().parent
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY", "")
OPENROUTER_MODEL = os.getenv("OPENROUTER_MODEL", "openrouter/free")
OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"

app = FastAPI(title="AsesFinIA API", version="0.1.0")
requests_by_ip = defaultdict(deque)
WINDOW_SECONDS = 60
MAX_REQUESTS_PER_MINUTE = 8

SYSTEM_PROMPT = """Eres AsesFinIA, asistente virtual de AsesFin en Chile.
Responde en español claro, amable y conciso.
Ayuda con consultas generales sobre servicios financieros y explica conceptos educativos.
No inventes servicios, comisiones, rentabilidades, direcciones, teléfonos ni datos corporativos que no estén en el contexto.
Si preguntan por información específica de AsesFin que no conoces, indícalo y ofrece contactar a un ejecutivo.
No entregues recomendaciones personalizadas de compra o venta de activos, promesas de rentabilidad ni garantías.
Aclara cuando corresponda que la información es educativa y no constituye asesoría financiera personalizada.
Nunca solicites contraseñas, claves, datos bancarios ni información financiera sensible.
No afirmes que puedes registrar un contacto ni que has contactado a un ejecutivo, porque esa función aún no está habilitada.
"""

class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    history: list[dict] = Field(default_factory=list, max_length=12)

@app.get("/")
async def index():
    return FileResponse(BASE_DIR / "index.html")

@app.get("/health")
async def health():
    return {"status": "ok", "model_configured": bool(OPENROUTER_API_KEY)}

@app.post("/api/chat")
async def chat(payload: ChatRequest, request: Request):
    if not OPENROUTER_API_KEY:
        raise HTTPException(status_code=503, detail="El servicio de IA aún no está configurado.")
    client_ip = request.client.host if request.client else "unknown"
    now = time.time()
    history_times = requests_by_ip[client_ip]
    while history_times and now - history_times[0] > WINDOW_SECONDS:
        history_times.popleft()
    if len(history_times) >= MAX_REQUESTS_PER_MINUTE:
        raise HTTPException(status_code=429, detail="Se alcanzó el límite temporal de consultas. Espera un minuto.")
    history_times.append(now)

    messages = [{"role": "system", "content": SYSTEM_PROMPT}]
    for item in payload.history[-10:]:
        role = item.get("role")
        content = item.get("content")
        if role in ("user", "assistant") and isinstance(content, str) and content.strip():
            messages.append({"role": role, "content": content[:2000]})
    messages.append({"role": "user", "content": payload.message.strip()})

    headers = {
        "Authorization": f"Bearer {OPENROUTER_API_KEY}",
        "Content-Type": "application/json",
        "X-Title": "AsesFinIA",
    }
    body = {
        "model": OPENROUTER_MODEL,
        "messages": messages,
        "temperature": 0.4,
        "max_tokens": 700,
    }
    try:
        async with httpx.AsyncClient(timeout=45.0) as client:
            response = await client.post(OPENROUTER_URL, headers=headers, json=body)
        if response.status_code == 429:
            raise HTTPException(status_code=429, detail="La cuota gratuita de IA está temporalmente limitada. Inténtalo más tarde.")
        response.raise_for_status()
        data = response.json()
        answer = data["choices"][0]["message"]["content"]
        if not isinstance(answer, str) or not answer.strip():
            raise ValueError("Respuesta vacía")
        return {"answer": answer.strip(), "model": data.get("model", OPENROUTER_MODEL)}
    except HTTPException:
        raise
    except httpx.HTTPStatusError as exc:
        print(f"OpenRouter HTTP error: {exc.response.status_code} {exc.response.text[:500]}")
        raise HTTPException(status_code=502, detail="El proveedor de IA no pudo completar la consulta. Inténtalo más tarde.")
    except (httpx.HTTPError, ValueError, KeyError, IndexError) as exc:
        print(f"OpenRouter request failed: {type(exc).__name__}: {exc}")
        raise HTTPException(status_code=502, detail="No se pudo obtener una respuesta de IA. Inténtalo más tarde.")
