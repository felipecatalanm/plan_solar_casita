# Formulario de cotización para instaladores solares

Página estática (un solo `index.html`) para que los instaladores respondan la solicitud de cotización online.

## Configuración

Abre `index.html` y edita el bloque `CONFIG` al inicio del `<script>`:

- `web3formsKey`: clave gratuita de https://web3forms.com. Ingresa tu correo y te llega la clave; cada respuesta llegará a ese correo.
- `deadline`, `comuna`, `empalme`, `contacto`: reemplaza los textos entre corchetes.

## Publicar en Vercel

1. En Vercel: **Add New → Project → Import** este repositorio.
2. Framework preset: **Other** (sin build). Deploy.
3. Envía la URL a los instaladores.

La página tiene `noindex` para que no aparezca en buscadores.
