"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";

type Todo = {
  id: number;
  title: string;
  isCompleted: boolean;
  createdAt: string;
};

function formatCreatedAt(createdAt: string): string {
  const date = new Date(createdAt);

  if (Number.isNaN(date.getTime())) {
    return createdAt;
  }

  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function TodosPage() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [busyIds, setBusyIds] = useState<number[]>([]);

  const busySet = useMemo(() => new Set(busyIds), [busyIds]);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/todos", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch TODO list.");
        }

        const data = (await response.json()) as Todo[];

        if (!cancelled) {
          setTodos(Array.isArray(data) ? data : []);
          setError(null);
        }
      })
      .catch((nextError: unknown) => {
        if (!cancelled) {
          setError(
            nextError instanceof Error ? nextError.message : "Failed to fetch TODO list.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  function markBusy(id: number, isBusy: boolean) {
    setBusyIds((current) => {
      const currentSet = new Set(current);

      if (isBusy) {
        currentSet.add(id);
      } else {
        currentSet.delete(id);
      }

      return Array.from(currentSet);
    });
  }

  async function handleAddTodo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const title = newTitle.trim();

    if (!title) {
      setError("Please enter a TODO title.");
      return;
    }

    try {
      setIsCreating(true);
      setError(null);

      const response = await fetch("/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error ?? "Could not create TODO.");
      }

      const createdTodo = (await response.json()) as Todo;
      setTodos((current) => [...current, createdTodo]);
      setNewTitle("");
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "Could not create TODO.");
    } finally {
      setIsCreating(false);
    }
  }

  async function handleToggleCompleted(todo: Todo) {
    markBusy(todo.id, true);

    try {
      setError(null);

      const response = await fetch(`/api/todos/${todo.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isCompleted: !todo.isCompleted }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error ?? "Could not update TODO.");
      }

      const updatedTodo = (await response.json()) as Todo;
      setTodos((current) => current.map((item) => (item.id === todo.id ? updatedTodo : item)));
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "Could not update TODO.");
    } finally {
      markBusy(todo.id, false);
    }
  }

  function startEditing(todo: Todo) {
    setEditingId(todo.id);
    setEditingTitle(todo.title);
    setError(null);
  }

  function cancelEditing() {
    setEditingId(null);
    setEditingTitle("");
  }

  async function saveEditedTitle(todo: Todo) {
    const title = editingTitle.trim();

    if (!title) {
      setError("Title must not be empty.");
      return;
    }

    if (title === todo.title) {
      cancelEditing();
      return;
    }

    markBusy(todo.id, true);

    try {
      setError(null);

      const response = await fetch(`/api/todos/${todo.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error ?? "Could not save TODO title.");
      }

      const updatedTodo = (await response.json()) as Todo;
      setTodos((current) => current.map((item) => (item.id === todo.id ? updatedTodo : item)));
      cancelEditing();
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "Could not save TODO title.");
    } finally {
      markBusy(todo.id, false);
    }
  }

  async function handleDelete(todo: Todo) {
    const confirmed = window.confirm(`Delete TODO \"${todo.title}\"?`);

    if (!confirmed) {
      return;
    }

    markBusy(todo.id, true);

    try {
      setError(null);

      const response = await fetch(`/api/todos/${todo.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error ?? "Could not delete TODO.");
      }

      setTodos((current) => current.filter((item) => item.id !== todo.id));

      if (editingId === todo.id) {
        cancelEditing();
      }
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "Could not delete TODO.");
    } finally {
      markBusy(todo.id, false);
    }
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(219,234,254,0.42),_transparent_40%),linear-gradient(180deg,_#f8fafc_0%,_#eef2ff_100%)] px-4 py-8 sm:px-8">
      <main className="mx-auto w-full max-w-6xl space-y-6">
        <div className="mb-4">
          <Link
            href="/"
            className="inline-flex items-center rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            Go Back to Landing Page
          </Link>
        </div>

        <section className="rounded-3xl border border-slate-200 bg-white/92 p-6 shadow-[0_22px_60px_rgba(15,23,42,0.08)] sm:p-8">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">TODO List</h1>
          <p className="mt-2 text-sm text-slate-500">Manage tasks using the API at /api/todos.</p>

          <form onSubmit={handleAddTodo} className="mt-6 space-y-4">
            <label htmlFor="todo-title" className="text-xl font-semibold text-slate-900">
              Add a new TODO
            </label>
            <input
              id="todo-title"
              type="text"
              value={newTitle}
              onChange={(event) => setNewTitle(event.target.value)}
              placeholder="What needs to get done?"
              className="w-full rounded-3xl border border-slate-300 bg-slate-50 px-6 py-4 text-xl text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              disabled={isCreating}
            />
            <button
              type="submit"
              disabled={isCreating}
              className="w-full rounded-3xl bg-slate-950 px-6 py-4 text-xl font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isCreating ? "Adding..." : "Add"}
            </button>
          </form>

          {error ? (
            <p className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          ) : null}
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white/92 shadow-[0_22px_60px_rgba(15,23,42,0.08)]">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5 sm:px-8">
            <h2 className="text-4xl font-semibold tracking-tight text-slate-950">Todos</h2>
            <p className="text-3xl text-slate-500">{todos.length} items</p>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-sm uppercase tracking-[0.24em] text-slate-500">
                  <th className="px-6 py-4 text-left sm:px-8">Done</th>
                  <th className="px-6 py-4 text-left sm:px-8">Title</th>
                  <th className="px-6 py-4 text-left sm:px-8">Created</th>
                  <th className="px-6 py-4 text-left sm:px-8">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-10 text-center text-lg text-slate-500 sm:px-8">
                      Loading TODOs...
                    </td>
                  </tr>
                ) : todos.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-10 text-center text-lg text-slate-500 sm:px-8">
                      No TODOs yet. Add one above.
                    </td>
                  </tr>
                ) : (
                  todos.map((todo) => {
                    const isBusy = busySet.has(todo.id);
                    const isEditing = editingId === todo.id;

                    return (
                      <tr key={todo.id} className="border-b border-slate-200 last:border-b-0">
                        <td className="px-6 py-5 sm:px-8">
                          <input
                            type="checkbox"
                            checked={todo.isCompleted}
                            onChange={() => void handleToggleCompleted(todo)}
                            disabled={isBusy}
                            className="h-8 w-8 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                            aria-label={`Toggle completion for ${todo.title}`}
                          />
                        </td>
                        <td className="px-6 py-5 sm:px-8">
                          {isEditing ? (
                            <div className="space-y-3">
                              <input
                                type="text"
                                value={editingTitle}
                                onChange={(event) => setEditingTitle(event.target.value)}
                                className="w-full rounded-2xl border border-slate-300 px-4 py-2 text-2xl text-slate-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                                disabled={isBusy}
                                onKeyDown={(event) => {
                                  if (event.key === "Enter") {
                                    event.preventDefault();
                                    void saveEditedTitle(todo);
                                  }

                                  if (event.key === "Escape") {
                                    event.preventDefault();
                                    cancelEditing();
                                  }
                                }}
                              />
                              <div className="flex flex-wrap gap-3">
                                <button
                                  type="button"
                                  onClick={() => void saveEditedTitle(todo)}
                                  disabled={isBusy}
                                  className="rounded-full border border-slate-900 px-5 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-70"
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  onClick={cancelEditing}
                                  disabled={isBusy}
                                  className="rounded-full border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-70"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <p
                                className={`text-2xl font-semibold ${
                                  todo.isCompleted ? "text-slate-400 line-through" : "text-slate-900"
                                }`}
                              >
                                {todo.title}
                              </p>
                              <p className="mt-1 text-lg text-slate-500">ID: {todo.id}</p>
                            </>
                          )}
                        </td>
                        <td className="px-6 py-5 text-xl text-slate-600 sm:px-8">
                          {formatCreatedAt(todo.createdAt)}
                        </td>
                        <td className="px-6 py-5 sm:px-8">
                          <div className="flex flex-wrap gap-3">
                            <button
                              type="button"
                              onClick={() => startEditing(todo)}
                              disabled={isBusy || isEditing}
                              className="rounded-full border border-slate-300 px-6 py-2 text-3xl font-semibold text-slate-900 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-70"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDelete(todo)}
                              disabled={isBusy}
                              className="rounded-full border border-rose-200 px-6 py-2 text-3xl font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-70"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
