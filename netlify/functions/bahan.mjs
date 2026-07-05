import { getStore } from "@netlify/blobs";

const KEY = "bahan.json";

function store() {
  return getStore("moody-space-data");
}

async function readList() {
  const data = await store().get(KEY, { type: "json" });
  return Array.isArray(data) ? data : [];
}

async function writeList(list) {
  await store().setJSON(KEY, list);
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}

export default async (req, context) => {
  const method = req.method;
  const rawId = context.params && context.params.id;
  const id = rawId ? Number(rawId) : null;

  try {
    if (method === "GET" && !id) {
      const list = await readList();
      return json(list);
    }

    if (method === "POST") {
      const body = await req.json();
      if (!body.nama || !body.satuan) {
        return json({ error: "Nama dan satuan wajib diisi" }, 400);
      }
      const list = await readList();
      const item = {
        id: Date.now(),
        nama: String(body.nama),
        satuan: String(body.satuan),
        isi: Number(body.isi) || 0,
        harga: Number(body.harga) || 0
      };
      list.push(item);
      await writeList(list);
      return json(item, 201);
    }

    if (method === "PUT" && id) {
      const body = await req.json();
      const list = await readList();
      const idx = list.findIndex((x) => x.id === id);
      if (idx === -1) return json({ error: "Bahan tidak ditemukan" }, 404);
      list[idx] = {
        ...list[idx],
        nama: String(body.nama),
        satuan: String(body.satuan),
        isi: Number(body.isi) || 0,
        harga: Number(body.harga) || 0
      };
      await writeList(list);
      return json(list[idx]);
    }

    if (method === "DELETE" && id) {
      const list = await readList();
      const filtered = list.filter((x) => x.id !== id);
      await writeList(filtered);
      return new Response(null, { status: 204 });
    }

    return json({ error: "Method not allowed" }, 405);
  } catch (err) {
    return json({ error: String(err && err.message ? err.message : err) }, 500);
  }
};

export const config = {
  path: ["/api/bahan", "/api/bahan/:id"]
};
