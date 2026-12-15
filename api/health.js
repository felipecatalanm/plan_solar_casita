import { ping } from "./_lib.js";

// Estado del sistema. La llama Vercel Cron una vez al día para que la base de datos
// gratuita de Upstash no se archive por inactividad. No expone datos ni secretos.
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  let db = "ok";
  try { if ((await ping()) !== "PONG") db = "error"; }
  catch (e) { db = e.message === "Base de datos no configurada" ? "sin configurar" : "error"; }
  return res.status(200).json({ app: "ok", db, at: new Date().toISOString() });
}
