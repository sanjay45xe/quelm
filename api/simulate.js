export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { dilemma, system } = req.body || {};
  if (!dilemma || typeof dilemma !== "string") {
    return res.status(400).json({ error: "Missing dilemma" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Server is missing GEMINI_API_KEY. Add it in Vercel project settings." });
  }

  const model = "gemini-2.5-flash";

  try {
    const upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: `${system}\n\nDilemma: ${dilemma}` }],
            },
          ],
          generationConfig: {
            temperature: 0.9,
            responseMimeType: "application/json",
          },
        }),
      }
    );

    const data = await upstream.json();

    if (data.error) {
      return res.status(502).json({ error: data.error.message || "Upstream API error" });
    }

    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    if (!raw) {
      return res.status(502).json({ error: "Empty response from Gemini." });
    }

    const clean = raw.replace(/```json|```/g, "").trim();

    let parsed;
    try {
      parsed = JSON.parse(clean);
    } catch {
      return res.status(502).json({ error: "Model returned non-JSON output. Try again." });
    }

    return res.status(200).json(parsed);
  } catch (err) {
    return res.status(500).json({ error: err.message || "Simulation failed" });
  }
}