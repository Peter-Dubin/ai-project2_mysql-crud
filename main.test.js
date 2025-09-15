const { main, displayTasks, formatTask } = require('./main');
const TaskDatabase = require('./database');

// Mock the TaskDatabase class
jest.mock('./database');

describe('Main Application', () => {
  let mockDb;
  let consoleSpy;

  beforeEach(() => {
    // Create a mock instance
    mockDb = {
      connect: jest.fn(),
      disconnect: jest.fn(),
      getAllTasks: jest.fn(),
      createTask: jest.fn(),
      updateTask: jest.fn(),
      getTaskById: jest.fn(),
      markTaskIncomplete: jest.fn(),
      deleteTask: jest.fn(),
      getTaskStats: jest.fn()
    };

    // Mock the constructor to return our mock instance
    TaskDatabase.mockImplementation(() => mockDb);

    // Spy on console.log to capture output
    consoleSpy = jest.spyOn(console, 'log').mockImplementation();
  });

  afterEach(() => {
    jest.clearAllMocks();
    consoleSpy.mockRestore();
  });

  describe('formatTask', () => {
    test('should format task correctly', () => {
      const task = {
        id: 1,
        title: 'Test Task',
        description: 'Test Description',
        completed: true,
        created_at: '2024-01-01T00:00:00.000Z'
      };

      const formatted = formatTask(task);
      
      expect(formatted).toContain('[1]');
      expect(formatted).toContain('✅');
      expect(formatted).toContain('Test Task');
      expect(formatted).toContain('Test Description');
      expect(formatted).toContain('Created:');
    });

    test('should format incomplete task correctly', () => {
      const task = {
        id: 2,
        title: 'Incomplete Task',
        description: 'Not done yet',
        completed: false,
        created_at: '2024-01-02T00:00:00.000Z'
      };

      const formatted = formatTask(task);
      
      expect(formatted).toContain('[2]');
      expect(formatted).toContain('⏳');
      expect(formatted).toContain('Incomplete Task');
    });
  });

  describe('displayTasks', () => {
    test('should display tasks correctly', () => {
      const tasks = [
        {
          id: 1,
          title: 'Task 1',
          description: 'Description 1',
          completed: true,
          created_at: '2024-01-01T00:00:00.000Z'
        },
        {
          id: 2,
          title: 'Task 2',
          description: 'Description 2',
          completed: false,
          created_at: '2024-01-02T00:00:00.000Z'
        }
      ];

      displayTasks(tasks);
      
      expect(consoleSpy).toHaveBeenCalledTimes(2);
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Task 1')
      );
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Task 2')
      );
    });

    test('should handle empty task array', () => {
      displayTasks([]);
      
      expect(consoleSpy).toHaveBeenCalledWith('   No tasks found');
    });
  });

  describe('main function', () => {
    test('should run successfully with all operations', async () => {
      // Setup mock responses
      const mockTasks = [
        { id: 1, title: 'Existing Task', description: 'Test', completed: false, created_at: '2024-01-01T00:00:00.000Z', updated_at: '2024-01-01T00:00:00.000Z' }
      ];
      
      const mockNewTask = {
        id: 2,
        title: 'Complete Project Demo',
        description: 'Demonstrate all CRUD operations in the application',
        completed: false,
        created_at: '2024-01-02T00:00:00.000Z',
        updated_at: '2024-01-02T00:00:00.000Z'
      };

      const mockUpdatedTask = {
        ...mockNewTask,
        completed: true,
        description: 'Successfully demonstrated all CRUD operations!'
      };

      const mockStats = { total: 5, completed: 3, pending: 2 };
      const mockFinalStats = { total: 4, completed: 2, pending: 2 };

      // Mock connect to actually log the connection message
      mockDb.connect.mockImplementation(() => {
        console.log('✅ Connected to MySQL database successfully');
        return Promise.resolve();
      });

      mockDb.getAllTasks
        .mockResolvedValueOnce(mockTasks) // Initial tasks
        .mockResolvedValueOnce([mockTasks[0]]) // Completed tasks
        .mockResolvedValueOnce([mockTasks[0]]) // Pending tasks
        .mockResolvedValueOnce(mockTasks.slice(0, 3)); // Paginated tasks

      mockDb.createTask.mockResolvedValue(mockNewTask);
      mockDb.getTaskStats
        .mockResolvedValueOnce(mockStats)
        .mockResolvedValueOnce(mockFinalStats);
      mockDb.updateTask.mockResolvedValue(mockUpdatedTask);
      mockDb.getTaskById.mockResolvedValue(mockNewTask);
      mockDb.markTaskIncomplete.mockResolvedValue({ ...mockNewTask, completed: false });
      mockDb.deleteTask.mockResolvedValue(true);

      // Run the main function
      await main();

      // Verify all database operations were called
      expect(mockDb.connect).toHaveBeenCalled();
      expect(mockDb.getAllTasks).toHaveBeenCalledTimes(4);
      expect(mockDb.createTask).toHaveBeenCalledWith({
        title: 'Complete Project Demo',
        description: 'Demonstrate all CRUD operations in the application',
        completed: false
      });
      expect(mockDb.getTaskStats).toHaveBeenCalledTimes(2);
      expect(mockDb.updateTask).toHaveBeenCalledWith(2, {
        description: 'Successfully demonstrated all CRUD operations!',
        completed: true
      });
      expect(mockDb.getTaskById).toHaveBeenCalledWith(2);
      expect(mockDb.markTaskIncomplete).toHaveBeenCalledWith(2);
      expect(mockDb.deleteTask).toHaveBeenCalledWith(2);
      expect(mockDb.disconnect).toHaveBeenCalled();

      // Verify console output contains expected messages
      const consoleCalls = consoleSpy.mock.calls.flat();
      
      expect(consoleCalls.some(call => 
        typeof call === 'string' && call.includes('🚀 Starting MySQL CRUD Application Demo')
      )).toBe(true);
      
      expect(consoleCalls.some(call => 
        typeof call === 'string' && call.includes('✅ Connected to MySQL database successfully')
      )).toBe(true);
      
      expect(consoleCalls.some(call => 
        typeof call === 'string' && call.includes('🎉 CRUD operations demo completed successfully!')
      )).toBe(true);
    });

    test('should handle database connection errors', async () => {
      const error = new Error('Connection failed');
      mockDb.connect.mockRejectedValue(error);

      await expect(main()).rejects.toThrow('Connection failed');
      expect(mockDb.disconnect).toHaveBeenCalled();
    });

    test('should handle database operation errors', async () => {
      mockDb.getAllTasks.mockRejectedValue(new Error('Database error'));

      await expect(main()).rejects.toThrow('Database error');
      expect(mockDb.disconnect).toHaveBeenCalled();
    });
  });
});
