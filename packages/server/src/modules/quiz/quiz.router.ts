import { Router } from "express";
import { getAuth } from "@clerk/express";
import { requireAuth } from "../../middleware/auth.js";
import * as QuizService from "./quiz.service.js";
import { CreateQuizSchema, SaveQuestionsSchema, UpdateQuizSchema } from "./quiz.schema.js";

export const quizRouter = Router();

// GET /api/quizzes
quizRouter.get("/", requireAuth, async (req, res, next) => {
  try {
    const { userId } = getAuth(req);
    res.json(await QuizService.listQuizzes(userId!));
  } catch (err) {
    next(err);
  }
});

// POST /api/quizzes
quizRouter.post("/", requireAuth, async (req, res, next) => {
  try {
    const { userId } = getAuth(req);
    const dto = CreateQuizSchema.parse(req.body ?? {});
    res.status(201).json(await QuizService.createQuiz(userId!, dto));
  } catch (err) {
    next(err);
  }
});

// GET /api/quizzes/:id
quizRouter.get("/:id", requireAuth, async (req, res, next) => {
  try {
    const { userId } = getAuth(req);
    res.json(await QuizService.getQuizById(req.params["id"] as string, userId!));
  } catch (err) {
    next(err);
  }
});

// PUT /api/quizzes/:id
quizRouter.put("/:id", requireAuth, async (req, res, next) => {
  try {
    const { userId } = getAuth(req);
    const dto = UpdateQuizSchema.parse(req.body ?? {});
    res.json(await QuizService.updateQuiz(req.params["id"] as string, userId!, dto));
  } catch (err) {
    next(err);
  }
});

// PUT /api/quizzes/:id/questions
quizRouter.put("/:id/questions", requireAuth, async (req, res, next) => {
  try {
    const { userId } = getAuth(req);
    const { questions } = SaveQuestionsSchema.parse(req.body ?? {});
    const questionList = await QuizService.saveQuestions(
      req.params["id"] as string,
      userId!,
      questions,
    );
    res.json({ questionList });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/quizzes/:id
quizRouter.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const { userId } = getAuth(req);
    await QuizService.deleteQuiz(req.params["id"] as string, userId!);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});
