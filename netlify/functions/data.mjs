import { getStore } from "@netlify/blobs";

const KEY = "shared";

// Endpoint: /api/data
// GET  -> ambil data bersama (JSON string, atau "" kalau belum ada)
// POST -> simpan data bersama (body = JSON string)
export default async (req) => {
  const store = getStore("moody-hpp");
  try {
    if (req.method === "GET") {
      const data = await store.get(KEY);
      return new Response(data ?? "", {
        status: 200,
        headers: { "content-type": "application/json", "cache-control": "no-store" },
      });
    }
    if (req.method === "POST") {
      const body = await req.text();
      await store.set(KEY, body);
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }
    return new Response("Method Not Allowed", { status: 405 });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500,
      headers: { "content-type": "application/json" },
    });
  }
};

export const config = { path: "/api/data" };
