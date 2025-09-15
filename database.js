const mysql = require('mysql2/promise');
const config = require('./config');

class TaskDatabase {
  constructor() {
    this.connection = null;
  }

  /**
   * Connect to the MySQL database
   */
  async connect() {
    try {
      this.connection = await mysql.createConnection(config);
      console.log('✅ Connected to MySQL database successfully');
    } catch (error) {
      console.error('❌ Database connection failed:', error.message);
      throw error;
    }
  }

  /**
   * Disconnect from the database
   */
  async disconnect() {
    if (this.connection) {
      await this.connection.end();
      this.connection = null;
      console.log('🔌 Disconnected from database');
    }
  }

  /**
   * Create a new task
   * @param {Object} taskData - Task data {title, description, completed}
   * @returns {Object} Created task with ID and timestamps
   */
  async createTask(taskData) {
    try {
      const { title, description = '', completed = false } = taskData;
      
      if (!title) {
        throw new Error('Title is required');
      }

      const query = `
        INSERT INTO task (title, description, completed) 
        VALUES (?, ?, ?)
      `;
      
      const [result] = await this.connection.execute(query, [title, description, completed]);
      
      // Return the created task
      return await this.getTaskById(result.insertId);
    } catch (error) {
      console.error('Error creating task:', error.message);
      throw error;
    }
  }

  /**
   * Get all tasks
   * @param {Object} filters - Optional filters {completed, limit, offset}
   * @returns {Array} Array of tasks
   */
  async getAllTasks(filters = {}) {
    try {
      let query = 'SELECT * FROM task';
      const params = [];

      // Add filters
      if (filters.completed !== undefined) {
        query += ' WHERE completed = ?';
        params.push(filters.completed);
      }

      // Add ordering
      query += ' ORDER BY created_at DESC';

      // Add pagination
      if (filters.limit) {
        const limit = parseInt(filters.limit, 10);
        query += ` LIMIT ${limit}`;
        
        if (filters.offset) {
          const offset = parseInt(filters.offset, 10);
          query += ` OFFSET ${offset}`;
        }
      }

      const [rows] = await this.connection.execute(query, params);
      return rows;
    } catch (error) {
      console.error('Error fetching tasks:', error.message);
      throw error;
    }
  }

  /**
   * Get a task by ID
   * @param {number} id - Task ID
   * @returns {Object|null} Task object or null if not found
   */
  async getTaskById(id) {
    try {
      if (id === undefined || id === null) {
        throw new Error('Task ID is required');
      }
      
      const query = 'SELECT * FROM task WHERE id = ?';
      const [rows] = await this.connection.execute(query, [id]);
      
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      console.error('Error fetching task by ID:', error.message);
      throw error;
    }
  }

  /**
   * Update a task
   * @param {number} id - Task ID
   * @param {Object} updateData - Data to update {title, description, completed}
   * @returns {Object|null} Updated task or null if not found
   */
  async updateTask(id, updateData) {
    try {
      if (id === undefined || id === null) {
        throw new Error('Task ID is required');
      }

      const allowedFields = ['title', 'description', 'completed'];
      const updates = [];
      const values = [];

      // Build dynamic update query
      for (const [key, value] of Object.entries(updateData)) {
        if (allowedFields.includes(key) && value !== undefined) {
          updates.push(`${key} = ?`);
          values.push(value);
        }
      }

      if (updates.length === 0) {
        throw new Error('No valid fields to update');
      }

      values.push(id);
      const query = `UPDATE task SET ${updates.join(', ')} WHERE id = ?`;

      const [result] = await this.connection.execute(query, values);

      if (result.affectedRows === 0) {
        return null; // Task not found
      }

      // Return updated task
      return await this.getTaskById(id);
    } catch (error) {
      console.error('Error updating task:', error.message);
      throw error;
    }
  }

  /**
   * Delete a task
   * @param {number} id - Task ID
   * @returns {boolean} True if deleted, false if not found
   */
  async deleteTask(id) {
    try {
      if (id === undefined || id === null) {
        throw new Error('Task ID is required');
      }

      const query = 'DELETE FROM task WHERE id = ?';
      const [result] = await this.connection.execute(query, [id]);
      
      return result.affectedRows > 0;
    } catch (error) {
      console.error('Error deleting task:', error.message);
      throw error;
    }
  }

  /**
   * Mark a task as completed
   * @param {number} id - Task ID
   * @returns {Object|null} Updated task or null if not found
   */
  async markTaskCompleted(id) {
    return await this.updateTask(id, { completed: true });
  }

  /**
   * Mark a task as incomplete
   * @param {number} id - Task ID
   * @returns {Object|null} Updated task or null if not found
   */
  async markTaskIncomplete(id) {
    return await this.updateTask(id, { completed: false });
  }

  /**
   * Get task statistics
   * @returns {Object} Task statistics
   */
  async getTaskStats() {
    try {
      const queries = [
        'SELECT COUNT(*) as total FROM task',
        'SELECT COUNT(*) as completed FROM task WHERE completed = true',
        'SELECT COUNT(*) as pending FROM task WHERE completed = false'
      ];

      const [totalResult] = await this.connection.execute(queries[0]);
      const [completedResult] = await this.connection.execute(queries[1]);
      const [pendingResult] = await this.connection.execute(queries[2]);

      return {
        total: totalResult[0].total,
        completed: completedResult[0].completed,
        pending: pendingResult[0].pending
      };
    } catch (error) {
      console.error('Error fetching task statistics:', error.message);
      throw error;
    }
  }
}

module.exports = TaskDatabase;
