# Publicar la interfaz estática de AsesFinIA

## Estado de esta versión

Este repositorio contiene solamente el frontend estático inicial. No tiene aún backend de IA ni conexión a Google Sheets.

## Hugging Face Spaces

1. En Hugging Face, selecciona **Create new Space**.
2. Nombre recomendado: `asesfinia` (si está disponible).
3. Selecciona **Static** como SDK/template.
4. La visibilidad del Space es una decisión distinta de la visibilidad de GitHub. El frontend no debe contener secretos; si el objetivo es una página pública, necesitarás que el Space sea accesible públicamente.
5. En el Space, abre **Files** y copia el contenido de `README.md` e `index.html` de este repositorio, creando/reemplazando esos archivos en el Space.
6. Espera a que el Space publique el sitio y abre su URL `https://<usuario>-asesfinia.hf.space` (la URL exacta será la que muestre Hugging Face).
7. Prueba la interfaz en computador y móvil.

## Integración Google Sites

1. Abre la página Asistente IA en el editor de Google Sites.
2. Selecciona **Insertar → Incorporar → Por URL**.
3. Pega la URL exacta del Space y confirma.
4. Ajusta el tamaño del bloque para que el chat quede utilizable en escritorio y móvil.
5. Publica inicialmente para pruebas y valida el acceso desde una ventana privada.

## Limitación importante

Static Space solo sirve HTML, CSS y JavaScript; no ejecuta FastAPI ni oculta claves de API. La interfaz actual funciona como demostración y avisa que no está conectada a IA. Para habilitar respuestas reales, hace falta un backend HTTPS separado con la clave del proveedor guardada como secreto de servidor. Google Sheets también debe conectarse desde el backend, nunca exponiendo una credencial en el navegador.
