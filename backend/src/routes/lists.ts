import { broadcastList } from "../lib/ranking.js";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

const createListSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
});

const createItemSchema = z.object({
  name: z.string().min(1),
});

// Create a list (login required)
router.post("/", requireAuth, async (req, res) => {
  const result = createListSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ errors: result.error.issues });
    return;
  }

  const list = await prisma.list.create({
    data: { ...result.data, ownerId: res.locals.userId },
  });

  res.status(201).json(list);
});

// Get all lists
router.get("/", async (req, res) => {
  const lists = await prisma.list.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      description: true,
      owner: { select: { id: true, name: true } },
      _count: { select: { items: true } },
    },
  });

  res.json(lists);
});

// Get one list with items sorted by votes
router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: "Invalid list id" });
    return;
  }

  const list = await prisma.list.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      description: true,
      createdAt: true,
      owner: { select: { id: true, name: true } },
      items: {
        orderBy: [{ votes: { _count: "desc" } }, { createdAt: "asc" }],
        select: {
          id: true,
          name: true,
          _count: { select: { votes: true } },
        },
      },
    },
  });

  if (!list) {
    res.status(404).json({ error: "List not found" });
    return;
  }

  res.json({
    ...list,
    items: list.items.map((item) => ({
      id: item.id,
      name: item.name,
      votes: item._count.votes,
    })),
  });
});

// Add an item to a list (login required)
router.post("/:id/items", requireAuth, async (req, res) => {
  const listId = Number(req.params.id);
  if (!Number.isInteger(listId)) {
    res.status(400).json({ error: "Invalid list id" });
    return;
  }

  const result = createItemSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ errors: result.error.issues });
    return;
  }

  const list = await prisma.list.findUnique({ where: { id: listId } });
  if (!list) {
    res.status(404).json({ error: "List not found" });
    return;
  }

  const item = await prisma.item.create({
    data: { name: result.data.name, listId, addedById: res.locals.userId },
    select: { id: true, name: true, listId: true },
  });
    await broadcastList(listId);

  res.status(201).json(item);
});

// Item ids in this list that the logged-in user voted on
router.get("/:id/my-votes", requireAuth, async (req, res) => {
  const listId = Number(req.params.id);
  if (!Number.isInteger(listId)) {
    res.status(400).json({ error: "Invalid list id" });
    return;
  }

  const votes = await prisma.vote.findMany({
    where: { userId: res.locals.userId, item: { listId } },
    select: { itemId: true },
  });

  res.json(votes.map((vote) => vote.itemId));
});

export default router;