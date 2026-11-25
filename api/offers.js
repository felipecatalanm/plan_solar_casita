import { checkInvite, isAdmin, clean, publicView, listOffers, createOffer, updateOffer, authOffer, rateLimit, notify, deleteOffer } from "./_lib.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  try {
    const invite = req.headers["x-invite"];
    const admin = isAdmin(req.headers["x-admin"]);

    if (req.method === "GET") {
      const { id } = req.query || {};
      const editToken = req.headers["x-edit-token"];
      if (id && editToken) {
        const offer = await authOffer(id, editToken);
        return res.status(200).json({ offer: publicView(offer, true) });
      }
      if (!admin) return res.status(403).json({ error: "No autorizado" });
      const offers = (await listOffers()).map(o => publicView(o, admin));
      offers.sort((a, b) => Number(a.data.precio_contado || Infinity) - Number(b.data.precio_contado || Infinity));
      return res.status(200).json({ offers, admin });
    }

    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});

    if (req.method === "POST") {
      checkInvite(invite);
      await rateLimit(req);
      const { offer, token } = await createOffer(clean(body.data));
      await notify("new", offer);
      return res.status(201).json({ id: offer.id, token });
    }

    if (req.method === "PUT") {
      await authOffer(body.id, req.headers["x-edit-token"]);
      await rateLimit(req);
      const offer = await updateOffer(body.id, req.headers["x-edit-token"], clean(body.data));
      await notify("update", offer);
      return res.status(200).json({ id: offer.id, revisions: offer.history.length });
    }

    if (req.method === "DELETE") {
      if (!admin) return res.status(403).json({ error: "No autorizado" });
      await deleteOffer((req.query || {}).id);
      return res.status(200).json({ ok: true });
    }

    res.setHeader("Allow", "GET, POST, PUT, DELETE");
    return res.status(405).json({ error: "Método no permitido" });
  } catch (e) {
    const status = e.status || (e instanceof SyntaxError ? 400 : 500);
    if (status === 500 && !e.status) console.error(e);
    return res.status(status).json({ error: e.status ? e.message : "Error interno" });
  }
}
