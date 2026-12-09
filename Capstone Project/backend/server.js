
// Import the Express package
const express = require('express');

// Import the built-in path module
const path = require('path');

// Import the API routes
const studentRoutes = require('./router/students');
const facultyRoutes = require('./router/faculty');
const courseRoutes = require('./router/courses');
const registrationRoutes = require('./router/registrations');

// Create an Express application
const app = express();

// Define the server port
const port = 3000;

// Middleware to parse JSON request bodies
app.use(express.json());

// Register the API routes
app.use('/api/students', studentRoutes);
app.use('/api/faculty', facultyRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/registrations', registrationRoutes);

// Serve the frontend files
app.use(express.static(
    path.join(__dirname, '../frontend')
));

// Start the Express server
app.listen(port, function() {
    console.log("Server running at http://localhost:" + port);
});
