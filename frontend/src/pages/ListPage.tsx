import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { io } from "socket.io-client";
import { api, API_URL } from "../api";

interface Item {
  id: number;
  name: string;
  votes: number;
}

interface ListDetail {
  id: number;
  title: string;
  description: string | null;
  owner: { id: number; name: string };
  items: Item[];
}

export default function ListPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [list, setList] = useState<ListDetail | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [myVotes, setMyVotes] = useState<number[]>([]);
  const [newItem, setNewItem] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api(`/lists/${id}`)
      .then((data) => {
        setList(data);
        setItems(data.items);
      })
      .catch(() => setError("List not found"));

    api(`/lists/${id}/my-votes`)
      .then(setMyVotes)
      .catch(() => navigate("/login"));
  }, [id, navigate]);

  useEffect(() => {
    const socket = io(API_URL);

    socket.on("connect", () => {
      socket.emit("join-list", Number(id));
    });

    socket.on("list-updated", (data: { listId: number; items: Item[] }) => {
      if (data.listId === Number(id)) {
        setItems(data.items);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [id]);

  async function toggleVote(itemId: number) {
    setError("");
    const alreadyVoted = myVotes.includes(itemId);

    try {
      await api(`/items/${itemId}/vote`, {
        method: alreadyVoted ? "DELETE" : "POST",
      });
      setMyVotes(
        alreadyVoted
          ? myVotes.filter((voteId) => voteId !== itemId)
          : [...myVotes, itemId]
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  async function handleAddItem(e: FormEvent) {
    e.preventDefault();
    setError("");

    try {
      await api(`/lists/${id}/items`, {
        method: "POST",
        body: JSON.stringify({ name: newItem }),
      });
      setNewItem("");
      const data = await api(`/lists/${id}`);
      setItems(data.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  if (!list) {
    return <p className="p-8">{error || "Loading..."}</p>;
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <Link to="/" className="text-indigo-600 text-sm">
          ← Back to all lists
        </Link>

        <div>
          <h1 className="text-3xl font-bold text-indigo-600">{list.title}</h1>
          {list.description && (
            <p className="text-gray-600">{list.description}</p>
          )}
          <p className="text-gray-500 text-sm">by {list.owner.name}</p>
        </div>

        {error && <p className="text-red-600 text-sm">{error}</p>}

        <form
          onSubmit={handleAddItem}
          className="bg-white p-4 rounded-lg shadow flex gap-3"
        >
          <input
            type="text"
            placeholder="Add an item"
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            className="flex-1 border rounded px-3 py-2"
            required
          />
          <button
            type="submit"
            className="bg-indigo-600 text-white rounded px-4 py-2 hover:bg-indigo-700"
          >
            Add
          </button>
        </form>

        <div className="space-y-3">
          {items.length === 0 && (
            <p className="text-gray-500">No items yet. Add the first one.</p>
          )}
          {items.map((item, index) => (
            <div
              key={item.id}
              className="bg-white p-4 rounded-lg shadow flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                <span className="text-2xl font-bold text-gray-400">
                  {index + 1}
                </span>
                <span className="font-medium">{item.name}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-lg font-semibold">{item.votes}</span>
                <button
                  onClick={() => toggleVote(item.id)}
                  className={
                    myVotes.includes(item.id)
                      ? "bg-gray-200 text-gray-700 rounded px-3 py-1"
                      : "bg-indigo-600 text-white rounded px-3 py-1 hover:bg-indigo-700"
                  }
                >
                  {myVotes.includes(item.id) ? "Unvote" : "Vote"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}