module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const key = process.env.AIMFLASH_API_KEY;
  if (!key) return res.status(500).json({ error: "GEMINI_API_KEY belum diatur" });

  const { system = "", messages = [] } = req.body || {};

  const contents = messages.slice(-12).map(m => {
    const parts = [];
    const mm = m.image && m.image.match(/^data:(.*?);base64,(.*)$/);
    if (mm) parts.push({ inline_data: { mime_type: mm[1], data: mm[2] } });
    parts.push({ text: m.content || "(gambar)" });
    return { role: m.role === "assistant" ? "model" : "user", parts };
  });

  const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents })
  });

  const d = await r.json();
  if (!r.ok) return res.status(r.status).json({ error: (d.error && d.error.message) || "Gagal" });

  const text = ((d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts) || [])
    .map(p => p.text || "").join("");
  res.status(200).json({ text });
};
