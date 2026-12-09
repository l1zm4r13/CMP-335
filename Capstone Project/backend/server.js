
// Import the Express package
const express = require('express');

// Import the Student routes
const studentRoutes = require('./router/students');

// Import the Faculty routes
const facultyRoutes = require('./router/faculty');

// Import the Course routes
const courseRoutes = require('./router/courses');

// Import the Registration routes
const registrationRoutes = require('./router/registrations');

// Create an Express application
const app = express();

// Define the server port
const port = 3000;

// Middleware to parse JSON request bodies
app.use(express.json());

// Create a test route
app.get('/', function(req, res) {
    res.send("College Registration System API is running!");
});

// Register the Student routes
app.use('/api/students', studentRoutes);

// Register the Faculty routes
app.use('/api/faculty', facultyRoutes);

// Register the Course routes
app.use('/api/courses', courseRoutes);

// Register the Registration routes
app.use('/api/registrations', registrationRoutes);

// Start the Express server
app.listen(port, function() {
    console.log("Server running at http://localhost:" + port);
});
