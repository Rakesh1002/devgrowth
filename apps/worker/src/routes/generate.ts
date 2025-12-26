import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { eq, and } from "drizzle-orm";
import { nanoid } from "nanoid";
import type { Env } from "../types/env";
import { createDb } from "../lib/db";
import { authMiddleware, type AuthContext } from "../middleware/auth";
import { generations, projects, users } from "@devgrowth/db/schema";
import { GenerateContentSchema } from "@devgrowth/shared/schemas";
import type { ContentJobMessage, StrategyJobMessage } from "../types/queue";

const app = new Hono<{
  Bindings: Env;
  Variables: { auth: AuthContext };
}>();

// Apply auth middleware to all routes
app.use("*", authMiddleware);

/**
 * POST /api/generate - Create a new content generation job
 */
app.post("/", zValidator("json", GenerateContentSchema), async (c) => {
  const db = createDb(c.env);
  const auth = c.get("auth");
  const body = c.req.valid("json");

  // Verify project ownership
  const project = await db
    .select()
    .from(projects)
    .where(eq(projects.id, body.projectId))
    .get();

  if (!project) {
    return c.json(
      {
        success: false,
        error: "Project not found",
        code: "NOT_FOUND",
      },
      404
    );
  }

  if (project.userId !== auth.user.id) {
    return c.json(
      {
        success: false,
        error: "Access denied to this project",
        code: "FORBIDDEN",
      },
      403
    );
  }

  // Check user credits
  const user = await db
    .select()
    .from(users)
    .where(eq(users.id, auth.user.id))
    .get();

  if (!user || user.credits < 1) {
    return c.json(
      {
        success: false,
        error: "Insufficient credits",
        code: "INSUFFICIENT_CREDITS",
      },
      402
    );
  }

  // Create generation record
  const generationId = nanoid();

  const generation = await db
    .insert(generations)
    .values({
      id: generationId,
      projectId: body.projectId,
      type: body.type,
      prompt: body.prompt,
      status: "pending",
    })
    .returning()
    .get();

  // Deduct credit
  await db
    .update(users)
    .set({ credits: user.credits - 1 })
    .where(eq(users.id, auth.user.id));

  // Push job to queue
  let queueMessage: ContentJobMessage | StrategyJobMessage;

  if (body.type === "blog_post" || body.type === "tweet") {
    queueMessage = {
      type: "CONTENT",
      generationId: generationId,
      projectId: body.projectId,
      prompt: body.prompt,
      userId: auth.user.id,
      timestamp: Date.now(),
      contentType: body.type as "blog_post" | "tweet",
      brandVoice: project.brandVoiceSummary || undefined,
    };
  } else {
    queueMessage = {
      type: "STRATEGY",
      generationId: generationId,
      projectId: body.projectId,
      prompt: body.prompt,
      userId: auth.user.id,
      timestamp: Date.now(),
      context: {
        websiteUrl: project.websiteUrl || undefined,
      },
    };
  }

  await c.env.QUEUE.send(queueMessage);

  return c.json(
    {
      success: true,
      data: {
        jobId: generationId,
        status: "pending",
        message: "Generation job queued successfully",
      },
    },
    202
  );
});

/**
 * GET /api/generate/:id - Get generation status and result
 */
app.get("/:id", async (c) => {
  const db = createDb(c.env);
  const auth = c.get("auth");
  const generationId = c.req.param("id");

  const generation = await db
    .select({
      generation: generations,
      project: projects,
    })
    .from(generations)
    .innerJoin(projects, eq(generations.projectId, projects.id))
    .where(eq(generations.id, generationId))
    .get();

  if (!generation) {
    return c.json(
      {
        success: false,
        error: "Generation not found",
        code: "NOT_FOUND",
      },
      404
    );
  }

  // Check ownership
  if (generation.project.userId !== auth.user.id) {
    return c.json(
      {
        success: false,
        error: "Access denied",
        code: "FORBIDDEN",
      },
      403
    );
  }

  return c.json({
    success: true,
    data: generation.generation,
  });
});

/**
 * GET /api/generate - List generations for a project
 */
app.get("/", async (c) => {
  const db = createDb(c.env);
  const auth = c.get("auth");
  const projectId = c.req.query("projectId");

  if (!projectId) {
    return c.json(
      {
        success: false,
        error: "projectId query parameter is required",
        code: "BAD_REQUEST",
      },
      400
    );
  }

  // Verify project ownership
  const project = await db
    .select()
    .from(projects)
    .where(eq(projects.id, projectId))
    .get();

  if (!project || project.userId !== auth.user.id) {
    return c.json(
      {
        success: false,
        error: "Project not found or access denied",
        code: "NOT_FOUND",
      },
      404
    );
  }

  const projectGenerations = await db
    .select()
    .from(generations)
    .where(eq(generations.projectId, projectId))
    .orderBy(generations.createdAt);

  return c.json({
    success: true,
    data: projectGenerations,
  });
});

export const generateRoutes = app;
