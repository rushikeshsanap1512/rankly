import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";

interface User {
  id: number;
  name: string;
  email: string;
}

interface ListSummary {
  id: number;
  title: string;
  description: string | null;
  owner: { id: number; name: string };
  _count: { items: number };
}

export default function Home() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [lists, setLists] = useState<ListSummary[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  async function loadLists() {
    const data = await api("/lists");
    setLists(data);
  }

  useEffect(() => {
    api("/auth/me")
      .then(setUser)
      .catch(() => {
        localStorage.removeItem("token");
        navigate("/login");
      });

    api("/lists")
      .then(setLists)
      .catch(() => {});
  }, [navigate]);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError("");

    try {
      await api("/lists", {
        method: "POST",
        body: JSON.stringify({ title, description: description || undefined }),
      });
      setTitle("");
      setDescription("");
      await loadLists();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  function logout() {
    localStorage.removeItem("token");
    navigate("/login");
  }

  if (!user) {
    return <p className="p-8">Loading...</p>;
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-indigo-600">Rankly</h1>
          <div className="flex items-center gap-4">
            <span>Welcome, {user.name}</span>
            <button
              onClick={logout}
              className="bg-indigo-600 text-white rounded px-3 py-1 hover:bg-indigo-700"
            >
              Logout
            </button>
          </div>
        </div>

        <form
          onSubmit={handleCreate}
          className="bg-white p-6 rounded-lg shadow space-y-3"
        >
          <h2 className="text-lg font-semibold">Create a new list</h2>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <input
            type="text"
            placeholder="Title (example: Best Movies)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border rounded px-3 py-2"
            required
          />
          <input
            type="text"
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border rounded px-3 py-2"
          />
          <button
            type="submit"
            className="bg-indigo-600 text-white rounded px-4 py-2 hover:bg-indigo-700"
          >
            Create list
          </button>
        </form>

        <div className="space-y-3">
          <h2 className="text-lg font-semibold">All lists</h2>
          {lists.length === 0 && <p className="text-gray-500">No lists yet.</p>}
          {lists.map((list) => (
            <Link
              key={list.id}
              to={`/lists/${list.id}`}
              className="block bg-white p-4 rounded-lg shadow hover:shadow-md"
            >
              <h3 className="font-semibold text-indigo-600">{list.title}</h3>
              {list.description && (
                <p className="text-gray-600 text-sm">{list.description}</p>
              )}
              <p className="text-gray-500 text-xs mt-1">
                by {list.owner.name} · {list._count.items} items
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}