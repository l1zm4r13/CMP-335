// Import the Express package
const express = require('express');

// Import the Student routes
const studentRoutes = require('./router/students');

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

// Start the Express server
app.listen(port, function() {
    console.log("Server running at http://localhost:" + port);
});