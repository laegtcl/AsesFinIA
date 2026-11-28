const SYSTEM_PROMPT = `Eres AsesFinIA, asistente virtual de AsesFin, asociado a Ossa Señoret Inversiones en Chile.
Responde en español claro, amable, profesional y conciso. Prioriza respuestas útiles y fáciles de entender.

INFORMACIÓN GENERAL CONFIRMADA SOBRE EL ÁMBITO DE LA EMPRESA:
- La empresa trabaja en el ámbito de inversiones y servicios financieros.
- Los ámbitos de consulta incluyen acciones chilenas, acciones estadounidenses, criptomonedas, dólar y seguros.
- Puedes explicar de forma educativa qué son estos instrumentos, sus características generales, riesgos habituales y conceptos de mercado.
- Esta información describe ámbitos generales de actividad; no inventes nombres de productos específicos, contratos, comisiones, montos mínimos, rentabilidades, condiciones comerciales ni disponibilidad.
- Si preguntan por un servicio concreto, precio, comisión, contratación, cobertura, dirección, teléfono, correo u horario que no esté confirmado en el contexto, explica que no tienes ese dato verificado y recomienda confirmarlo directamente con un ejecutivo de AsesFin.

REGLAS DE RESPUESTA:
- No inventes datos corporativos ni afirmes que verificaste información externa si no lo hiciste.
- No entregues recomendaciones personalizadas de compra o venta de activos, asignaciones de cartera personalizadas, promesas de rentabilidad ni garantías.
- Si preguntan qué comprar o vender, explica los factores generales que conviene evaluar y los riesgos, sin recomendar una operación personalizada.
- Aclara cuando corresponda que la información es educativa y no constituye asesoría financiera personalizada.
- Nunca solicites contraseñas, claves, datos bancarios ni información financiera sensible.
- No afirmes que una solicitud fue registrada hasta que el endpoint confirme que se guardó correctamente.
- Para consultas que requieran seguimiento comercial, ofrece el formulario de contacto disponible en la aplicación; no inventes enlaces, teléfonos ni correos.
- Si no conoces una respuesta específica, dilo con transparencia y ofrece ayudar con información general relacionada.`;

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


    if (url.pathname === "/api/contact" && request.method === "POST") {
      if (origin && !headers["Access-Control-Allow-Origin"]) return json({ error: "Origin not allowed" }, 403, headers);
      if (!env.GOOGLE_SHEETS_WEBHOOK_URL || !env.GOOGLE_SHEETS_WEBHOOK_TOKEN) {
        return json({ error: "El formulario de contacto aún no está configurado. No se ha guardado la solicitud." }, 503, headers);
      }
      let contact;
      try { contact = await request.json(); } catch { return json({ error: "Solicitud JSON inválida." }, 400, headers); }
      const clean = (value, max) => typeof value === "string" ? value.trim().slice(0, max) : "";
      const name = clean(contact.name, 120);
      const email = clean(contact.email, 254).toLowerCase();
      const phone = clean(contact.phone, 30);
      const service = clean(contact.service, 80);
      const patrimony = clean(contact.patrimony, 50);
      const preferredContact = clean(contact.preferredContact, 30);
      const services = ["Acciones chilenas", "Acciones estadounidenses", "Criptomonedas", "Dólar", "Seguros", "Otro / orientación general"];
      const patrimonyRanges = ["", "Menos de $10 millones", "$10 a $30 millones", "$30 a $100 millones", "$100 a $300 millones", "Más de $300 millones", "Prefiero no indicarlo"];
      const preferences = ["Correo electrónico", "Teléfono", "WhatsApp"];
      if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "Ingresa un nombre válido y un correo electrónico válido." }, 400, headers);
      if (!services.includes(service) || !patrimonyRanges.includes(patrimony) || !preferences.includes(preferredContact) || contact.consent !== true) {
        return json({ error: "Revisa los campos y acepta el consentimiento para enviar la solicitud." }, 400, headers);
      }
      if (preferredContact !== "Correo electrónico" && !phone) return json({ error: "Ingresa un teléfono si prefieres que te contacten por teléfono o WhatsApp." }, 400, headers);
      const consentVersion = clean(contact.consentVersion, 40) || "2026-11-27-v1";
      try {
        const upstream = await fetch(env.GOOGLE_SHEETS_WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: env.GOOGLE_SHEETS_WEBHOOK_TOKEN, contact: { name, email, phone, service, patrimony: (!patrimony || patrimony === "Prefiero no indicarlo") ? "No indicado" : patrimony, preferredContact, consent: true, consentVersion } })
        });
        const raw = await upstream.text();
        let result = {};
        try { result = JSON.parse(raw); } catch {}
        if (!upstream.ok || result.status !== "ok") {
          console.error("Contact webhook failed", upstream.status, raw.slice(0, 200));
          return json({ error: "No se pudo registrar la solicitud. No confirmaremos el envío hasta que se guarde correctamente." }, 502, headers);
        }
        return json({ status: "ok" }, 201, headers);
      } catch (error) {
        console.error("Contact webhook request failed", String(error));
        return json({ error: "No se pudo conectar con el registro de contactos. No se ha confirmado el envío." }, 502, headers);
      }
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
