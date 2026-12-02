// Import the Express package
const express = require('express');

// Create an Express Router
const router = express.Router();

// Import the database connection
const con = require('../db');

// GET all students
router.get('/', function(req, res) {

    // SQL statement to retrieve all students
    const sql = "SELECT * FROM Student";

    // Execute the SQL statement
    con.query(sql, function(err, result) {

        // Handle database errors
        if (err) {
            console.error(err);
            return res.status(500).json({
                message: "Error retrieving students"
            });
        }

        // Return all students as JSON
        res.status(200).json(result);
    });
});

// Export the Student router
module.exports = router;