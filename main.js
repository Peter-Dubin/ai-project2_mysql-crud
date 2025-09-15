const TaskDatabase = require('./database');

/**
 * Main application that demonstrates CRUD operations
 */
async function main() {
  const db = new TaskDatabase();
  
  try {
    console.log('🚀 Starting MySQL CRUD Application Demo\n');
    
    // Connect to database
    await db.connect();
    
    // Display initial tasks
    console.log('📋 Initial Tasks:');
    const initialTasks = await db.getAllTasks();
    displayTasks(initialTasks);
    
    // Create a new task
    console.log('\n➕ Creating a new task...');
    const newTask = await db.createTask({
      title: 'Complete Project Demo',
      description: 'Demonstrate all CRUD operations in the application',
      completed: false
    });
    console.log('✅ Created task:', formatTask(newTask));
    
    // Get task statistics
    console.log('\n📊 Task Statistics:');
    const stats = await db.getTaskStats();
    console.log(`Total: ${stats.total}, Completed: ${stats.completed}, Pending: ${stats.pending}`);
    
    // Update a task
    console.log('\n✏️ Updating task...');
    const updatedTask = await db.updateTask(newTask.id, {
      description: 'Successfully demonstrated all CRUD operations!',
      completed: true
    });
    console.log('✅ Updated task:', formatTask(updatedTask));
    
    // Get only completed tasks
    console.log('\n✅ Completed Tasks:');
    const completedTasks = await db.getAllTasks({ completed: true });
    displayTasks(completedTasks);
    
    // Get only pending tasks
    console.log('\n⏳ Pending Tasks:');
    const pendingTasks = await db.getAllTasks({ completed: false });
    displayTasks(pendingTasks);
    
    // Get a specific task by ID
    console.log('\n🔍 Getting task by ID...');
    const specificTask = await db.getTaskById(newTask.id);
    if (specificTask) {
      console.log('✅ Found task:', formatTask(specificTask));
    } else {
      console.log('❌ Task not found');
    }
    
    // Mark a task as incomplete
    console.log('\n🔄 Marking task as incomplete...');
    const incompleteTask = await db.markTaskIncomplete(newTask.id);
    if (incompleteTask) {
      console.log('✅ Task marked as incomplete:', formatTask(incompleteTask));
    }
    
    // Final statistics
    console.log('\n📊 Final Task Statistics:');
    const finalStats = await db.getTaskStats();
    console.log(`Total: ${finalStats.total}, Completed: ${finalStats.completed}, Pending: ${finalStats.pending}`);
    
    // Demonstrate pagination
    console.log('\n📄 Pagination Demo (first 3 tasks):');
    const paginatedTasks = await db.getAllTasks({ limit: 3 });
    displayTasks(paginatedTasks);
    
    // Clean up - delete the demo task
    console.log('\n🗑️ Cleaning up demo task...');
    const deleted = await db.deleteTask(newTask.id);
    if (deleted) {
      console.log('✅ Demo task deleted successfully');
    } else {
      console.log('❌ Failed to delete demo task');
    }
    
    console.log('\n🎉 CRUD operations demo completed successfully!');
    
  } catch (error) {
    console.error('❌ Error in main application:', error.message);
    if (process.env.NODE_ENV !== 'test') {
      process.exit(1);
    }
    throw error;
  } finally {
    // Always disconnect from database
    await db.disconnect();
  }
}

/**
 * Display an array of tasks in a formatted way
 * @param {Array} tasks - Array of task objects
 */
function displayTasks(tasks) {
  if (tasks.length === 0) {
    console.log('   No tasks found');
    return;
  }
  
  tasks.forEach(task => {
    console.log(`   ${formatTask(task)}`);
  });
}

/**
 * Format a single task for display
 * @param {Object} task - Task object
 * @returns {string} Formatted task string
 */
function formatTask(task) {
  const status = task.completed ? '✅' : '⏳';
  const createdDate = new Date(task.created_at).toLocaleDateString();
  return `[${task.id}] ${status} ${task.title} - ${task.description} (Created: ${createdDate})`;
}

/**
 * Handle graceful shutdown
 */
process.on('SIGINT', async () => {
  console.log('\n🛑 Received SIGINT, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Received SIGTERM, shutting down gracefully...');
  process.exit(0);
});

// Run the main application
if (require.main === module) {
  main().catch(error => {
    console.error('💥 Unhandled error:', error);
    process.exit(1);
  });
}

module.exports = { main, displayTasks, formatTask };
