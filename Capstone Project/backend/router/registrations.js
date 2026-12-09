
// Import the Express package
const express = require('express');

// Create an Express Router
const router = express.Router();

// Import the database connection pool
const con = require('../db');

// Use the promise interface for async/await
const db = con.promise();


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


// Validate a numeric ID from a JSON body
function isValidNumber(value) {

    return Number.isInteger(value) &&
           value > 0 &&
           value <= 2147483647;
}


// Validate registration information
function validateRegistration(body) {

    const { student_id, course_id } = body || {};

    if (!isValidNumber(student_id)) {
        return "Invalid student ID";
    }

    if (!isValidNumber(course_id)) {
        return "Invalid course ID";
    }

    return null;
}


// Create an error with an HTTP status
function requestError(status, message) {

    const error = new Error(message);
    error.status = status;

    return error;
}


// Handle registration errors
function handleError(res, err, message) {

    // Handle validation and business rule errors
    if (err.status) {
        return res.status(err.status).json({
            message: err.message
        });
    }

    // Handle duplicate registrations
    if (err.code === "ER_DUP_ENTRY") {
        return res.status(409).json({
            message: "Student is already registered for this course"
        });
    }

    // Handle foreign key errors
    if (err.code === "ER_NO_REFERENCED_ROW_2") {
        return res.status(409).json({
            message: "Student or course no longer exists"
        });
    }

    // Handle concurrent database conflicts
    if (err.code === "ER_LOCK_DEADLOCK" ||
        err.code === "ER_LOCK_WAIT_TIMEOUT") {
        return res.status(409).json({
            message: "Concurrent registration conflict. Please try again"
        });
    }

    // Handle unexpected database errors
    console.error(err);

    return res.status(500).json({
        message: message
    });
}


// -----------------------------------------
// TRANSACTION FUNCTION
// -----------------------------------------

async function runTransaction(operation) {

    // Obtain a dedicated database connection
    const connection = await db.getConnection();

    let reusable = true;

    try {

        // Read the latest committed data
        await connection.query(
            "SET TRANSACTION ISOLATION LEVEL READ COMMITTED"
        );

        // Start the transaction
        await connection.beginTransaction();

        // Execute the requested database operations
        const result = await operation(connection);

        // Save all changes
        await connection.commit();

        return result;

    } catch (err) {

        // Cancel uncommitted changes
        try {
            await connection.rollback();
        } catch (rollbackError) {
            console.error(rollbackError);

            // Do not reuse an unsafe connection
            reusable = false;
            connection.destroy();
        }

        throw err;

    } finally {

        // Return the connection to the pool
        if (reusable) {
            connection.release();
        }
    }
}


// -----------------------------------------
// REGISTRATION HELPER FUNCTIONS
// -----------------------------------------

// Verify that the student exists
async function verifyStudent(connection, studentId) {

    const sql =
        "SELECT student_id FROM Student WHERE student_id = ?";

    const [rows] = await connection.execute(
        sql, [studentId]
    );

    if (rows.length === 0) {
        throw requestError(404, "Student not found");
    }
}


// Verify and lock a course
async function lockCourse(connection, courseId) {

    const sql = `
        SELECT course_id, enrollment_limit
        FROM Course
        WHERE course_id = ?
        FOR UPDATE
    `;

    const [rows] = await connection.execute(
        sql, [courseId]
    );

    if (rows.length === 0) {
        throw requestError(404, "Course not found");
    }

    return rows[0];
}


// Prevent duplicate registrations
async function verifyDuplicate(
    connection, studentId, courseId, registrationId
) {

    let sql = `
        SELECT id
        FROM StudentCourse
        WHERE student_id = ?
          AND course_id = ?
    `;

    const values = [studentId, courseId];

    // Exclude the current registration during PUT
    if (registrationId !== null) {
        sql += " AND id <> ?";
        values.push(registrationId);
    }

    const [rows] = await connection.execute(
        sql, values
    );

    if (rows.length > 0) {
        throw requestError(
            409,
            "Student is already registered for this course"
        );
    }
}


// Verify available enrollment capacity
async function verifyCapacity(
    connection, course, registrationId
) {

    let sql = `
        SELECT COUNT(*) AS enrolled
        FROM StudentCourse
        WHERE course_id = ?
    `;

    const values = [course.course_id];

    // Exclude the current registration during PUT
    if (registrationId !== null) {
        sql += " AND id <> ?";
        values.push(registrationId);
    }

    const [rows] = await connection.execute(
        sql, values
    );

    const enrolled = Number(rows[0].enrolled);

    if (enrolled >= course.enrollment_limit) {
        throw requestError(
            409,
            "Course enrollment limit reached"
        );
    }
}


// -----------------------------------------
// REUSABLE SQL JOIN
// -----------------------------------------

const registrationSelect = `
    SELECT
        StudentCourse.id,
        StudentCourse.student_id,
        StudentCourse.course_id,

        Student.first_name AS student_first_name,
        Student.last_name AS student_last_name,

        Course.course_number,
        Course.course_name,
        Course.enrollment_limit,
        Course.faculty_id,

        Faculty.first_name AS faculty_first_name,
        Faculty.last_name AS faculty_last_name

    FROM StudentCourse

    INNER JOIN Student
        ON StudentCourse.student_id = Student.student_id

    INNER JOIN Course
        ON StudentCourse.course_id = Course.course_id

    INNER JOIN Faculty
        ON Course.faculty_id = Faculty.faculty_id
`;


// -----------------------------------------
// GET - Retrieve all registrations
// -----------------------------------------

router.get('/', async function(req, res) {

    try {

        const [rows] = await db.query(
            registrationSelect
        );

        res.status(200).json(rows);

    } catch (err) {

        handleError(
            res, err, "Error retrieving registrations"
        );
    }
});


// -----------------------------------------
// GET - Retrieve course roster
// -----------------------------------------

router.get('/course/:id', async function(req, res) {

    // Validate the course ID
    if (!isValidId(req.params.id)) {
        return res.status(400).json({
            message: "Invalid course ID"
        });
    }

    const id = Number(req.params.id);

    try {

        // Verify that the course exists
        const checkSql =
            "SELECT course_id FROM Course WHERE course_id = ?";

        const [courses] = await db.execute(
            checkSql, [id]
        );

        if (courses.length === 0) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        // Retrieve the course roster
        const sql = registrationSelect +
            " WHERE StudentCourse.course_id = ?";

        const [rows] = await db.execute(
            sql, [id]
        );

        res.status(200).json(rows);

    } catch (err) {

        handleError(
            res, err, "Error retrieving course roster"
        );
    }
});


// -----------------------------------------
// GET - Retrieve student schedule
// -----------------------------------------

router.get('/student/:id', async function(req, res) {

    // Validate the student ID
    if (!isValidId(req.params.id)) {
        return res.status(400).json({
            message: "Invalid student ID"
        });
    }

    const id = Number(req.params.id);

    try {

        // Verify that the student exists
        await verifyStudent(db, id);

        // Retrieve the student schedule
        const sql = registrationSelect +
            " WHERE StudentCourse.student_id = ?";

        const [rows] = await db.execute(
            sql, [id]
        );

        res.status(200).json(rows);

    } catch (err) {

        handleError(
            res, err, "Error retrieving student schedule"
        );
    }
});


// -----------------------------------------
// GET - Retrieve a registration by ID
// -----------------------------------------

router.get('/:id', async function(req, res) {

    // Validate the registration ID
    if (!isValidId(req.params.id)) {
        return res.status(400).json({
            message: "Invalid registration ID"
        });
    }

    const id = Number(req.params.id);

    try {

        const sql = registrationSelect +
            " WHERE StudentCourse.id = ?";

        const [rows] = await db.execute(
            sql, [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: "Registration not found"
            });
        }

        res.status(200).json(rows[0]);

    } catch (err) {

        handleError(
            res, err, "Error retrieving registration"
        );
    }
});


// -----------------------------------------
// POST - Register a student for a course
// -----------------------------------------

router.post('/', async function(req, res) {

    // Validate registration information
    const validationError =
        validateRegistration(req.body);

    if (validationError) {
        return res.status(400).json({
            message: validationError
        });
    }

    const { student_id, course_id } = req.body;

    try {

        const result = await runTransaction(
            async function(connection) {

                // Verify the student exists
                await verifyStudent(
                    connection, student_id
                );

                // Verify and lock the course
                const course = await lockCourse(
                    connection, course_id
                );

                // Prevent duplicate registrations
                await verifyDuplicate(
                    connection,
                    student_id,
                    course_id,
                    null
                );

                // Verify available enrollment capacity
                await verifyCapacity(
                    connection, course, null
                );

                // Create the registration
                const sql = `
                    INSERT INTO StudentCourse
                        (student_id, course_id)
                    VALUES (?, ?)
                `;

                const [result] =
                    await connection.execute(
                        sql, [student_id, course_id]
                    );

                return result;
            }
        );

        res.status(201).json({
            message: "Student registered successfully",
            id: result.insertId
        });

    } catch (err) {

        handleError(
            res, err, "Error creating registration"
        );
    }
});


// -----------------------------------------
// PUT - Update an existing registration
// -----------------------------------------

router.put('/:id', async function(req, res) {

    // Validate the registration ID
    if (!isValidId(req.params.id)) {
        return res.status(400).json({
            message: "Invalid registration ID"
        });
    }

    const id = Number(req.params.id);

    // Validate registration information
    const validationError =
        validateRegistration(req.body);

    if (validationError) {
        return res.status(400).json({
            message: validationError
        });
    }

    const { student_id, course_id } = req.body;

    try {

        await runTransaction(
            async function(connection) {

                // Verify and lock the existing registration
                const checkSql = `
                    SELECT id, student_id, course_id
                    FROM StudentCourse
                    WHERE id = ?
                    FOR UPDATE
                `;

                const [registrations] =
                    await connection.execute(
                        checkSql, [id]
                    );

                if (registrations.length === 0) {
                    throw requestError(
                        404, "Registration not found"
                    );
                }

                const current = registrations[0];

                // Verify the new student exists
                await verifyStudent(
                    connection, student_id
                );

                // Lock both courses in consistent ID order
                const courseIds = [
                    ...new Set([
                        current.course_id,
                        course_id
                    ])
                ].sort((a, b) => a - b);

                let targetCourse;

                for (const courseId of courseIds) {

                    const course = await lockCourse(
                        connection, courseId
                    );

                    if (courseId === course_id) {
                        targetCourse = course;
                    }
                }

                // Prevent duplicate registrations
                await verifyDuplicate(
                    connection,
                    student_id,
                    course_id,
                    id
                );

                // Verify available capacity
                await verifyCapacity(
                    connection,
                    targetCourse,
                    id
                );

                // Update the registration
                const sql = `
                    UPDATE StudentCourse
                    SET student_id = ?,
                        course_id = ?
                    WHERE id = ?
                `;

                await connection.execute(
                    sql, [student_id, course_id, id]
                );
            }
        );

        res.status(200).json({
            message: "Registration updated successfully",
            id: id
        });

    } catch (err) {

        handleError(
            res, err, "Error updating registration"
        );
    }
});


// -----------------------------------------
// DELETE - Unregister a student
// -----------------------------------------

router.delete('/:id', async function(req, res) {

    // Validate the registration ID
    if (!isValidId(req.params.id)) {
        return res.status(400).json({
            message: "Invalid registration ID"
        });
    }

    const id = Number(req.params.id);

    try {

        await runTransaction(
            async function(connection) {

                // Verify and lock the registration
                const checkSql = `
                    SELECT id, course_id
                    FROM StudentCourse
                    WHERE id = ?
                    FOR UPDATE
                `;

                const [rows] =
                    await connection.execute(
                        checkSql, [id]
                    );

                if (rows.length === 0) {
                    throw requestError(
                        404, "Registration not found"
                    );
                }

                // Lock the associated course
                await lockCourse(
                    connection, rows[0].course_id
                );

                // Delete the registration
                const sql = `
                    DELETE FROM StudentCourse
                    WHERE id = ?
                `;

                await connection.execute(
                    sql, [id]
                );
            }
        );

        res.status(200).json({
            message: "Student unregistered successfully",
            id: id
        });

    } catch (err) {

        handleError(
            res, err, "Error deleting registration"
        );
    }
});


// Export the Registration router
module.exports = router;
