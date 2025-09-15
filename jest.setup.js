// Jest setup file for additional configuration

// Set NODE_ENV to test to prevent process.exit during tests
process.env.NODE_ENV = 'test';

// Increase timeout for database operations
jest.setTimeout(30000);

// Mock console methods to reduce noise during tests
global.console = {
  ...console,
  // Uncomment the line below if you want to suppress console.log during tests
  // log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};

// Global test utilities
global.testUtils = {
  // Helper to create a test task object
  createTestTask: (overrides = {}) => ({
    id: Math.floor(Math.random() * 1000),
    title: 'Test Task',
    description: 'Test Description',
    completed: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...overrides
  }),
  
  // Helper to create multiple test tasks
  createTestTasks: (count = 3) => {
    return Array.from({ length: count }, (_, index) => 
      global.testUtils.createTestTask({
        id: index + 1,
        title: `Test Task ${index + 1}`,
        description: `Description for task ${index + 1}`
      })
    );
  }
};
