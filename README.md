# MySQL CRUD Application

A complete Node.js application that demonstrates CRUD (Create, Read, Update, Delete) operations with MySQL database using Docker Compose.

## 🏗️ Project Structure

```
├── docker-compose.yml      # Docker Compose configuration
├── init.sql               # Database initialization script
├── package.json           # Node.js dependencies and scripts
├── config.js              # Database configuration
├── database.js            # CRUD operations module
├── main.js                # Console application file
├── server.js              # HTTP server with REST API
├── api-tests.http         # HTTP requests for testing API endpoints
├── database.test.js       # Database operations tests
├── main.test.js           # Main application tests
├── jest.config.js         # Jest testing configuration
├── jest.setup.js          # Jest setup file
└── README.md              # This file
```

## 🚀 Features

- **Docker Compose Setup**: Easy database deployment with MySQL 8.0
- **Complete CRUD Operations**: Create, Read, Update, Delete tasks
- **Database Schema**: Properly structured task table with timestamps
- **Error Handling**: Comprehensive error handling and validation
- **Testing Suite**: Full test coverage with Jest
- **Statistics**: Task statistics and filtering capabilities
- **Pagination**: Support for paginated results

## 📋 Database Schema

The application uses a MySQL database named `ia` with a `task` table:

```sql
CREATE TABLE task (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

## 🛠️ Prerequisites

- Docker and Docker Compose
- Node.js (v14 or higher)
- npm or yarn

## 📦 Installation

1. **Clone or download the project files**

2. **Install Node.js dependencies:**
   ```bash
   npm install
   ```

3. **Start the MySQL database using Docker Compose:**
   ```bash
   npm run docker:up
   ```

   Or manually:
   ```bash
   docker-compose up -d
   ```

4. **Verify the database is running:**
   ```bash
   npm run docker:logs
   ```

## 🎯 Usage

### Running the Application

#### Option 1: Console Application
```bash
npm start
```

This will run the main application that demonstrates all CRUD operations in the console.

#### Option 2: HTTP Server with REST API
```bash
npm run server
```

This will start an HTTP server on `http://localhost:3000` with REST endpoints for all CRUD operations.

### Available Scripts

- `npm start` - Run the console application
- `npm run server` - Start HTTP server with REST API
- `npm test` - Run the test suite
- `npm run test:watch` - Run tests in watch mode
- `npm run test:coverage` - Run tests with coverage report
- `npm run docker:up` - Start MySQL container
- `npm run docker:down` - Stop MySQL container
- `npm run docker:logs` - View MySQL container logs

## 🌐 REST API Endpoints

### Starting the HTTP Server

```bash
# Start the HTTP server
npm run server

# Server will start on http://localhost:3000
# Available endpoints will be displayed in the console
```

### Available Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | Get all tasks (with optional filtering) |
| GET | `/api/tasks/:id` | Get a specific task by ID |
| POST | `/api/tasks` | Create a new task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |
| GET | `/api/tasks/stats` | Get task statistics |
| PATCH | `/api/tasks/:id/complete` | Mark task as completed |
| PATCH | `/api/tasks/:id/incomplete` | Mark task as incomplete |
| GET | `/health` | Health check endpoint |

### Query Parameters

#### GET /api/tasks
- `completed` (boolean) - Filter by completion status
- `limit` (number) - Limit number of results
- `offset` (number) - Skip number of results (for pagination)

### Example API Calls

#### Create a Task
```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Learn REST API", "description": "Test API endpoints", "completed": false}'
```

#### Get All Tasks
```bash
curl http://localhost:3000/api/tasks
```

#### Update a Task
```bash
curl -X PUT http://localhost:3000/api/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{"title": "Updated Title", "completed": true}'
```

## 🧪 Testing with REST Client Extension

### Prerequisites

1. Install the **REST Client** extension in VS Code
2. Start the HTTP server: `npm run server`
3. Open the `api-tests.http` file in VS Code

### Using the .http File

The `api-tests.http` file contains comprehensive test cases for all API endpoints. Here's how to use it:

#### Basic Usage

1. **Open the file**: Open `api-tests.http` in VS Code
2. **Start the server**: Run `npm run server` in your terminal
3. **Send requests**: Click the "Send Request" button above any HTTP request
4. **View responses**: Responses will appear in a new panel

#### Test Categories

The `.http` file is organized into sections:

- **GET Operations**: Test all read operations
- **POST Operations**: Test task creation
- **PUT Operations**: Test task updates
- **PATCH Operations**: Test specific status changes
- **DELETE Operations**: Test task deletion
- **Comprehensive Test Sequence**: End-to-end testing workflow
- **Error Testing**: Test error scenarios

#### Example Test Sequence

```http
### Step 1: Check initial state
GET {{baseUrl}}/tasks/stats

### Step 2: Create a test task
POST {{baseUrl}}/tasks
Content-Type: {{contentType}}

{
  "title": "API Test Task",
  "description": "This task will be used for testing",
  "completed": false
}
```

#### Variables

The file uses variables for easy configuration:

- `@baseUrl` - API base URL (default: `http://localhost:3000/api`)
- `@contentType` - Content type for JSON requests
- `{{taskId}}` - Placeholder for actual task IDs

#### Tips for Testing

1. **Sequential Testing**: Run requests in order for the comprehensive test sequence
2. **Replace IDs**: Update `{{taskId}}` with actual task IDs from responses
3. **Check Responses**: Always verify the response status and data
4. **Error Testing**: Test invalid inputs to ensure proper error handling

#### Sample Response Format

```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Test Task",
    "description": "Task description",
    "completed": false,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  },
  "message": "Task created successfully"
}
```

## 🔧 API Reference

### TaskDatabase Class

#### Connection Methods

```javascript
const db = new TaskDatabase();

// Connect to database
await db.connect();

// Disconnect from database
await db.disconnect();
```

#### CRUD Operations

```javascript
// Create a new task
const task = await db.createTask({
  title: 'Learn Docker',
  description: 'Study Docker containers',
  completed: false
});

// Get all tasks
const allTasks = await db.getAllTasks();

// Get tasks with filters
const completedTasks = await db.getAllTasks({ completed: true });
const paginatedTasks = await db.getAllTasks({ limit: 10, offset: 0 });

// Get task by ID
const task = await db.getTaskById(1);

// Update a task
const updatedTask = await db.updateTask(1, {
  title: 'Updated Title',
  completed: true
});

// Delete a task
const deleted = await db.deleteTask(1);
```

#### Helper Methods

```javascript
// Mark task as completed
const completedTask = await db.markTaskCompleted(1);

// Mark task as incomplete
const incompleteTask = await db.markTaskIncomplete(1);

// Get task statistics
const stats = await db.getTaskStats();
// Returns: { total: 10, completed: 6, pending: 4 }
```

## 🧪 Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Test Coverage

The test suite includes:

- **Database Operations**: All CRUD operations
- **Error Handling**: Connection errors, validation errors
- **Edge Cases**: Empty results, invalid inputs
- **Statistics**: Task statistics calculations
- **Integration**: End-to-end application flow

### Test Structure

- `database.test.js` - Tests for the TaskDatabase class
- `main.test.js` - Tests for the main application logic
- `jest.config.js` - Jest configuration
- `jest.setup.js` - Test setup and utilities

## 🐳 Docker Configuration

### Docker Compose Services

- **MySQL 8.0**: Database server
- **Port**: 3307 (mapped from container port 3306)
- **Database**: `ia`
- **User**: `iauser`
- **Password**: `iapassword`

### Environment Variables

You can customize the database configuration by setting environment variables:

```bash
DB_HOST=localhost
DB_PORT=3307
DB_USER=iauser
DB_PASSWORD=iapassword
DB_NAME=ia
```

## 🔍 Database Connection

The application connects to MySQL using the following configuration:

```javascript
{
  host: 'localhost',
  port: 3307,
  user: 'iauser',
  password: 'iapassword',
  database: 'ia',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
}
```

## 📊 Sample Data

The database is initialized with sample tasks:

- Learn Docker
- Setup MySQL
- Implement CRUD
- Write Tests
- Documentation

## 🚨 Error Handling

The application includes comprehensive error handling:

- **Connection Errors**: Database connection failures
- **Validation Errors**: Missing required fields
- **SQL Errors**: Database operation failures
- **Graceful Shutdown**: Proper cleanup on exit

## 🧹 Cleanup

### Stop Docker Containers

```bash
npm run docker:down
```

Or manually:
```bash
docker-compose down
```

### Remove Docker Volumes

```bash
docker-compose down -v
```

## 🔧 Development

### Adding New Features

1. Update the database schema in `init.sql` if needed
2. Add new methods to the `TaskDatabase` class
3. Write tests for new functionality
4. Update the main application to demonstrate new features
5. Update this README

### Code Style

- Use async/await for database operations
- Include proper error handling
- Write comprehensive tests
- Add JSDoc comments for functions
- Follow consistent naming conventions

## 📝 License

This project is licensed under the MIT License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📞 Support

If you encounter any issues:

1. Check that Docker is running
2. Verify the MySQL container is up: `npm run docker:logs`
3. Ensure all dependencies are installed: `npm install`
4. Check the test suite: `npm test`

## 🎉 Success Criteria

✅ Docker Compose setup with MySQL database  
✅ Database schema with proper table structure  
✅ Complete CRUD operations module  
✅ Main application demonstrating all operations  
✅ Comprehensive testing suite  
✅ Detailed documentation  

---

**Happy coding! 🚀**
