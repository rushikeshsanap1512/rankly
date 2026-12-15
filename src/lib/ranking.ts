import { prisma } from "./prisma.js";
import { getIO } from "./socket.js";

export async function getRankedItems(listId: number) {
  const items = await prisma.item.findMany({
    where: { listId },
    orderBy: [{ votes: { _count: "desc" } }, { createdAt: "asc" }],
    select: {
      id: true,
      name: true,
      _count: { select: { votes: true } },
    },
  });

  return items.map((item) => ({
    id: item.id,
    name: item.name,
    votes: item._count.votes,
  }));
}

export async function broadcastList(listId: number) {
  const items = await getRankedItems(listId);
  getIO().to(`list:${listId}`).emit("list-updated", { listId, items });
}