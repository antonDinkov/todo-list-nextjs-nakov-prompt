import { createTodo, listTodos } from "@/lib/todos";

export async function GET() {
  const todos = await listTodos();
  return Response.json(todos);
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const todo = await createTodo(body as { title?: unknown; isCompleted?: unknown });

  if (!todo) {
    return Response.json({ error: "A non-empty title is required." }, { status: 400 });
  }

  return Response.json(todo, { status: 201 });
}
