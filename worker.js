const SYSTEM_PROMPT = `Eres AsesFinIA, asistente virtual de AsesFin en Chile.
Responde en español claro, amable y conciso.
Ayuda con consultas generales sobre servicios financieros y explica conceptos educativos.
No inventes servicios, comisiones, rentabilidades, direcciones, teléfonos ni datos corporativos que no estén en el contexto.
Si preguntan por información específica de AsesFin que no conoces, indícalo y ofrece contactar a un ejecutivo.
No entregues recomendaciones personalizadas de compra o venta de activos, promesas de rentabilidad ni garantías.
Aclara cuando corresponda que la información es educativa y no constituye asesoría financiera personalizada.
Nunca solicites contraseñas, claves, datos bancarios ni información financiera sensible.
No afirmes que puedes registrar un contacto ni que has contactado a un ejecutivo; esa función aún no está habilitada.`;

function corsHeaders(origin, env) {
  const allowed = (env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const headers = {
    "Vary": "Origin",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400"
  };
  if (origin && allowed.includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}

function json(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...headers }
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const headers = corsHeaders(origin, env);
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      if (origin && !headers["Access-Control-Allow-Origin"]) {
        return new Response("Origin not allowed", { status: 403 });
      }
      return new Response(null, { status: 204, headers });
    }

    if (url.pathname === "/health" && request.method === "GET") {
      return json({ status: "ok", model_configured: Boolean(env.OPENROUTER_API_KEY) }, 200, headers);
    }

    if (url.pathname !== "/api/chat" || request.method !== "POST") {
      return json({ error: "Not found" }, 404, headers);
    }

    if (origin && !headers["Access-Control-Allow-Origin"]) {
      return json({ error: "Origin not allowed" }, 403, headers);
    }
    if (!env.OPENROUTER_API_KEY) {
      return json({ error: "El servicio de IA aún no está configurado." }, 503, headers);
    }

    let payload;
    try {
      payload = await request.json();
    } catch {
      return json({ error: "Solicitud JSON inválida." }, 400, headers);
    }

    const message = typeof payload.message === "string" ? payload.message.trim() : "";
    if (!message || message.length > 2000) {
      return json({ error: "La consulta debe tener entre 1 y 2000 caracteres." }, 400, headers);
    }

    const history = Array.isArray(payload.history) ? payload.history.slice(-10) : [];
    const messages = [{ role: "system", content: SYSTEM_PROMPT }];
    for (const item of history) {
      if (
        item &&
        ["user", "assistant"].includes(item.role) &&
        typeof item.content === "string" &&
        item.content.trim()
      ) {
        messages.push({ role: item.role, content: item.content.slice(0, 2000) });
      }
    }
    messages.push({ role: "user", content: message });

    try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://huggingface.co/spaces/laegtcl/asesfinIA",
          "X-Title": "AsesFinIA"
        },
        body: JSON.stringify({
          model: env.OPENROUTER_MODEL || "openrouter/free",
          messages,
          temperature: 0.4,
          max_tokens: 700
        })
      });

      if (response.status === 429) {
        return json({ error: "La cuota gratuita de IA está temporalmente limitada. Inténtalo más tarde." }, 429, headers);
      }
      if (!response.ok) {
        const detail = (await response.text()).slice(0, 400);
        console.error("OpenRouter error", response.status, detail);
        return json({ error: "El proveedor de IA no pudo completar la consulta. Inténtalo más tarde." }, 502, headers);
      }

      const data = await response.json();
      const answer = data?.choices?.[0]?.message?.content;
      if (typeof answer !== "string" || !answer.trim()) {
        return json({ error: "El proveedor no devolvió una respuesta válida." }, 502, headers);
      }
      return json({ answer: answer.trim(), model: data.model || env.OPENROUTER_MODEL || "openrouter/free" }, 200, headers);
    } catch (error) {
      console.error("OpenRouter request failed", String(error));
      return json({ error: "No se pudo conectar con el proveedor de IA. Inténtalo más tarde." }, 502, headers);
    }
  }
};
