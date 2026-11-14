# Cotización abierta: sistema fotovoltaico on-grid

Sitio para que los instaladores invitados envíen su oferta, vean el comparativo con las demás y corrijan la suya.

- `/?c=CODIGO` página única: antecedentes, formulario de oferta y comparativo
- `/?id=…&t=…` enlace privado de cada instalador para corregir su oferta
- `/?admin=TU_ADMIN_TOKEN` vista de administrador, con datos privados (contacto, RUT, licencia, referencias, documentos)
- `/api/offers` API (función serverless de Vercel)

## Publicar en Vercel

1. **Add New → Project → Import** este repositorio. Framework preset: **Other**.
2. En el proyecto: **Storage → Marketplace → Upstash (Redis) → Create / Connect**. Esto crea las variables `KV_REST_API_URL` y `KV_REST_API_TOKEN`. El plan gratuito alcanza.
3. **Settings → Environment Variables**:
   - `INVITE_CODE`: el código que darás a los instaladores (ej. `SOLAR-NOV26`).
   - `ADMIN_TOKEN`: una clave larga y secreta, solo para ti.
4. Redeploy.

## Enviar a los instaladores

Comparte `https://TU-SITIO.vercel.app/?c=TU_INVITE_CODE`. Con ese enlace no tienen que escribir el código.
Al enviar, cada instalador recibe un enlace privado para editar su oferta.

## Personalizar

Edita `config.js` (fecha límite, comuna, empalme, contacto, consumo mensual) y `questions.js` (preguntas).
