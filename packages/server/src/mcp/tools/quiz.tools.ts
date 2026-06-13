import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import * as QuizService from "../../modules/quiz/quiz.service.js";

export function registerQuizTools(server: McpServer): void {
  server.registerTool(
    "create_quiz_with_questions",
    {
      description:
        "Create a new quiz owned by the authenticated user. " +
        "Provide a title, optional description, and all questions upfront — each with at least 2 options and at least one marked correct. " +
        "Returns the created quiz object with its assigned ID and saved questions. Requires authentication.",
      inputSchema: z.object({
        title: z.string().default("Untitled quiz").describe("Title of the quiz"),
        description: z.string().optional().describe("Optional description of the quiz"),
        questions: z
          .array(
            z.object({
              title: z.string().min(1).describe("Question text"),
              options: z
                .array(
                  z.object({
                    text: z.string().min(1).describe("Option text"),
                    correct: z.boolean().describe("Whether this option is correct"),
                  }),
                )
                .min(2)
                .describe("Answer options (at least 2; at least one must be correct)"),
            }),
          )
          .min(1)
          .describe("List of questions"),
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
      },
    },
    async ({ title, description, questions }, extra) => {
      const userId = extra.authInfo!.extra!.userId! as string;

      if (!userId) {
        return {
          isError: true,
          content: [{ type: "text" as const, text: "Authentication required" }],
        };
      }
      try {
        const quiz = await QuizService.createQuiz(userId, { title, description });
        const questionDTOs = questions.map((q) => ({
          title: q.title,
          payload: {
            options: q.options.map((o) => ({
              id: crypto.randomUUID(),
              text: o.text,
              correct: o.correct,
            })),
          },
        }));
        const savedQuestions = await QuizService.saveQuestions(quiz.id, userId, questionDTOs);
        return {
          content: [
            { type: "text" as const, text: JSON.stringify({ ...quiz, questions: savedQuestions }) },
          ],
        };
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to create quiz";
        return { isError: true, content: [{ type: "text" as const, text: message }] };
      }
    },
  );
}
