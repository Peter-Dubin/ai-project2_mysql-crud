const TaskDatabase = require('./database');
const config = require('./config');

describe('TaskDatabase', () => {
  let db;
  let testTaskId;

  beforeAll(async () => {
    db = new TaskDatabase();
    await db.connect();
  });

  afterAll(async () => {
    // Clean up test data
    if (testTaskId) {
      await db.deleteTask(testTaskId);
    }
    await db.disconnect();
  });

  describe('Connection', () => {
    test('should connect to database successfully', () => {
      expect(db.connection).toBeTruthy();
    });

    test('should disconnect from database', async () => {
      const tempDb = new TaskDatabase();
      await tempDb.connect();
      expect(tempDb.connection).toBeTruthy();
      
      await tempDb.disconnect();
      expect(tempDb.connection).toBeNull();
    });
  });

  describe('Create Operations', () => {
    test('should create a new task with required fields', async () => {
      const taskData = {
        title: 'Test Task',
        description: 'This is a test task',
        completed: false
      };

      const result = await db.createTask(taskData);
      
      expect(result).toBeTruthy();
      expect(result.id).toBeTruthy();
      expect(result.title).toBe(taskData.title);
      expect(result.description).toBe(taskData.description);
      expect(result.completed).toBe(taskData.completed);
      expect(result.created_at).toBeTruthy();
      expect(result.updated_at).toBeTruthy();
      
      testTaskId = result.id;
    });

    test('should create a task with minimal data', async () => {
      const taskData = { title: 'Minimal Task' };
      
      const result = await db.createTask(taskData);
      
      expect(result).toBeTruthy();
      expect(result.title).toBe(taskData.title);
      expect(result.description).toBe('');
      expect(result.completed).toBe(false);
    });

    test('should throw error when title is missing', async () => {
      const taskData = { description: 'No title task' };
      
      await expect(db.createTask(taskData)).rejects.toThrow('Title is required');
    });

    test('should throw error when title is empty', async () => {
      const taskData = { title: '' };
      
      await expect(db.createTask(taskData)).rejects.toThrow('Title is required');
    });
  });

  describe('Read Operations', () => {
    test('should get all tasks', async () => {
      const tasks = await db.getAllTasks();
      
      expect(Array.isArray(tasks)).toBe(true);
      expect(tasks.length).toBeGreaterThan(0);
    });

    test('should get task by ID', async () => {
      const task = await db.getTaskById(testTaskId);
      
      expect(task).toBeTruthy();
      expect(task.id).toBe(testTaskId);
      expect(task.title).toBe('Test Task');
    });

    test('should return null for non-existent task ID', async () => {
      const task = await db.getTaskById(99999);
      expect(task).toBeNull();
    });

    test('should filter tasks by completion status', async () => {
      const completedTasks = await db.getAllTasks({ completed: true });
      const pendingTasks = await db.getAllTasks({ completed: false });
      
      expect(Array.isArray(completedTasks)).toBe(true);
      expect(Array.isArray(pendingTasks)).toBe(true);
      
      // Verify all returned tasks match the filter
      completedTasks.forEach(task => {
        expect(task.completed).toBe(true);
      });
      
      pendingTasks.forEach(task => {
        expect(task.completed).toBe(false);
      });
    });

    test('should support pagination', async () => {
      const firstPage = await db.getAllTasks({ limit: 2 });
      const secondPage = await db.getAllTasks({ limit: 2, offset: 2 });
      
      expect(firstPage.length).toBeLessThanOrEqual(2);
      expect(secondPage.length).toBeLessThanOrEqual(2);
      
      // If we have enough tasks, pages should be different
      if (firstPage.length === 2 && secondPage.length === 2) {
        expect(firstPage[0].id).not.toBe(secondPage[0].id);
      }
    });
  });

  describe('Update Operations', () => {
    test('should update task title and description', async () => {
      const updateData = {
        title: 'Updated Test Task',
        description: 'This task has been updated'
      };
      
      const result = await db.updateTask(testTaskId, updateData);
      
      expect(result).toBeTruthy();
      expect(result.id).toBe(testTaskId);
      expect(result.title).toBe(updateData.title);
      expect(result.description).toBe(updateData.description);
    });

    test('should update task completion status', async () => {
      const updateData = { completed: true };
      
      const result = await db.updateTask(testTaskId, updateData);
      
      expect(result).toBeTruthy();
      expect(result.completed).toBe(true);
    });

    test('should return null when updating non-existent task', async () => {
      const result = await db.updateTask(99999, { title: 'New Title' });
      expect(result).toBeNull();
    });

    test('should throw error when no valid fields provided', async () => {
      await expect(db.updateTask(testTaskId, { invalidField: 'value' }))
        .rejects.toThrow('No valid fields to update');
    });

    test('should mark task as completed using helper method', async () => {
      // First mark as incomplete
      await db.updateTask(testTaskId, { completed: false });
      
      const result = await db.markTaskCompleted(testTaskId);
      
      expect(result).toBeTruthy();
      expect(result.completed).toBe(true);
    });

    test('should mark task as incomplete using helper method', async () => {
      const result = await db.markTaskIncomplete(testTaskId);
      
      expect(result).toBeTruthy();
      expect(result.completed).toBe(false);
    });
  });

  describe('Delete Operations', () => {
    test('should delete an existing task', async () => {
      // Create a task to delete
      const taskToDelete = await db.createTask({
        title: 'Task to Delete',
        description: 'This task will be deleted'
      });
      
      const deleted = await db.deleteTask(taskToDelete.id);
      expect(deleted).toBe(true);
      
      // Verify task is deleted
      const deletedTask = await db.getTaskById(taskToDelete.id);
      expect(deletedTask).toBeNull();
    });

    test('should return false when deleting non-existent task', async () => {
      const deleted = await db.deleteTask(99999);
      expect(deleted).toBe(false);
    });
  });

  describe('Statistics', () => {
    test('should return task statistics', async () => {
      const stats = await db.getTaskStats();
      
      expect(stats).toHaveProperty('total');
      expect(stats).toHaveProperty('completed');
      expect(stats).toHaveProperty('pending');
      
      expect(typeof stats.total).toBe('number');
      expect(typeof stats.completed).toBe('number');
      expect(typeof stats.pending).toBe('number');
      
      expect(stats.total).toBe(stats.completed + stats.pending);
      expect(stats.total).toBeGreaterThanOrEqual(0);
      expect(stats.completed).toBeGreaterThanOrEqual(0);
      expect(stats.pending).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Error Handling', () => {
    test('should handle database connection errors gracefully', async () => {
      const badConfig = { ...config, host: 'invalid-host' };
      const badDb = new TaskDatabase();
      
      // Mock the connection to simulate failure
      badDb.connection = null;
      
      await expect(badDb.createTask({ title: 'Test' }))
        .rejects.toThrow();
    });
  });
});
