import { broadcastList } from "../lib/ranking.js";
import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// Vote on an item (login required)
router.post("/:id/vote", requireAuth, async (req, res) => {
  const itemId = Number(req.params.id);
  if (!Number.isInteger(itemId)) {
    res.status(400).json({ error: "Invalid item id" });
    return;
  }

  const userId = res.locals.userId;

  const item = await prisma.item.findUnique({ where: { id: itemId } });
  if (!item) {
    res.status(404).json({ error: "Item not found" });
    return;
  }

  const existing = await prisma.vote.findUnique({
    where: { userId_itemId: { userId, itemId } },
  });
  if (existing) {
    res.status(409).json({ error: "You already voted on this item" });
    return;
  }

  await prisma.vote.create({ data: { userId, itemId } });
  await broadcastList(item.listId);

  const votes = await prisma.vote.count({ where: { itemId } });
  res.status(201).json({ itemId, votes });
});

// Remove your vote (login required)
router.delete("/:id/vote", requireAuth, async (req, res) => {
  const itemId = Number(req.params.id);
  if (!Number.isInteger(itemId)) {
    res.status(400).json({ error: "Invalid item id" });
    return;
  }

  const userId = res.locals.userId;

  const result = await prisma.vote.deleteMany({ where: { userId, itemId } });
  if (result.count === 0) {
    res.status(404).json({ error: "You have not voted on this item" });
    return;
  }

  const votes = await prisma.vote.count({ where: { itemId } });
    const item = await prisma.item.findUnique({ where: { id: itemId } });
  if (item) {
    await broadcastList(item.listId);
  }
  res.json({ itemId, votes });
});

export default router;