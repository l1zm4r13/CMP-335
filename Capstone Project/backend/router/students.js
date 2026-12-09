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

// GET student by ID
router.get('/:id', function(req, res) {

    // Extract the student ID from the URL
    const id = Number(req.params.id);

    // Validate the student ID
    if (!/^[1-9]\d*$/.test(req.params.id) ||
        !Number.isInteger(id) ||
        String(id) !== req.params.id ||
        id > 2147483647) {
        return res.status(400).json({
            message: "Invalid student ID"
        });
    }

    // SQL statement to retrieve a specific student
    const sql = "SELECT * FROM Student WHERE student_id = ?";

    // Execute the SQL statement
    con.query(sql, [id], function(err, result) {

        // Handle database errors
        if (err) {
            console.error(err);
            return res.status(500).json({
                message: "Error retrieving student"
            });
        }

        // Validate that the student exists
        if (result.length === 0) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        // Return the requested student as JSON
        res.status(200).json(result[0]);
    });
});

// POST a new student
router.post('/', function(req, res) {

    // Extract student information from the request body
    const { last_name, first_name, email } = req.body || {};

    // Validate the required last name
    if (typeof last_name !== "string" || last_name.trim() === "") {
        return res.status(400).json({
            message: "Last name is required"
        });
    }

    // Validate the required first name
    if (typeof first_name !== "string" || first_name.trim() === "") {
        return res.status(400).json({
            message: "First name is required"
        });
    }

    // Validate the maximum length of the names
    if (last_name.trim().length > 50 || first_name.trim().length > 50) {
        return res.status(400).json({
            message: "Names cannot exceed 50 characters"
        });
    }

    // Validate the optional email
    if (email !== undefined && email !== null) {
        if (typeof email !== "string" || email.trim().length > 255) {
            return res.status(400).json({
                message: "Invalid email value"
            });
        }
    }

    // SQL statement to insert a new student
    const sql = "INSERT INTO Student (last_name, first_name, email) VALUES (?, ?, ?)";

    // Prepare the student values
    const values = [
        last_name.trim(),
        first_name.trim(),
        email ? email.trim() || null : null
    ];

    // Execute the SQL statement
    con.query(sql, values, function(err, result) {

        // Handle database errors
        if (err) {
            console.error(err);
            return res.status(500).json({
                message: "Error creating student"
            });
        }

        // Return a successful response with the generated student ID
        res.status(201).json({
            message: "Student created successfully",
            student_id: result.insertId
        });
    });
});

// PUT - Update an existing student by ID
router.put('/:id', function(req, res) {

    // Extract the student ID from the URL
    const id = Number(req.params.id);

    // Validate the student ID
    if (!/^[1-9]\d*$/.test(req.params.id) ||
        !Number.isInteger(id) ||
        String(id) !== req.params.id ||
        id > 2147483647) {
        return res.status(400).json({
            message: "Invalid student ID"
        });
    }

    // Extract student information from the request body
    const { last_name, first_name, email } = req.body || {};

    // Validate the required last name
    if (typeof last_name !== "string" || last_name.trim() === "") {
        return res.status(400).json({
            message: "Last name is required"
        });
    }

    // Validate the required first name
    if (typeof first_name !== "string" || first_name.trim() === "") {
        return res.status(400).json({
            message: "First name is required"
        });
    }

    // Validate the maximum length of the names
    if (last_name.trim().length > 50 ||
        first_name.trim().length > 50) {
        return res.status(400).json({
            message: "Names cannot exceed 50 characters"
        });
    }

    // Validate the optional email
    if (email !== undefined && email !== null) {
        if (typeof email !== "string" ||
            email.trim().length > 255) {
            return res.status(400).json({
                message: "Invalid email value"
            });
        }
    }

    // SQL statement to verify that the student exists
    const checkSql = "SELECT student_id FROM Student WHERE student_id = ?";

    // Execute the existence check
    con.query(checkSql, [id], function(err, result) {

        // Handle database errors
        if (err) {
            console.error(err);
            return res.status(500).json({
                message: "Error verifying student"
            });
        }

        // Validate that the student exists
        if (result.length === 0) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        // SQL statement to update the student
        const sql = "UPDATE Student SET last_name = ?, first_name = ?, email = ? WHERE student_id = ?";

        // Prepare the updated student values
        const values = [
            last_name.trim(),
            first_name.trim(),
            email ? email.trim() || null : null,
            id
        ];

        // Execute the SQL UPDATE using a prepared statement
        con.execute(sql, values, function(err, result) {

            // Handle database errors
            if (err) {
                console.error(err);
                return res.status(500).json({
                    message: "Error updating student"
                });
            }

            // Check that the student still exists
            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Student not found"
                });
            }

            // Return a successful update response
            res.status(200).json({
                message: "Student updated successfully",
                student_id: id
            });
        });
    });
});

// DELETE - Delete an existing student by ID
router.delete('/:id', function(req, res) {

    // Extract the student ID from the URL
    const id = Number(req.params.id);

    // Validate the student ID
    if (!/^[1-9]\d*$/.test(req.params.id) ||
        !Number.isInteger(id) ||
        String(id) !== req.params.id ||
        id > 2147483647) {
        return res.status(400).json({
            message: "Invalid student ID"
        });
    }

    // SQL statement to verify that the student exists
    const checkSql = "SELECT student_id FROM Student WHERE student_id = ?";

    // Execute the existence check
    con.query(checkSql, [id], function(err, result) {

        // Handle database errors
        if (err) {
            console.error(err);
            return res.status(500).json({
                message: "Error verifying student"
            });
        }

        // Validate that the student exists
        if (result.length === 0) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        // SQL statement to delete the student
        const sql = "DELETE FROM Student WHERE student_id = ?";

        // Execute the SQL DELETE using a prepared statement
        con.execute(sql, [id], function(err, result) {

            // Handle database errors
            if (err) {

                // Prevent deletion of registered students
                if (err.code === "ER_ROW_IS_REFERENCED_2") {
                    return res.status(409).json({
                        message: "Cannot delete a student with existing registrations"
                    });
                }

                console.error(err);
                return res.status(500).json({
                    message: "Error deleting student"
                });
            }

            // Check that the student was deleted
            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Student not found"
                });
            }

            // Return a successful deletion response
            res.status(200).json({
                message: "Student deleted successfully",
                student_id: id
            });
        });
    });
});

// Export the Student router
module.exports = router;