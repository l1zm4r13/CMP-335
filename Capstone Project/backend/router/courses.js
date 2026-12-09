
// Import the Express package
const express = require('express');

// Create an Express Router
const router = express.Router();

// Import the database connection
const con = require('../db');


// -----------------------------------------
// VALIDATION FUNCTIONS
// -----------------------------------------

// Validate an ID from the URL
function isValidId(value) {

    const id = Number(value);

    return /^[1-9]\d*$/.test(value) &&
           Number.isInteger(id) &&
           String(id) === value &&
           id <= 2147483647;
}


// Validate Course information
function validateCourse(body) {

    const {
        course_number,
        course_name,
        faculty_id,
        enrollment_limit
    } = body || {};

    // Validate the required course number
    if (typeof course_number !== "string" ||
        course_number.trim() === "") {
        return "Course number is required";
    }

    // Validate the required course name
    if (typeof course_name !== "string" ||
        course_name.trim() === "") {
        return "Course name is required";
    }

    // Validate maximum field lengths
    if (course_number.trim().length > 20) {
        return "Course number cannot exceed 20 characters";
    }

    if (course_name.trim().length > 100) {
        return "Course name cannot exceed 100 characters";
    }

    // Validate the faculty ID
    if (!Number.isInteger(faculty_id) ||
        faculty_id <= 0 ||
        faculty_id > 2147483647) {
        return "Invalid faculty ID";
    }

    // Validate the enrollment limit
    if (!Number.isInteger(enrollment_limit) ||
        enrollment_limit <= 0 ||
        enrollment_limit > 2147483647) {
        return "Invalid enrollment limit";
    }

    // No validation errors
    return null;
}


// Reusable SQL JOIN statement
const courseSelect = `
    SELECT Course.*,
           Faculty.first_name AS faculty_first_name,
           Faculty.last_name AS faculty_last_name
    FROM Course
    INNER JOIN Faculty
        ON Course.faculty_id = Faculty.faculty_id
`;


// -----------------------------------------
// GET - Retrieve all courses
// -----------------------------------------

router.get('/', function(req, res) {

    con.query(courseSelect, function(err, result) {

        if (err) {
            console.error(err);
            return res.status(500).json({
                message: "Error retrieving courses"
            });
        }

        res.status(200).json(result);
    });
});


// -----------------------------------------
// GET - Retrieve courses by faculty ID
// -----------------------------------------

router.get('/faculty/:id', function(req, res) {

    // Validate the faculty ID
    if (!isValidId(req.params.id)) {
        return res.status(400).json({
            message: "Invalid faculty ID"
        });
    }

    const id = Number(req.params.id);

    // Verify that the faculty member exists
    const checkSql =
        "SELECT faculty_id FROM Faculty WHERE faculty_id = ?";

    con.execute(checkSql, [id], function(err, result) {

        if (err) {
            console.error(err);
            return res.status(500).json({
                message: "Error verifying faculty member"
            });
        }

        if (result.length === 0) {
            return res.status(404).json({
                message: "Faculty member not found"
            });
        }

        // Retrieve the faculty member's courses
        const sql = courseSelect +
            " WHERE Course.faculty_id = ?";

        con.execute(sql, [id], function(err, result) {

            if (err) {
                console.error(err);
                return res.status(500).json({
                    message: "Error retrieving faculty schedule"
                });
            }

            res.status(200).json(result);
        });
    });
});


// -----------------------------------------
// GET - Retrieve a course by ID
// -----------------------------------------

router.get('/:id', function(req, res) {

    // Validate the course ID
    if (!isValidId(req.params.id)) {
        return res.status(400).json({
            message: "Invalid course ID"
        });
    }

    const id = Number(req.params.id);

    const sql = courseSelect +
        " WHERE Course.course_id = ?";

    con.execute(sql, [id], function(err, result) {

        if (err) {
            console.error(err);
            return res.status(500).json({
                message: "Error retrieving course"
            });
        }

        if (result.length === 0) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        res.status(200).json(result[0]);
    });
});


// -----------------------------------------
// POST - Create a new course
// -----------------------------------------

router.post('/', function(req, res) {

    // Validate Course information
    const validationError = validateCourse(req.body);

    if (validationError) {
        return res.status(400).json({
            message: validationError
        });
    }

    const {
        course_number,
        course_name,
        faculty_id,
        enrollment_limit
    } = req.body;

    // Verify that the faculty member exists
    const checkSql =
        "SELECT faculty_id FROM Faculty WHERE faculty_id = ?";

    con.execute(checkSql, [faculty_id], function(err, result) {

        if (err) {
            console.error(err);
            return res.status(500).json({
                message: "Error verifying faculty member"
            });
        }

        if (result.length === 0) {
            return res.status(404).json({
                message: "Faculty member not found"
            });
        }

        // SQL statement to create a course
        const sql = `
            INSERT INTO Course
                (course_number, course_name,
                 faculty_id, enrollment_limit)
            VALUES (?, ?, ?, ?)
        `;

        const values = [
            course_number.trim(),
            course_name.trim(),
            faculty_id,
            enrollment_limit
        ];

        con.execute(sql, values, function(err, result) {

            if (err) {

                // Handle foreign key errors
                if (err.code === "ER_NO_REFERENCED_ROW_2") {
                    return res.status(404).json({
                        message: "Faculty member not found"
                    });
                }

                console.error(err);
                return res.status(500).json({
                    message: "Error creating course"
                });
            }

            res.status(201).json({
                message: "Course created successfully",
                course_id: result.insertId
            });
        });
    });
});



// -----------------------------------------
// PUT - Update an existing course
// -----------------------------------------

router.put('/:id', async function(req, res) {

    // Validate the course ID
    if (!isValidId(req.params.id)) {
        return res.status(400).json({
            message: "Invalid course ID"
        });
    }

    const id = Number(req.params.id);

    // Validate Course information
    const validationError = validateCourse(req.body);

    if (validationError) {
        return res.status(400).json({
            message: validationError
        });
    }

    const {
        course_number,
        course_name,
        faculty_id,
        enrollment_limit
    } = req.body;

    let connection;
    let reusable = true;

    try {

        // Obtain a dedicated database connection
        connection = await con.promise().getConnection();

        // Read the latest committed data
        await connection.query(
            "SET TRANSACTION ISOLATION LEVEL READ COMMITTED"
        );

        // Start the transaction
        await connection.beginTransaction();

        // Verify and lock the course
        const checkCourseSql = `
            SELECT course_id
            FROM Course
            WHERE course_id = ?
            FOR UPDATE
        `;

        const [courses] = await connection.execute(
            checkCourseSql, [id]
        );

        if (courses.length === 0) {

            await connection.rollback();

            return res.status(404).json({
                message: "Course not found"
            });
        }

        // Verify that the faculty member exists
        const checkFacultySql = `
            SELECT faculty_id
            FROM Faculty
            WHERE faculty_id = ?
        `;

        const [faculty] = await connection.execute(
            checkFacultySql, [faculty_id]
        );

        if (faculty.length === 0) {

            await connection.rollback();

            return res.status(404).json({
                message: "Faculty member not found"
            });
        }

        // Count existing student registrations
        const countSql = `
            SELECT COUNT(*) AS enrolled
            FROM StudentCourse
            WHERE course_id = ?
        `;

        const [registrations] =
            await connection.execute(
                countSql, [id]
            );

        const enrolled =
            Number(registrations[0].enrolled);

        // Prevent invalid enrollment limit reductions
        if (enrollment_limit < enrolled) {

            await connection.rollback();

            return res.status(409).json({
                message: "Enrollment limit cannot be lower than current enrollment"
            });
        }

        // Update the course
        const sql = `
            UPDATE Course
            SET course_number = ?,
                course_name = ?,
                faculty_id = ?,
                enrollment_limit = ?
            WHERE course_id = ?
        `;

        const values = [
            course_number.trim(),
            course_name.trim(),
            faculty_id,
            enrollment_limit,
            id
        ];

        await connection.execute(sql, values);

        // Save all changes
        await connection.commit();

        res.status(200).json({
            message: "Course updated successfully",
            course_id: id
        });

    } catch (err) {

        // Cancel uncommitted changes
        if (connection) {

            try {
                await connection.rollback();
            } catch (rollbackError) {

                console.error(rollbackError);

                reusable = false;
                connection.destroy();
            }
        }

        // Handle foreign key errors
        if (err.code === "ER_NO_REFERENCED_ROW_2") {
            return res.status(404).json({
                message: "Faculty member not found"
            });
        }

        // Handle concurrent database conflicts
        if (err.code === "ER_LOCK_DEADLOCK" ||
            err.code === "ER_LOCK_WAIT_TIMEOUT") {
            return res.status(409).json({
                message: "Concurrent course update conflict. Please try again"
            });
        }

        console.error(err);

        res.status(500).json({
            message: "Error updating course"
        });

    } finally {

        // Return the connection to the pool
        if (connection && reusable) {
            connection.release();
        }
    }
});


// -----------------------------------------
// DELETE - Delete an existing course
// -----------------------------------------

router.delete('/:id', function(req, res) {

    // Validate the course ID
    if (!isValidId(req.params.id)) {
        return res.status(400).json({
            message: "Invalid course ID"
        });
    }

    const id = Number(req.params.id);

    // Verify that the course exists
    const checkSql =
        "SELECT course_id FROM Course WHERE course_id = ?";

    con.execute(checkSql, [id], function(err, result) {

        if (err) {
            console.error(err);
            return res.status(500).json({
                message: "Error verifying course"
            });
        }

        if (result.length === 0) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        // SQL statement to delete the course
        const sql =
            "DELETE FROM Course WHERE course_id = ?";

        con.execute(sql, [id], function(err, result) {

            if (err) {

                // Protect courses with student registrations
                if (err.code === "ER_ROW_IS_REFERENCED_2") {
                    return res.status(409).json({
                        message: "Cannot delete a course with existing registrations"
                    });
                }

                console.error(err);
                return res.status(500).json({
                    message: "Error deleting course"
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Course not found"
                });
            }

            res.status(200).json({
                message: "Course deleted successfully",
                course_id: id
            });
        });
    });
});


// Export the Course router
module.exports = router;
