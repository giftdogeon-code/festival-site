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

const SEED_DATA = [
  {
    id: 1,
    title: "라이브 공연",
    description: "국내외 아티스트가 함께하는 화려한 라이브 무대를 만나보세요.",
    date: "8월 15일",
    image: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=600",
  },
  {
    id: 2,
    title: "푸드 마켓",
    description: "다양한 길거리 음식과 수제 맥주로 입맛을 즐겁게 채워보세요.",
    date: "8월 15-17일",
    image: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600",
  },
  {
    id: 3,
    title: "체험 부스",
    description: "가족과 함께 즐길 수 있는 다양한 체험 프로그램이 준비되어 있습니다.",
    date: "8월 16일",
    image: "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=600",
  },
];

async function readData() {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    return JSON.parse(raw);
  } catch {
    await writeData(SEED_DATA);
    return SEED_DATA;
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
