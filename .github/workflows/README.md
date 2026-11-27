# GitHub Actions: sincronización Hugging Face

Antes de ejecutar `Sync AsesFinIA to Hugging Face Static Space`, configura en **Settings → Secrets and variables → Actions**:

- Repository secret `HF_TOKEN`: un token de Hugging Face con permiso de escritura al Space destino.
- Repository variable `HF_SPACE_ID`: identificador completo del Space, por ejemplo `usuario/asesfinia`.

No guardes tokens ni claves API dentro de archivos versionados. El workflow sube el contenido del repositorio a Hugging Face y puede reflejar eliminaciones; usa un Space dedicado a AsesFinIA.
