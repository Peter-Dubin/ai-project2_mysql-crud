-- Initialize the 'ia' database and create the 'task' table
USE ia;

CREATE TABLE IF NOT EXISTS task (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert some sample data
INSERT INTO task (title, description, completed) VALUES
('Learn Docker', 'Learn how to use Docker containers', false),
('Setup MySQL', 'Configure MySQL database with proper schema', true),
('Implement CRUD', 'Create CRUD operations for task management', false),
('Write Tests', 'Create comprehensive test suite', false),
('Documentation', 'Write README and documentation', false);
