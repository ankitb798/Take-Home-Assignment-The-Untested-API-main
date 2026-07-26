const request = require("supertest");
const app = require("../src/app");
const taskService = require("../src/services/taskService");

beforeEach(() => {
  taskService._reset();
});

test("GET /tasks should return an empty array when no tasks exist", async () => {
  const res = await request(app).get("/tasks");

  expect(res.statusCode).toBe(200);
  expect(res.body).toEqual([]);
});

test("GET /tasks should return all created tasks", async () => {
  taskService.create({
    title: "Task 1",
  });

  taskService.create({
    title: "Task 2",
  });

  const res = await request(app).get("/tasks");

  expect(res.statusCode).toBe(200);
  expect(res.body).toHaveLength(2);
  expect(res.body[0].title).toBe("Task 1");
  expect(res.body[1].title).toBe("Task 2");
});
test("GET /tasks should filter tasks by status", async () => {
  taskService.create({
    title: "Task 1",
    status: "todo",
  });

  taskService.create({
    title: "Task 2",
    status: "done",
  });

  taskService.create({
    title: "Task 3",
    status: "todo",
  });

  const res = await request(app).get("/tasks?status=todo");

  expect(res.statusCode).toBe(200);
  expect(res.body).toHaveLength(2);
  expect(res.body.every(task => task.status === "todo")).toBe(true);
});
test("GET /tasks should return an empty array for an unknown status", async () => {
  taskService.create({
    title: "Task 1",
    status: "todo",
  });

  const res = await request(app).get("/tasks?status=invalid");

  expect(res.statusCode).toBe(200);
  expect(res.body).toEqual([]);
});
test("GET /tasks should return the first page when page is 0", async () => {
  taskService.create({ title: "Task 1" });
  taskService.create({ title: "Task 2" });

  const res = await request(app).get("/tasks?page=0&limit=10");

  expect(res.statusCode).toBe(200);
  expect(res.body).toHaveLength(2);
  expect(res.body[0].title).toBe("Task 1");
  expect(res.body[1].title).toBe("Task 2");
});
test("GET /tasks should return an empty array when the requested page has no tasks", async () => {
  taskService.create({
    title: "Task 1",
  });

  const res = await request(app).get("/tasks?page=2&limit=10");

  expect(res.statusCode).toBe(200);
  expect(res.body).toEqual([]);
});
test("POST /tasks should create a new task", async () => {
  const res = await request(app)
    .post("/tasks")
    .send({
      title: "Learn Supertest",
      priority: "high",
    });

  expect(res.statusCode).toBe(201);
  expect(res.body.title).toBe("Learn Supertest");
  expect(res.body.priority).toBe("high");
  expect(res.body.status).toBe("todo");
  expect(res.body.id).toBeDefined();
  expect(res.body.createdAt).toBeDefined();
});
test("POST /tasks should return 400 when title is missing", async () => {
  const res = await request(app)
    .post("/tasks")
    .send({
      priority: "high",
    });

  expect(res.statusCode).toBe(400);
  expect(res.body.error).toBeDefined();
});
test("POST /tasks should return 400 for an invalid priority", async () => {
  const res = await request(app)
    .post("/tasks")
    .send({
      title: "Test Task",
      priority: "urgent",
    });

  expect(res.statusCode).toBe(400);
  expect(res.body.error).toBeDefined();
});
test("PUT /tasks/:id should update an existing task", async () => {
  const task = taskService.create({
    title: "Old Title",
    priority: "low",
  });

  const res = await request(app)
    .put(`/tasks/${task.id}`)
    .send({
      title: "New Title",
      priority: "high",
    });

  expect(res.statusCode).toBe(200);
  expect(res.body.title).toBe("New Title");
  expect(res.body.priority).toBe("high");
});
test("PUT /tasks/:id should return 404 for a non-existent task", async () => {
  const res = await request(app)
    .put("/tasks/invalid-id")
    .send({
      title: "Updated Task",
      priority: "medium",
    });

  expect(res.statusCode).toBe(404);
  expect(res.body.error).toBeDefined();
});
test("DELETE /tasks/:id should delete an existing task", async () => {
  const task = taskService.create({
    title: "Delete Me",
  });

  const res = await request(app).delete(`/tasks/${task.id}`);

  expect(res.statusCode).toBe(204);

  const tasks = taskService.getAll();
  expect(tasks).toHaveLength(0);
});
test("PATCH /tasks/:id/complete should mark a task as completed", async () => {
  const task = taskService.create({
    title: "Finish Assignment",
    priority: "high",
  });

  const res = await request(app).patch(`/tasks/${task.id}/complete`);

  expect(res.statusCode).toBe(200);
  expect(res.body.status).toBe("done");
  expect(res.body.completedAt).toBeDefined();
  expect(res.body.priority).toBe("medium");
});
test("PATCH /tasks/:id/complete should return 404 when the task does not exist", async () => {
  const res = await request(app).patch("/tasks/invalid-id/complete");

  expect(res.statusCode).toBe(404);
  expect(res.body.error).toBeDefined();
});
test("GET /tasks/stats should return zero counts when there are no tasks", async () => {
  const res = await request(app).get("/tasks/stats");

  expect(res.statusCode).toBe(200);
  expect(res.body).toEqual({
    todo: 0,
    in_progress: 0,
    done: 0,
    overdue: 0,
  });
});
test("GET /tasks/stats should return correct task statistics", async () => {
  taskService.create({
    title: "Task 1",
    status: "todo",
  });

  taskService.create({
    title: "Task 2",
    status: "in_progress",
  });

  taskService.create({
    title: "Task 3",
    status: "done",
  });

  taskService.create({
    title: "Task 4",
    status: "todo",
    dueDate: "2020-01-01T00:00:00.000Z",
  });

  const res = await request(app).get("/tasks/stats");

  expect(res.statusCode).toBe(200);
  expect(res.body.todo).toBe(2);
  expect(res.body.in_progress).toBe(1);
  expect(res.body.done).toBe(1);
  expect(res.body.overdue).toBe(1);
});

test("PATCH /tasks/:id/assign should assign a task", async () => {
  const task = taskService.create({
    title: "Task 1",
  });

  const res = await request(app)
    .patch(`/tasks/${task.id}/assign`)
    .send({
      assignee: "Alice",
    });

  expect(res.statusCode).toBe(200);
  expect(res.body.assignee).toBe("Alice");
});

test("PATCH /tasks/:id/assign should return 404 for an unknown task", async () => {
  const res = await request(app)
    .patch("/tasks/invalid-id/assign")
    .send({
      assignee: "Alice",
    });

  expect(res.statusCode).toBe(404);
  expect(res.body).toEqual({
    error: "Task not found",
  });
});