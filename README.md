# Solicitud de cotización: sistema fotovoltaico on-grid

Sitio para que los instaladores invitados envíen su oferta y la corrijan. Las ofertas son confidenciales: solo el administrador ve el comparativo.

- `/?c=CODIGO` antecedentes y formulario de oferta (para instaladores)
- `/#id=…&t=…` enlace privado de cada instalador para corregir su oferta
- `/#admin=TU_ADMIN_TOKEN` comparativo de todas las ofertas y respuestas completas (solo administrador) (contacto, RUT, licencia, referencias, documentos)
- `/api/offers` API (función serverless de Vercel)

## Publicar en Vercel

1. **Add New → Project → Import** este repositorio. Framework preset: **Other**.
2. En el proyecto: **Storage → Marketplace → Upstash (Redis) → Create / Connect**. Esto crea las variables `KV_REST_API_URL` y `KV_REST_API_TOKEN`. El plan gratuito alcanza.
3. **Settings → Environment Variables**:
   - `INVITE_CODE`: el código que darás a los instaladores (ej. `SOLAR-NOV26`).
   - `ADMIN_TOKEN`: una clave larga y secreta, solo para ti.
   - Opcional, aviso por correo con [Resend](https://resend.com): `RESEND_API_KEY` y `NOTIFY_EMAIL` (tu correo).
4. Redeploy.

## Seguridad

- No hay credenciales en el código: todo se lee de variables de entorno de Vercel.
- Los tokens de administrador y de edición van en el fragmento de la URL (`#...`), que el navegador no envía al servidor ni a los registros.
- Los tokens de edición se guardan como hash SHA-256 y se comparan en tiempo constante.
- Límite de 20 envíos por hora por IP y máximo de 50 ofertas.
- Cabeceras CSP estrictas, sin scripts inline, `noindex` y `no-referrer` (ver `vercel.json`).
- Los datos privados (contacto, RUT, licencia, referencias, documentos) solo se entregan con el token de administrador.

## Enviar a los instaladores

Comparte `https://TU-SITIO.vercel.app/?c=TU_INVITE_CODE`. Con ese enlace no tienen que escribir el código.
Al enviar, cada instalador recibe un enlace privado para editar su oferta.

## Personalizar

Edita `config.js` (fecha límite, comuna, empalme, contacto, consumo mensual) y `questions.js` (preguntas).
