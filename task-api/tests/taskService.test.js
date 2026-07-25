const taskService = require("../src/services/taskService");
beforeEach(() => {
  taskService._reset();
});

test("should create a new task with default values", () => {
  const task = taskService.create({
    title: "Learn Jest",
  });

  expect(task.title).toBe("Learn Jest");
  expect(task.status).toBe("todo");
  expect(task.priority).toBe("medium");
  expect(task.description).toBe("");
  expect(task.dueDate).toBeNull();
  expect(task.completedAt).toBeNull();
  expect(task.id).toBeDefined();
  expect(task.createdAt).toBeDefined();
});

test("should return all created tasks", () => {
  taskService.create({
    title: "Task 1",
  });

  taskService.create({
    title: "Task 2",
  });

  const tasks = taskService.getAll();

  expect(tasks).toHaveLength(2);
  expect(tasks[0].title).toBe("Task 1");
  expect(tasks[1].title).toBe("Task 2");
});

test("should find a task by its id", () => {
  const createdTask = taskService.create({
    title: "Learn Node.js",
  });

  const foundTask = taskService.findById(createdTask.id);

  expect(foundTask).toBeDefined();
  expect(foundTask.id).toBe(createdTask.id);
  expect(foundTask.title).toBe("Learn Node.js");
});
test("should return undefined when task id does not exist", () => {
  const task = taskService.findById("invalid-id");

  expect(task).toBeUndefined();
});

test("should return tasks filtered by status", () => {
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

  const todoTasks = taskService.getByStatus("todo");

  expect(todoTasks).toHaveLength(2);
  expect(todoTasks[0].title).toBe("Task 1");
  expect(todoTasks[1].title).toBe("Task 3");
});
test("should return an empty array when no tasks match the status", () => {
  taskService.create({
    title: "Task 1",
    status: "done",
  });

  const tasks = taskService.getByStatus("todo");

  expect(tasks).toEqual([]);
});

test("should update an existing task", () => {
  const task = taskService.create({
    title: "Old Title",
    priority: "low",
  });

  const updated = taskService.update(task.id, {
    title: "New Title",
    priority: "high",
  });

  expect(updated.title).toBe("New Title");
  expect(updated.priority).toBe("high");
  expect(updated.id).toBe(task.id);
});

test("should return null when updating a non-existent task", () => {
  const updated = taskService.update("invalid-id", {
    title: "Updated",
  });

  expect(updated).toBeNull();
});
test("should remove an existing task", () => {
  const task = taskService.create({
    title: "Delete Me",
  });

  const removed = taskService.remove(task.id);

  expect(removed).toBe(true);
  expect(taskService.getAll()).toHaveLength(0);
});
test("should return false when removing a non-existent task", () => {
  const removed = taskService.remove("invalid-id");

  expect(removed).toBe(false);
});

test("should mark a task as completed", () => {
  const task = taskService.create({
    title: "Complete Me",
    priority: "high",
  });

  const completed = taskService.completeTask(task.id);

  expect(completed.status).toBe("done");
  expect(completed.priority).toBe("medium");
  expect(completed.completedAt).toBeDefined();
});
test("should return null when completing a non-existent task", () => {
  const completed = taskService.completeTask("invalid-id");

  expect(completed).toBeNull();
});

test("should return zero counts when there are no tasks", () => {
  const stats = taskService.getStats();

  expect(stats).toEqual({
    todo: 0,
    in_progress: 0,
    done: 0,
    overdue: 0,
  });
});
test("should return correct task statistics", () => {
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

  const stats = taskService.getStats();

  expect(stats.todo).toBe(1);
  expect(stats.in_progress).toBe(1);
  expect(stats.done).toBe(1);
  expect(stats.overdue).toBe(0);
});
test("should count overdue tasks", () => {
  taskService.create({
    title: "Overdue Task",
    dueDate: "2020-01-01T00:00:00.000Z",
    status: "todo",
  });

  const stats = taskService.getStats();

  expect(stats.overdue).toBe(1);
});
test("should return paginated tasks", () => {
  taskService.create({ title: "Task 1" });
  taskService.create({ title: "Task 2" });
  taskService.create({ title: "Task 3" });

  const tasks = taskService.getPaginated(0, 2);

  expect(tasks).toHaveLength(2);
  expect(tasks[0].title).toBe("Task 1");
  expect(tasks[1].title).toBe("Task 2");
});

test("should return an empty array for a page with no tasks", () => {
  taskService.create({ title: "Task 1" });

  const tasks = taskService.getPaginated(5, 10);

  expect(tasks).toEqual([]);
});