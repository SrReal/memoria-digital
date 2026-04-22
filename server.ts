import express from "express";
import "dotenv/config";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";
import cors from "cors";
import bodyParser from "body-parser";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("vault.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS entries (
    id TEXT PRIMARY KEY,
    category TEXT,
    title TEXT,
    username TEXT,
    password TEXT,
    url TEXT,
    route TEXT,
    notes TEXT,
    iconName TEXT,
    iconColor TEXT,
    updatedAt INTEGER
  )
`);

const existingColumns: Array<{ name: string }> = db.prepare("PRAGMA table_info(entries)").all();
const hasRouteColumn = existingColumns.some((column) => column.name === "route");
if (!hasRouteColumn) {
  db.exec("ALTER TABLE entries ADD COLUMN route TEXT");
}

db.exec(`
  CREATE TABLE IF NOT EXISTS app_meta (
    key TEXT PRIMARY KEY,
    value TEXT
  )
`);

const getMetaStatement = db.prepare("SELECT value FROM app_meta WHERE key = ?");
const upsertMetaStatement = db.prepare(
  "INSERT INTO app_meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
);

function readLegacyNote(): string {
  const row = getMetaStatement.get("legacyNote") as { value?: string } | undefined;
  return typeof row?.value === "string" ? row.value : "";
}

function writeLegacyNote(note: string): void {
  upsertMetaStatement.run("legacyNote", note);
}

type PromptPayload = {
  system: string;
  user: string;
};

type ChatTurn = {
  role: "system" | "user" | "assistant";
  text: string;
  timestamp: number;
};

const chatSessions = new Map<string, ChatTurn[]>();

const modeloApi = (process.env.MODELO_API ?? "ollama").toLowerCase();
const modeloIA = process.env.MODELO;

async function generateWithOllama(payload: PromptPayload): Promise<string> {
  const baseUrl = (process.env.OLLAMA_API ?? "http://localhost:11434").replace(/\/$/, "");
  const response = await fetch(`${baseUrl}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: modeloIA ?? "gemma4:31b-cloud",
      prompt: `${payload.system}\n\n${payload.user}`,
      stream: false,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Error de Ollama (${response.status}): ${errorBody}`);
  }

  const data = (await response.json()) as {
    response?: string;
    results?: Array<{ text?: string }>;
  };

  const text = (data.response ?? data.results?.[0]?.text ?? "").trim();
  if (!text) {
    throw new Error("La respuesta de Ollama llegó vacía");
  }
  return text;
}

async function generateWithGroq(payload: PromptPayload): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("GROQ_API_KEY no está definido en el entorno");
  }

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: modeloIA ?? "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: payload.system },
        { role: "user", content: payload.user },
      ],
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Error de Groq (${response.status}): ${errorBody}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  const text = data.choices?.[0]?.message?.content?.trim();
  if (!text) {
    throw new Error("La respuesta de Groq llegó vacía");
  }
  return text;
}

async function generateAiResponse(payload: PromptPayload): Promise<string> {
  switch (modeloApi) {
    case "groq":
      return generateWithGroq(payload);
    case "ollama":
    default:
      return generateWithOllama(payload);
  }
}

async function startServer() {
  const app = express();
  const PORT = parseInt(process.env.PORT ?? "", 10) || 3000;

  app.use(cors());
  app.use(bodyParser.json());

  // API Routes
  app.get("/api/entries", (req, res) => {
    const entries = db.prepare("SELECT * FROM entries ORDER BY updatedAt DESC").all();
    res.json(entries);
  });

  app.get("/api/legacy-note", (req, res) => {
    try {
      const note = readLegacyNote();
      res.json({ note });
    } catch (error) {
      console.error("Legacy note read error:", error);
      res.status(500).json({ error: "No se pudo leer la nota de legado" });
    }
  });

  app.post("/api/legacy-note", (req, res) => {
    try {
      const { note } = req.body as { note?: string };
      const sanitized = typeof note === "string" ? note : "";
      writeLegacyNote(sanitized);
      res.json({ success: true, note: sanitized });
    } catch (error) {
      console.error("Legacy note write error:", error);
      res.status(500).json({ error: "No se pudo guardar la nota de legado" });
    }
  });

  app.post("/api/entries", (req, res) => {
    const { id, category, title, username, password, url, route, notes, iconName, iconColor, updatedAt } = req.body;
    const stmt = db.prepare(`
      INSERT INTO entries (id, category, title, username, password, url, route, notes, iconName, iconColor, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(id, category, title, username, password, url, route, notes, iconName, iconColor, updatedAt);
    res.status(201).json({ success: true });
  });

  app.put("/api/entries/:id", (req, res) => {
    const { id } = req.params;
    const { category, title, username, password, url, route, notes, iconName, iconColor, updatedAt } = req.body;
    const stmt = db.prepare(`
      UPDATE entries 
      SET category = ?, title = ?, username = ?, password = ?, url = ?, route = ?, notes = ?, iconName = ?, iconColor = ?, updatedAt = ?
      WHERE id = ?
    `);
    stmt.run(category, title, username, password, url, route, notes, iconName, iconColor, updatedAt, id);
    res.json({ success: true });
  });

  app.delete("/api/entries/:id", (req, res) => {
    const { id } = req.params;
    db.prepare("DELETE FROM entries WHERE id = ?").run(id);
    res.json({ success: true });
  });

  // AI Chat Route
  app.post("/api/chat", async (req, res) => {
    const { message, context, sessionId, language } = req.body as {
      message: string;
      context?: string;
      sessionId?: string;
      language?: "es" | "en";
    };

    if (!sessionId || typeof sessionId !== "string") {
      return res.status(400).json({ error: "sessionId es obligatorio" });
    }

    try {
      const isEnglish = language === "en";
      const systemPrompt = isEnglish
        ? `You are an expert assistant for the "Memory" project, a digital legacy manager. Your goal is to help the user understand how to use the app or resolve doubts about their saved accesses. You must always respond in English, with a kind, empathetic, and professional tone. Avoid revealing passwords directly unless there is an explicit request in the context and remember that the data is local and secure.`
        : `Eres un asistente experto en el proyecto "Memoria", un gestor de legado digital. Tu objetivo es ayudar al usuario a entender cómo usar la app o resolver dudas sobre sus accesos guardados. Debes responder siempre en español, con tono amable, empático y profesional. Evita revelar contraseñas directamente salvo petición explícita presente en el contexto y recuerda que los datos son locales y seguros.`;

      const turns = chatSessions.get(sessionId) ?? [];
      const contextPrompt = context || (isEnglish ? "No saved entries yet." : "No hay entradas guardadas todavía.");

      const historyStr = turns
        .map((turn) => {
          const prefix = isEnglish 
            ? (turn.role === "assistant" ? "Assistant" : turn.role === "user" ? "User" : "System")
            : (turn.role === "assistant" ? "Asistente" : turn.role === "user" ? "Usuario" : "Sistema");
          return `${prefix}: ${turn.text}`;
        })
        .join("\n");

      const userPrompt = isEnglish
        ? `USER CONTEXT (Saved entries):\n${contextPrompt}\n\nCONVERSATION HISTORY:\n${historyStr || "(no previous history)"}\n\nUSER QUESTION: ${message}`
        : `CONTEXTO DEL USUARIO (Entradas guardadas):\n${contextPrompt}\n\nHISTORIAL DE CONVERSACIÓN:\n${historyStr || "(sin historial previo)"}\n\nPREGUNTA DEL USUARIO: ${message}`;

      const text = await generateAiResponse({ system: systemPrompt, user: userPrompt });

      const now = Date.now();
      const updatedTurns: ChatTurn[] = [
        ...turns,
        { role: "user", text: message, timestamp: now },
        { role: "assistant", text, timestamp: now },
      ];

      chatSessions.set(sessionId, updatedTurns);

      res.json({ text, history: updatedTurns.map(({ role, text }) => ({ role, text })) });
    } catch (error) {
      console.error("AI Error:", error);
      res.status(500).json({ error: "Error al procesar la solicitud de IA" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
