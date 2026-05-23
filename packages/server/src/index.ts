// WIP
import "dotenv/config";
import express from "express";
import { clerkClient, clerkMiddleware } from "@clerk/express";
import { getAuth } from "@clerk/express";
import cors from "cors";
import {
  authServerMetadataHandlerClerk,
  mcpAuthClerk,
  protectedResourceHandlerClerk,
  streamableHttpHandler,
} from "@clerk/mcp-tools/express";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp";
// ─── API contract types ───────────────────────────────────────────────────────

type Visibility = "private" | "unlisted" | "public";

interface Quiz {
  id: number;
  title: string;
  questions: number;
  attempts: number;
  visibility: Visibility;
  showOthersAttempts: boolean;
  description: string;
  createdAt: string;
  lastEdited: string;
}

interface Option {
  id: string;
  text: string;
  correct: boolean;
}

interface Question {
  id: string;
  text: string;
  options: Option[];
}

interface QuizDetail extends Quiz {
  averageScorePct: number;
  recentAttempts: { correct: number; total: number }[];
  questionList: Question[];
}

interface SubmitAttemptPayload {
  picks: Record<string, string[]>;
}

const app = express();
const PORT = 3000;

// ─── In-memory data store ────────────────────────────────────────────────────

const questions: Record<number, Question[]> = {
  1: [
    {
      id: "q1",
      text: "What is the capital of Australia?",
      options: [
        { id: "o1", text: "Sydney", correct: false },
        { id: "o2", text: "Melbourne", correct: false },
        { id: "o3", text: "Canberra", correct: true },
        { id: "o4", text: "Perth", correct: false },
      ],
    },
    {
      id: "q2",
      text: "Which city is the capital of Brazil?",
      options: [
        { id: "o1", text: "Rio de Janeiro", correct: false },
        { id: "o2", text: "São Paulo", correct: false },
        { id: "o3", text: "Salvador", correct: false },
        { id: "o4", text: "Brasília", correct: true },
      ],
    },
    {
      id: "q3",
      text: "Pick the capital of Switzerland.",
      options: [
        { id: "o1", text: "Zürich", correct: false },
        { id: "o2", text: "Geneva", correct: false },
        { id: "o3", text: "Bern", correct: true },
        { id: "o4", text: "Basel", correct: false },
      ],
    },
    {
      id: "q4",
      text: "Which of these are capitals of South Africa? (Select all that apply)",
      options: [
        { id: "o1", text: "Cape Town", correct: true },
        { id: "o2", text: "Pretoria", correct: true },
        { id: "o3", text: "Bloemfontein", correct: true },
        { id: "o4", text: "Johannesburg", correct: false },
        { id: "o5", text: "Durban", correct: false },
      ],
    },
    {
      id: "q5",
      text: "What is the capital of Kazakhstan?",
      options: [
        { id: "o1", text: "Almaty", correct: false },
        { id: "o2", text: "Astana", correct: true },
        { id: "o3", text: "Shymkent", correct: false },
      ],
    },
    {
      id: "q6",
      text: "Capital of New Zealand?",
      options: [
        { id: "o1", text: "Auckland", correct: false },
        { id: "o2", text: "Wellington", correct: true },
        { id: "o3", text: "Christchurch", correct: false },
        { id: "o4", text: "Queenstown", correct: false },
      ],
    },
    {
      id: "q7",
      text: "Which city is the capital of Canada?",
      options: [
        { id: "o1", text: "Toronto", correct: false },
        { id: "o2", text: "Vancouver", correct: false },
        { id: "o3", text: "Ottawa", correct: true },
        { id: "o4", text: "Montreal", correct: false },
      ],
    },
  ],
};

type QuizRow = Omit<QuizDetail, "questionList">;

const quizzes: QuizRow[] = [
  {
    id: 1,
    title: "World Capitals",
    description:
      "Match countries to their capital cities. Covers all UN-recognized states.",
    questions: 25,
    attempts: 142,
    visibility: "unlisted",
    showOthersAttempts: true,
    averageScorePct: 73,
    recentAttempts: [
      { correct: 14, total: 20 }, { correct: 17, total: 20 }, { correct: 12, total: 20 }, { correct: 19, total: 20 },
      { correct: 15, total: 20 }, { correct: 11, total: 20 }, { correct: 18, total: 20 }, { correct: 16, total: 20 },
      { correct: 13, total: 20 }, { correct: 17, total: 20 }, { correct: 20, total: 20 }, { correct: 14, total: 20 },
      { correct: 12, total: 20 }, { correct: 16, total: 20 }, { correct: 18, total: 20 }, { correct: 15, total: 20 },
      { correct: 19, total: 20 }, { correct: 17, total: 20 },
    ],
    createdAt: "Apr 12, 2026",
    lastEdited: "2 days ago",
  },
  {
    id: 2,
    title: "JavaScript Fundamentals",
    description: "Core JS concepts: closures, prototypes, async/await.",
    questions: 40,
    attempts: 87,
    visibility: "public",
    showOthersAttempts: false,
    averageScorePct: 68,
    recentAttempts: [],
    createdAt: "Mar 5, 2026",
    lastEdited: "5 days ago",
  },
  {
    id: 3,
    title: "Cell Biology Basics",
    description: "Organelles, cell division, and membrane transport.",
    questions: 32,
    attempts: 54,
    visibility: "private",
    showOthersAttempts: false,
    averageScorePct: 61,
    recentAttempts: [],
    createdAt: "Feb 20, 2026",
    lastEdited: "1 week ago",
  },
  {
    id: 4,
    title: "90s Movie Trivia",
    description: "From Pulp Fiction to The Matrix.",
    questions: 20,
    attempts: 213,
    visibility: "public",
    showOthersAttempts: true,
    averageScorePct: 81,
    recentAttempts: [],
    createdAt: "Jan 15, 2026",
    lastEdited: "3 weeks ago",
  },
  {
    id: 5,
    title: "SQL Joins & Subqueries",
    description: "INNER, LEFT, RIGHT, FULL JOIN patterns with subquery examples.",
    questions: 18,
    attempts: 31,
    visibility: "unlisted",
    showOthersAttempts: false,
    averageScorePct: 55,
    recentAttempts: [],
    createdAt: "Jan 2, 2026",
    lastEdited: "1 month ago",
  },
  {
    id: 6,
    title: "European History 1900–1945",
    description: "WWI, WWII, and the interwar period.",
    questions: 45,
    attempts: 12,
    visibility: "private",
    showOthersAttempts: false,
    averageScorePct: 49,
    recentAttempts: [],
    createdAt: "Dec 10, 2025",
    lastEdited: "2 months ago",
  },
  {
    id: 7,
    title: "Periodic Table Elements",
    description: "Symbols, atomic numbers, and element groups.",
    questions: 30,
    attempts: 78,
    visibility: "public",
    showOthersAttempts: true,
    averageScorePct: 72,
    recentAttempts: [],
    createdAt: "Nov 28, 2025",
    lastEdited: "2 months ago",
  },
  {
    id: 8,
    title: "Onboarding: Security Training",
    description: "Phishing, password hygiene, and incident response basics.",
    questions: 15,
    attempts: 4,
    visibility: "unlisted",
    showOthersAttempts: true,
    averageScorePct: 88,
    recentAttempts: [],
    createdAt: "Nov 1, 2025",
    lastEdited: "3 months ago",
  },
  {
    id: 9,
    title: "Greek Mythology",
    description: "Gods, heroes, and epic tales from ancient Greece.",
    questions: 28,
    attempts: 96,
    visibility: "public",
    showOthersAttempts: false,
    averageScorePct: 77,
    recentAttempts: [],
    createdAt: "Oct 14, 2025",
    lastEdited: "4 months ago",
  },
  {
    id: 10,
    title: "React Hooks Deep Dive",
    description: "useState, useEffect, useReducer, custom hooks and patterns.",
    questions: 22,
    attempts: 41,
    visibility: "public",
    showOthersAttempts: false,
    averageScorePct: 64,
    recentAttempts: [],
    createdAt: "Sep 30, 2025",
    lastEdited: "4 months ago",
  },
  {
    id: 11,
    title: "NBA Champions 2000–2024",
    description: "Who won and who lost in each Finals series.",
    questions: 25,
    attempts: 158,
    visibility: "public",
    showOthersAttempts: true,
    averageScorePct: 82,
    recentAttempts: [],
    createdAt: "Sep 1, 2025",
    lastEdited: "5 months ago",
  },
  {
    id: 12,
    title: "Spanish Verb Conjugation",
    description: "Present, past, and future tenses for common irregular verbs.",
    questions: 50,
    attempts: 22,
    visibility: "private",
    showOthersAttempts: false,
    averageScorePct: 58,
    recentAttempts: [],
    createdAt: "Aug 20, 2025",
    lastEdited: "6 months ago",
  },
  {
    id: 13,
    title: "UX Heuristics",
    description: "Nielsen's 10 usability heuristics and real-world examples.",
    questions: 10,
    attempts: 67,
    visibility: "public",
    showOthersAttempts: true,
    averageScorePct: 79,
    recentAttempts: [],
    createdAt: "Aug 5, 2025",
    lastEdited: "6 months ago",
  },
  {
    id: 14,
    title: "Classical Composers",
    description: "Bach, Mozart, Beethoven, and beyond.",
    questions: 35,
    attempts: 19,
    visibility: "public",
    showOthersAttempts: false,
    averageScorePct: 65,
    recentAttempts: [],
    createdAt: "Jul 22, 2025",
    lastEdited: "7 months ago",
  },
  {
    id: 15,
    title: "Linear Algebra Pop Quiz",
    description: "Vectors, matrices, eigenvalues — the essentials.",
    questions: 12,
    attempts: 8,
    visibility: "private",
    showOthersAttempts: false,
    averageScorePct: 42,
    recentAttempts: [],
    createdAt: "Jul 1, 2025",
    lastEdited: "8 months ago",
  },
  {
    id: 16,
    title: "Coffee Brewing Methods",
    description: "Pour-over, espresso, AeroPress, and more.",
    questions: 14,
    attempts: 124,
    visibility: "public",
    showOthersAttempts: true,
    averageScorePct: 86,
    recentAttempts: [],
    createdAt: "Jun 15, 2025",
    lastEdited: "9 months ago",
  },
];

let nextId = quizzes.length + 1;

// ─── Helpers ─────────────────────────────────────────────────────────────────

function scoreQuestion(q: Question, picks: string[]): boolean {
  const correctIds = new Set(q.options.filter((o) => o.correct).map((o) => o.id));
  const pickedIds = new Set(picks);
  if (correctIds.size !== pickedIds.size) return false;
  for (const id of correctIds) if (!pickedIds.has(id)) return false;
  return true;
}

// ─── MCP Server factory ───────────────────────────────────────────────────────

function createServer() {
  const server = new McpServer({
    name: "test-server",
    version: "0.0.1",
  });

  server.registerTool(
    "get_clerk_user_data",
    { description: "Gets data about the Clerk user that authorized this request" },
    async (extra) => {
      return {
        content: [{ type: "text", text: JSON.stringify(extra) }],
      };
    },
  );

  return server;
}

// ─── Express app ─────────────────────────────────────────────────────────────

app.use(cors({ exposedHeaders: undefined }));
app.use(clerkMiddleware());
app.use(express.json());

// Public protected endpoint
app.get("/api/protected", async (req, res) => {
  const { userId, isAuthenticated } = getAuth(req);
  if (!isAuthenticated) return res.status(401).json({ error: "Unauthorized" });
  const user = await clerkClient.users.getUser(userId);
  return res.json({ user });
});

// ─── Quiz API ─────────────────────────────────────────────────────────────────

// GET /api/quizzes — list all quizzes (auth required)
app.get("/api/quizzes", (req, res) => {
  const { isAuthenticated } = getAuth(req);
  if (!isAuthenticated) return res.status(401).json({ error: "Unauthorized" });
  return res.json(
    quizzes.map(({ id, title, questions: qCount, attempts, visibility, lastEdited }) => ({
      id,
      title,
      questions: qCount,
      attempts,
      visibility,
      lastEdited,
    })),
  );
});

// POST /api/quizzes — create a new quiz (auth required)
app.post("/api/quizzes", (req, res) => {
  const { isAuthenticated } = getAuth(req);
  if (!isAuthenticated) return res.status(401).json({ error: "Unauthorized" });

  const { title = "Untitled quiz", description = "" } = req.body ?? {};
  const now = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  const newQuiz: QuizRow = {
    id: nextId++,
    title,
    description,
    questions: 0,
    attempts: 0,
    visibility: "private",
    showOthersAttempts: false,
    averageScorePct: 0,
    recentAttempts: [],
    createdAt: now,
    lastEdited: "just now",
  };

  quizzes.push(newQuiz);
  return res.status(201).json(newQuiz);
});

// GET /api/quizzes/:id — full quiz detail (auth required for own quizzes)
app.get("/api/quizzes/:id", (req, res) => {
  const { isAuthenticated } = getAuth(req);
  if (!isAuthenticated) return res.status(401).json({ error: "Unauthorized" });

  const id = parseInt(req.params.id, 10);
  const quiz = quizzes.find((q) => q.id === id);
  if (!quiz) return res.status(404).json({ error: "Not found" });

  const questionList = questions[id] ?? [];
  return res.json({ ...quiz, questionList });
});

// PUT /api/quizzes/:id — update metadata (auth required)
app.put("/api/quizzes/:id", (req, res) => {
  const { isAuthenticated } = getAuth(req);
  if (!isAuthenticated) return res.status(401).json({ error: "Unauthorized" });

  const id = parseInt(req.params.id, 10);
  const idx = quizzes.findIndex((q) => q.id === id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });

  const { title, description, visibility, showOthersAttempts } = req.body ?? {};
  const quiz = quizzes[idx];
  if (title !== undefined) quiz.title = title;
  if (description !== undefined) quiz.description = description;
  if (visibility !== undefined) quiz.visibility = visibility;
  if (showOthersAttempts !== undefined) quiz.showOthersAttempts = showOthersAttempts;
  quiz.lastEdited = "just now";

  return res.json({ ...quiz, questionList: questions[id] ?? [] });
});

// PUT /api/quizzes/:id/questions — save question list (auth required)
app.put("/api/quizzes/:id/questions", (req, res) => {
  const { isAuthenticated } = getAuth(req);
  if (!isAuthenticated) return res.status(401).json({ error: "Unauthorized" });

  const id = parseInt(req.params.id, 10);
  const idx = quizzes.findIndex((q) => q.id === id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });

  const questionList: Question[] = req.body?.questions ?? [];
  questions[id] = questionList;
  quizzes[idx].questions = questionList.length;
  quizzes[idx].lastEdited = "just now";

  return res.json({ questionList });
});

// DELETE /api/quizzes/:id — delete quiz (auth required)
app.delete("/api/quizzes/:id", (req, res) => {
  const { isAuthenticated } = getAuth(req);
  if (!isAuthenticated) return res.status(401).json({ error: "Unauthorized" });

  const id = parseInt(req.params.id, 10);
  const idx = quizzes.findIndex((q) => q.id === id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });

  quizzes.splice(idx, 1);
  delete questions[id];

  return res.status(204).send();
});

// POST /api/quizzes/:id/attempts — submit a take-quiz attempt (public for takers)
app.post("/api/quizzes/:id/attempts", (req, res) => {
  const id = parseInt(req.params.id, 10);
  const quiz = quizzes.find((q) => q.id === id);
  if (!quiz) return res.status(404).json({ error: "Not found" });

  const { picks } = (req.body ?? {}) as SubmitAttemptPayload;
  const questionList = questions[id] ?? [];

  let correct = 0;
  questionList.forEach((q) => {
    if (scoreQuestion(q, picks?.[q.id] ?? [])) correct++;
  });

  const total = questionList.length;
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;

  // Update attempt stats
  quiz.attempts += 1;
  quiz.recentAttempts = [
    ...quiz.recentAttempts.slice(-17),
    { correct, total },
  ];

  return res.json({ correct, total, pct });
});

// ─── MCP endpoints ────────────────────────────────────────────────────────────

app.get("/mcp", mcpAuthClerk, (req, res) => streamableHttpHandler(createServer())(req, res));
app.post("/mcp", mcpAuthClerk, (req, res) => streamableHttpHandler(createServer())(req, res));
app.get("/.well-known/oauth-protected-resource/mcp", protectedResourceHandlerClerk());
app.get("/.well-known/oauth-authorization-server", authServerMetadataHandlerClerk);

app.listen(PORT, async () => {
  console.log(`quizme server listening at http://localhost:${PORT}`);
});
