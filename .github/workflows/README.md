# GitHub Actions: sincronización Hugging Face

El workflow sincroniza el repositorio con el Space Docker dedicado a AsesFinIA.

En **Settings → Secrets and variables → Actions** configura:
- Repository secret `HF_TOKEN`: token Hugging Face con permiso de escritura al Space destino.
- El identificador del Space está definido en el workflow como `laegtcl/asesfinIA`; no se requiere `HF_SPACE_ID`.

En **Hugging Face → Space → Settings → Variables and secrets**, agrega el secreto:
- `OPENROUTER_API_KEY`: clave API de OpenRouter. No la guardes en GitHub, en archivos versionados ni en el frontend.

Opcionalmente, agrega una variable `OPENROUTER_MODEL` con valor `openrouter/free`. Ese enrutador selecciona modelos gratuitos disponibles; el servicio está sujeto a límites, disponibilidad y políticas del proveedor.

No guardes tokens ni claves API dentro de archivos versionados. El workflow puede reflejar eliminaciones; usa un Space dedicado a AsesFinIA.
