import type { NextRequest } from "next/server";

import { deleteTodo, getTodoById, updateTodo } from "@/lib/todos";

function parseTodoId(rawId: string): number | null {
  const id = Number(rawId);

  if (!Number.isInteger(id) || id < 1) {
    return null;
  }

  return id;
}

async function handleGet(id: number) {
  if (id === null) {
    return Response.json({ error: "Invalid TODO id." }, { status: 400 });
  }

  const todo = await getTodoById(id);

  if (!todo) {
    return Response.json({ error: "TODO not found." }, { status: 404 });
  }

  return Response.json(todo);
}

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } },
) {
  const id = parseTodoId(params.id);
  return handleGet(id);
}

async function handlePatch(request: NextRequest, id: number) {
  if (id === null) {
    return Response.json({ error: "Invalid TODO id." }, { status: 400 });
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json({ error: "Request body must be an object." }, { status: 400 });
  }

  const payload: { title?: string; isCompleted?: boolean } = {};
  const nextBody = body as Record<string, unknown>;

  if (Object.prototype.hasOwnProperty.call(nextBody, "title")) {
    if (typeof nextBody.title !== "string" || !nextBody.title.trim()) {
      return Response.json({ error: "Title must be a non-empty string." }, { status: 400 });
    }

    payload.title = nextBody.title.trim();
  }

  if (Object.prototype.hasOwnProperty.call(nextBody, "isCompleted")) {
    if (typeof nextBody.isCompleted !== "boolean") {
      return Response.json({ error: "isCompleted must be a boolean." }, { status: 400 });
    }

    payload.isCompleted = nextBody.isCompleted;
  }

  if (Object.keys(payload).length === 0) {
    return Response.json(
      { error: "Provide a title and/or isCompleted to update." },
      { status: 400 },
    );
  }

  const todo = await updateTodo(id, payload);

  if (!todo) {
    return Response.json({ error: "TODO not found." }, { status: 404 });
  }

  return Response.json(todo);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  const id = parseTodoId(params.id);
  return handlePatch(request, id);
}

async function handleDelete(id: number) {
  if (id === null) {
    return Response.json({ error: "Invalid TODO id." }, { status: 400 });
  }

  const deleted = await deleteTodo(id);

  if (!deleted) {
    return Response.json({ error: "TODO not found." }, { status: 404 });
  }

  return Response.json({ message: "TODO deleted." });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } },
) {
  const id = parseTodoId(params.id);
  return handleDelete(id);
}
