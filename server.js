import express from "express";
import cors from "cors";
import { promises as fs } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, "data", "programs.json");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

async function readData() {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

async function writeData(data) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
}

app.get("/api/programs", async (req, res) => {
  const programs = await readData();
  res.json(programs);
});

app.get("/api/programs/:id", async (req, res) => {
  const programs = await readData();
  const item = programs.find((p) => p.id === Number(req.params.id));
  if (!item) return res.status(404).json({ error: "Not found" });
  res.json(item);
});

app.post("/api/programs", async (req, res) => {
  const programs = await readData();
  const { title, description, date, image } = req.body;
  if (!title) return res.status(400).json({ error: "title is required" });
  const newItem = {
    id: Date.now(),
    title,
    description: description || "",
    date: date || "",
    image: image || "",
  };
  programs.push(newItem);
  await writeData(programs);
  res.status(201).json(newItem);
});

app.put("/api/programs/:id", async (req, res) => {
  const programs = await readData();
  const idx = programs.findIndex((p) => p.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ error: "Not found" });
  const { title, description, date, image } = req.body;
  programs[idx] = {
    ...programs[idx],
    title: title ?? programs[idx].title,
    description: description ?? programs[idx].description,
    date: date ?? programs[idx].date,
    image: image ?? programs[idx].image,
  };
  await writeData(programs);
  res.json(programs[idx]);
});

app.delete("/api/programs/:id", async (req, res) => {
  const programs = await readData();
  const idx = programs.findIndex((p) => p.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ error: "Not found" });
  const [deleted] = programs.splice(idx, 1);
  await writeData(programs);
  res.json(deleted);
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
