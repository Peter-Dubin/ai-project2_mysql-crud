const express = require('express');
const TaskDatabase = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize database connection
const db = new TaskDatabase();

// Connect to database on startup
async function startServer() {
  try {
    await db.connect();
    console.log('✅ Database connected successfully');
    
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log('📋 Available endpoints:');
      console.log('  GET    /api/tasks - Get all tasks');
      console.log('  GET    /api/tasks/:id - Get task by ID');
      console.log('  POST   /api/tasks - Create new task');
      console.log('  PUT    /api/tasks/:id - Update task');
      console.log('  DELETE /api/tasks/:id - Delete task');
      console.log('  GET    /api/tasks/statistics - Get task statistics');
      console.log('  PATCH  /api/tasks/:id/complete - Mark task as completed');
      console.log('  PATCH  /api/tasks/:id/incomplete - Mark task as incomplete');
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
}

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('❌ Server error:', error.message);
  res.status(500).json({
    success: false,
    error: error.message
  });
});

// Routes

/**
 * GET /api/tasks/statistics
 * Get task statistics
 */
app.get('/api/tasks/statistics', async (req, res) => {
  console.log('GET /api/tasks/statistics called');
  try {
    const stats = await db.getTaskStats();
    console.log('Statistics:', stats);
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error in /api/tasks/statistics:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/tasks
 * Get all tasks with optional filtering and pagination
 */
app.get('/api/tasks', async (req, res) => {
  try {
    const { completed, limit, offset } = req.query;
    
    const filters = {};
    if (completed !== undefined) {
      filters.completed = completed === 'true';
    }
    if (limit) {
      filters.limit = parseInt(limit);
    }
    if (offset) {
      filters.offset = parseInt(offset);
    }
    
    const tasks = await db.getAllTasks(filters);
    
    res.json({
      success: true,
      data: tasks,
      count: tasks.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/tasks/:id
 * Get a specific task by ID
 */
app.get('/api/tasks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const taskId = parseInt(id);
    
    if (isNaN(taskId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid task ID'
      });
    }
    
    const task = await db.getTaskById(taskId);
    
    if (!task) {
      return res.status(404).json({
        success: false,
        error: 'Task not found'
      });
    }
    
    res.json({
      success: true,
      data: task
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/tasks
 * Create a new task
 */
app.post('/api/tasks', async (req, res) => {
  try {
    const { title, description, completed } = req.body;
    
    if (!title) {
      return res.status(400).json({
        success: false,
        error: 'Title is required'
      });
    }
    
    const taskData = {
      title,
      description: description || '',
      completed: completed || false
    };
    
    const newTask = await db.createTask(taskData);
    
    res.status(201).json({
      success: true,
      data: newTask,
      message: 'Task created successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * PUT /api/tasks/:id
 * Update a task
 */
app.put('/api/tasks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const taskId = parseInt(id);
    
    if (isNaN(taskId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid task ID'
      });
    }
    
    const { title, description, completed } = req.body;
    
    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (completed !== undefined) updateData.completed = completed;
    
    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No valid fields to update'
      });
    }
    
    const updatedTask = await db.updateTask(taskId, updateData);
    
    if (!updatedTask) {
      return res.status(404).json({
        success: false,
        error: 'Task not found'
      });
    }
    
    res.json({
      success: true,
      data: updatedTask,
      message: 'Task updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * DELETE /api/tasks/:id
 * Delete a task
 */
app.delete('/api/tasks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const taskId = parseInt(id);
    
    if (isNaN(taskId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid task ID'
      });
    }
    
    const deleted = await db.deleteTask(taskId);
    
    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: 'Task not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Task deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * PATCH /api/tasks/:id/complete
 * Mark a task as completed
 */
app.patch('/api/tasks/:id/complete', async (req, res) => {
  try {
    const { id } = req.params;
    const taskId = parseInt(id);
    
    if (isNaN(taskId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid task ID'
      });
    }
    
    const completedTask = await db.markTaskCompleted(taskId);
    
    if (!completedTask) {
      return res.status(404).json({
        success: false,
        error: 'Task not found'
      });
    }
    
    res.json({
      success: true,
      data: completedTask,
      message: 'Task marked as completed'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * PATCH /api/tasks/:id/incomplete
 * Mark a task as incomplete
 */
app.patch('/api/tasks/:id/incomplete', async (req, res) => {
  try {
    const { id } = req.params;
    const taskId = parseInt(id);
    
    if (isNaN(taskId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid task ID'
      });
    }
    
    const incompleteTask = await db.markTaskIncomplete(taskId);
    
    if (!incompleteTask) {
      return res.status(404).json({
        success: false,
        error: 'Task not found'
      });
    }
    
    res.json({
      success: true,
      data: incompleteTask,
      message: 'Task marked as incomplete'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is healthy',
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Received SIGINT, shutting down gracefully...');
  await db.disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Received SIGTERM, shutting down gracefully...');
  await db.disconnect();
  process.exit(0);
});

// Start the server
startServer();
