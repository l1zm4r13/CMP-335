
// Import the Express package
const express = require('express');

// Create an Express Router
const router = express.Router();

// Import the database connection
const con = require('../db');


// GET - Retrieve all faculty members
router.get('/', function(req, res) {

    // SQL statement to retrieve all faculty members
    const sql = "SELECT * FROM Faculty";

    // Execute the SQL statement
    con.query(sql, function(err, result) {

        // Handle database errors
        if (err) {
            console.error(err);
            return res.status(500).json({
                message: "Error retrieving faculty"
            });
        }

        // Return all faculty members as JSON
        res.status(200).json(result);
    });
});


// GET - Retrieve a faculty member by ID
router.get('/:id', function(req, res) {

    // Extract the faculty ID from the URL
    const id = Number(req.params.id);

    // Validate the faculty ID
    if (!/^[1-9]\d*$/.test(req.params.id) ||
        !Number.isInteger(id) ||
        String(id) !== req.params.id ||
        id > 2147483647) {
        return res.status(400).json({
            message: "Invalid faculty ID"
        });
    }

    // SQL statement to retrieve a specific faculty member
    const sql = "SELECT * FROM Faculty WHERE faculty_id = ?";

    // Execute the SQL statement
    con.execute(sql, [id], function(err, result) {

        // Handle database errors
        if (err) {
            console.error(err);
            return res.status(500).json({
                message: "Error retrieving faculty member"
            });
        }

        // Validate that the faculty member exists
        if (result.length === 0) {
            return res.status(404).json({
                message: "Faculty member not found"
            });
        }

        // Return the requested faculty member
        res.status(200).json(result[0]);
    });
});


// POST - Create a new faculty member
router.post('/', function(req, res) {

    // Extract faculty information from the request body
    const { last_name, first_name, email } = req.body || {};

    // Validate the required last name
    if (typeof last_name !== "string" ||
        last_name.trim() === "") {
        return res.status(400).json({
            message: "Last name is required"
        });
    }

    // Validate the required first name
    if (typeof first_name !== "string" ||
        first_name.trim() === "") {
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

    // SQL statement to insert a faculty member
    const sql = "INSERT INTO Faculty (last_name, first_name, email) VALUES (?, ?, ?)";

    // Prepare the faculty values
    const values = [
        last_name.trim(),
        first_name.trim(),
        email ? email.trim() || null : null
    ];

    // Execute the SQL statement
    con.execute(sql, values, function(err, result) {

        // Handle database errors
        if (err) {
            console.error(err);
            return res.status(500).json({
                message: "Error creating faculty member"
            });
        }

        // Return the generated faculty ID
        res.status(201).json({
            message: "Faculty member created successfully",
            faculty_id: result.insertId
        });
    });
});


// PUT - Update an existing faculty member
router.put('/:id', function(req, res) {

    // Extract the faculty ID from the URL
    const id = Number(req.params.id);

    // Validate the faculty ID
    if (!/^[1-9]\d*$/.test(req.params.id) ||
        !Number.isInteger(id) ||
        String(id) !== req.params.id ||
        id > 2147483647) {
        return res.status(400).json({
            message: "Invalid faculty ID"
        });
    }

    // Extract faculty information from the request body
    const { last_name, first_name, email } = req.body || {};

    // Validate the required last name
    if (typeof last_name !== "string" ||
        last_name.trim() === "") {
        return res.status(400).json({
            message: "Last name is required"
        });
    }

    // Validate the required first name
    if (typeof first_name !== "string" ||
        first_name.trim() === "") {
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

    // Verify that the faculty member exists
    const checkSql = "SELECT faculty_id FROM Faculty WHERE faculty_id = ?";

    con.execute(checkSql, [id], function(err, result) {

        // Handle database errors
        if (err) {
            console.error(err);
            return res.status(500).json({
                message: "Error verifying faculty member"
            });
        }

        // Validate that the faculty member exists
        if (result.length === 0) {
            return res.status(404).json({
                message: "Faculty member not found"
            });
        }

        // SQL statement to update the faculty member
        const sql = "UPDATE Faculty SET last_name = ?, first_name = ?, email = ? WHERE faculty_id = ?";

        // Prepare the updated values
        const values = [
            last_name.trim(),
            first_name.trim(),
            email ? email.trim() || null : null,
            id
        ];

        // Execute the SQL UPDATE
        con.execute(sql, values, function(err, result) {

            // Handle database errors
            if (err) {
                console.error(err);
                return res.status(500).json({
                    message: "Error updating faculty member"
                });
            }

            // Check that the faculty member still exists
            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Faculty member not found"
                });
            }

            // Return a successful update response
            res.status(200).json({
                message: "Faculty member updated successfully",
                faculty_id: id
            });
        });
    });
});


// DELETE - Delete an existing faculty member
router.delete('/:id', function(req, res) {

    // Extract the faculty ID from the URL
    const id = Number(req.params.id);

    // Validate the faculty ID
    if (!/^[1-9]\d*$/.test(req.params.id) ||
        !Number.isInteger(id) ||
        String(id) !== req.params.id ||
        id > 2147483647) {
        return res.status(400).json({
            message: "Invalid faculty ID"
        });
    }

    // Verify that the faculty member exists
    const checkSql = "SELECT faculty_id FROM Faculty WHERE faculty_id = ?";

    con.execute(checkSql, [id], function(err, result) {

        // Handle database errors
        if (err) {
            console.error(err);
            return res.status(500).json({
                message: "Error verifying faculty member"
            });
        }

        // Validate that the faculty member exists
        if (result.length === 0) {
            return res.status(404).json({
                message: "Faculty member not found"
            });
        }

        // SQL statement to delete the faculty member
        const sql = "DELETE FROM Faculty WHERE faculty_id = ?";

        // Execute the SQL DELETE
        con.execute(sql, [id], function(err, result) {

            // Handle database errors
            if (err) {

                // Prevent deletion of assigned faculty
                if (err.code === "ER_ROW_IS_REFERENCED_2") {
                    return res.status(409).json({
                        message: "Cannot delete a faculty member assigned to courses"
                    });
                }

                console.error(err);
                return res.status(500).json({
                    message: "Error deleting faculty member"
                });
            }

            // Check that the faculty member was deleted
            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Faculty member not found"
                });
            }

            // Return a successful deletion response
            res.status(200).json({
                message: "Faculty member deleted successfully",
                faculty_id: id
            });
        });
    });
});


// Export the Faculty router
module.exports = router;
