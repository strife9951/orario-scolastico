import { list } from "@vercel/blob";

export default async function handler(req, res) {
  const secret = process.env.ORARIO_EXPORT_SECRET;
  if (!secret || req.headers.authorization !== `Bearer ${secret}`) {
    return res.status(403).json({ error: "permesso" });
  }
  if (req.method !== "GET") return res.status(405).end();

  try {
    const items = [];
    let cursor;
    do {
      const page = await list({ cursor, limit: 200 });
      for (const blob of page.blobs) {
        const file = await fetch(blob.url);
        const text = await file.text();
        let data = null;
        try {
          data = JSON.parse(text);
        } catch {
          data = null;
        }
        items.push({
          pathname: blob.pathname,
          size: blob.size,
          json: data !== null,
          data,
        });
      }
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
    return res.status(200).json({ count: items.length, items });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
  }
}
