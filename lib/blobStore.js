async function call(body) {
  const secret = process.env.ORARIO_HUB_SECRET;
  if (!secret) throw new Error("ORARIO_HUB_SECRET non configurato");
  const upstream = await fetch("https://dashboard.pkmn.space/api/orario-store", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${secret}`,
    },
    body: JSON.stringify(body),
  });
  const payload = await upstream.json().catch(() => ({ error: "risposta non valida" }));
  if (!upstream.ok) throw new Error(payload.error || "store orario");
  return payload;
}

export async function loadJson(path) {
  const payload = await call({ action: "load", path });
  return payload.data ?? null;
}

export async function saveJson(path, data) {
  await call({ action: "save", path, data });
}
