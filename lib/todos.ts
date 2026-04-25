import { promises as fs } from "fs";
import path from "path";

export type Todo = {
  id: number;
  title: string;
  isCompleted: boolean;
  createdAt: string;
};

export type TodoInput = {
  title?: unknown;
  isCompleted?: unknown;
};

export type TodoUpdateInput = {
  title?: string;
  isCompleted?: boolean;
};

const dataDirectory = path.join(process.cwd(), "data");
const dataFilePath = path.join(dataDirectory, "todos.json");

const seedTodos: Todo[] = [
  {
    id: 1,
    title: "Review the TODO API endpoints",
    isCompleted: false,
    createdAt: "2026-04-25T00:00:00.000Z",
  },
  {
    id: 2,
    title: "Try a POST request to create a new TODO",
    isCompleted: false,
    createdAt: "2026-04-25T00:00:00.000Z",
  },
];

async function ensureDataFile(): Promise<void> {
  await fs.mkdir(dataDirectory, { recursive: true });

  try {
    await fs.access(dataFilePath);
  } catch {
    await fs.writeFile(dataFilePath, JSON.stringify(seedTodos, null, 2) + "\n", "utf8");
  }
}

async function readTodos(): Promise<Todo[]> {
  await ensureDataFile();

  try {
    const rawTodos = await fs.readFile(dataFilePath, "utf8");

    if (!rawTodos.trim()) {
      await writeTodos(seedTodos);
      return seedTodos;
    }

    const parsedTodos = JSON.parse(rawTodos) as Todo[];

    if (!Array.isArray(parsedTodos)) {
      throw new Error("Invalid todo collection format");
    }

    return parsedTodos;
  } catch {
    await writeTodos(seedTodos);
    return seedTodos;
  }
}

async function writeTodos(todos: Todo[]): Promise<void> {
  await fs.mkdir(dataDirectory, { recursive: true });
  await fs.writeFile(dataFilePath, JSON.stringify(todos, null, 2) + "\n", "utf8");
}

function getNextTodoId(todos: Todo[]): number {
  return todos.reduce((maxId, todo) => Math.max(maxId, todo.id), 0) + 1;
}

export async function listTodos(): Promise<Todo[]> {
  return readTodos();
}

export async function getTodoById(id: number): Promise<Todo | null> {
  const todos = await readTodos();
  return todos.find((todo) => todo.id === id) ?? null;
}

export async function createTodo(input: TodoInput): Promise<Todo | null> {
  const title = typeof input.title === "string" ? input.title.trim() : "";

  if (!title) {
    return null;
  }

  const todos = await readTodos();
  const todo: Todo = {
    id: getNextTodoId(todos),
    title,
    isCompleted: typeof input.isCompleted === "boolean" ? input.isCompleted : false,
    createdAt: new Date().toISOString(),
  };

  todos.push(todo);
  await writeTodos(todos);

  return todo;
}

export async function updateTodo(
  id: number,
  input: TodoUpdateInput,
): Promise<Todo | null> {
  const todos = await readTodos();
  const todoIndex = todos.findIndex((todo) => todo.id === id);

  if (todoIndex === -1) {
    return null;
  }

  const updatedTodo = { ...todos[todoIndex] };

  if (typeof input.title === "string") {
    updatedTodo.title = input.title;
  }

  if (typeof input.isCompleted === "boolean") {
    updatedTodo.isCompleted = input.isCompleted;
  }

  todos[todoIndex] = updatedTodo;
  await writeTodos(todos);

  return updatedTodo;
}

export async function deleteTodo(id: number): Promise<boolean> {
  const todos = await readTodos();
  const nextTodos = todos.filter((todo) => todo.id !== id);

  if (nextTodos.length === todos.length) {
    return false;
  }

  await writeTodos(nextTodos);
  return true;
}
