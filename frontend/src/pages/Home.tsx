import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";

interface User {
  id: number;
  name: string;
  email: string;
}

export default function Home() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    api("/auth/me")
      .then(setUser)
      .catch(() => {
        localStorage.removeItem("token");
        navigate("/login");
      });
  }, [navigate]);

  function logout() {
    localStorage.removeItem("token");
    navigate("/login");
  }

  if (!user) {
    return <p className="p-8">Loading...</p>;
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-3xl mx-auto flex items-center justify-between">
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
    </div>
  );
}