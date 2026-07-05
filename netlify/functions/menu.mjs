import { getStore } from "@netlify/blobs";

const KEY = "menu.json";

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

function sanitizeKomposisi(komposisi) {
  if (!Array.isArray(komposisi)) return [];
  return komposisi.map((k) => ({
    bahanId: Number(k.bahanId),
    jumlah: k.jumlah === "" || k.jumlah === null || k.jumlah === undefined ? "" : Number(k.jumlah)
  }));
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
      const list = await readList();
      const item = {
        id: Date.now(),
        nama: body.nama ? String(body.nama) : "",
        porsi: Number(body.porsi) || 1,
        opex: Number(body.opex) || 0,
        hargaJual: body.hargaJual === "" || body.hargaJual === undefined ? "" : Number(body.hargaJual),
        komposisi: sanitizeKomposisi(body.komposisi)
      };
      list.push(item);
      await writeList(list);
      return json(item, 201);
    }

    if (method === "PUT" && id) {
      const body = await req.json();
      const list = await readList();
      const idx = list.findIndex((x) => x.id === id);
      if (idx === -1) return json({ error: "Menu tidak ditemukan" }, 404);
      list[idx] = {
        ...list[idx],
        nama: body.nama ? String(body.nama) : "",
        porsi: Number(body.porsi) || 1,
        opex: Number(body.opex) || 0,
        hargaJual: body.hargaJual === "" || body.hargaJual === undefined ? "" : Number(body.hargaJual),
        komposisi: sanitizeKomposisi(body.komposisi)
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
  path: ["/api/menu", "/api/menu/:id"]
};
