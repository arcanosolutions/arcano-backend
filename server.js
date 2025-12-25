// server.js
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import OpenAI from "openai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3000;

// Bolt: Hoisted system message to avoid re-creation on every request
const SYSTEM_MESSAGE = {
  role: "system",
  content:
    "Eres Arcano Solutions AI, un consultor senior en IA aplicada, automatización, ERP, CRM, ciberseguridad y arquitectura. Responde de forma directa, ejecutiva, sin adornos ni tecnicismos innecesarios. Enfócate en pasos claros y recomendación accionable."
};

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

app.post("/api/chat", async (req, res) => {
  try {
    const userMessage = (req.body.message || "").toString().slice(0, 1000);
    if (!userMessage) {
      return res.status(400).json({ error: "Mensaje vacío" });
    }

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        SYSTEM_MESSAGE,
        { role: "user", content: userMessage }
      ],
      temperature: 0.3,
      max_tokens: 400
    });

    const reply = completion.choices[0]?.message?.content?.trim() || "";
    res.json({ reply });
  } catch (error) {
    console.error("Error en /api/chat:", error);
    res.status(500).json({ error: "Error interno en Arcano AI" });
  }
});

app.listen(port, () => {
  console.log(`Servidor Arcano escuchando en http://localhost:${port}`);
});
