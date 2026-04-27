import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-1 bg-[radial-gradient(circle_at_top,_rgba(251,146,60,0.16),_transparent_28%),linear-gradient(180deg,_#faf7f2_0%,_#f3eee5_100%)] font-sans">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-10 sm:px-10 lg:px-12">
        <section className="rounded-[2rem] border border-zinc-200/80 bg-white/85 p-8 shadow-[0_24px_80px_rgba(15,23,42,0.08)] backdrop-blur sm:p-10">
          <div className="mb-6 inline-flex rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-amber-800">
            Simple TODO List API
          </div>
          <div className="grid gap-8 lg:grid-cols-[1.4fr_0.9fr] lg:items-start">
            <div>
              <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-zinc-950 sm:text-5xl">
                A tiny Next.js API backed by a JSON file.
              </h1>
              <p className="mt-4 max-w-2xl text-lg leading-8 text-zinc-600">
                The collection lives in data/todos.json and is seeded automatically on
                first run. Use the endpoints below to list, create, update, and delete
                TODO items.
              </p>
              <div className="mt-6">
                <Link
                  href="/todos"
                  className="inline-flex items-center rounded-full bg-amber-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-amber-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
                >
                  View Todos
                </Link>
              </div>
            </div>
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5 text-sm text-zinc-700">
              <p className="font-semibold text-zinc-950">Data model</p>
              <ul className="mt-3 space-y-2">
                <li>id: number</li>
                <li>title: string</li>
                <li>isCompleted: boolean</li>
                <li>createdAt: ISO timestamp string</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <article className="rounded-[2rem] border border-zinc-200 bg-white p-7 shadow-[0_18px_50px_rgba(15,23,42,0.06)]">
            <h2 className="text-xl font-semibold text-zinc-950">Endpoints</h2>
            <div className="mt-5 space-y-4">
              {[
                ["GET", "/api/todos", "List all TODO items."],
                ["GET", "/api/todos/:id", "Get one TODO item by id."],
                ["POST", "/api/todos", "Create a new TODO item."],
                ["PATCH", "/api/todos/:id", "Update title or completion state."],
                ["DELETE", "/api/todos/:id", "Delete a TODO item."],
              ].map(([method, path, description]) => (
                <div
                  key={`${method}-${path}`}
                  className="grid gap-3 rounded-2xl border border-zinc-200/80 bg-zinc-50 px-4 py-3 sm:grid-cols-[110px_1fr] sm:items-start"
                >
                  <div className="font-mono text-sm font-semibold text-amber-700">
                    {method}
                  </div>
                  <div>
                    <p className="font-medium text-zinc-950">{path}</p>
                    <p className="mt-1 text-sm leading-6 text-zinc-600">{description}</p>
                  </div>
                </div>
              ))}
            </div>
          </article>

          <article className="rounded-[2rem] border border-zinc-200 bg-zinc-950 p-7 text-zinc-100 shadow-[0_18px_50px_rgba(15,23,42,0.12)]">
            <h2 className="text-xl font-semibold">Sample response</h2>
            <pre className="mt-5 overflow-x-auto rounded-2xl border border-white/10 bg-black/30 p-5 text-sm leading-6 text-amber-50">
{`{
  "id": 1,
  "title": "Review the TODO API endpoints",
  "isCompleted": false,
  "createdAt": "2026-04-25T00:00:00.000Z"
}`}
            </pre>
            <p className="mt-5 text-sm leading-6 text-zinc-300">
              The store is file-based only. No database or external service is required.
            </p>
          </article>
        </section>

        <section className="rounded-[2rem] border border-zinc-200 bg-white p-7 shadow-[0_18px_50px_rgba(15,23,42,0.06)]">
          <h2 className="text-xl font-semibold text-zinc-950">Storage details</h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-zinc-600">
            All TODOs are stored in data/todos.json. If the file is missing or empty,
            the app seeds it with sample records the first time an API request touches
            the store.
          </p>
        </section>
      </main>
    </div>
  );
}
