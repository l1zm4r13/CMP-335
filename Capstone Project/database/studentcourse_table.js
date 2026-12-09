
// Import the database connection
const con = require('../backend/db');

// SQL statement to create the StudentCourse table
const sql = `
    CREATE TABLE IF NOT EXISTS StudentCourse (
        id INT AUTO_INCREMENT PRIMARY KEY,
        student_id INT NOT NULL,
        course_id INT NOT NULL,

        UNIQUE (student_id, course_id),

        FOREIGN KEY (student_id)
            REFERENCES Student(student_id)
            ON DELETE RESTRICT,

        FOREIGN KEY (course_id)
            REFERENCES Course(course_id)
            ON DELETE RESTRICT
    ) ENGINE=InnoDB
`;

// Execute the SQL statement
con.query(sql, function(err, result) {

    // Handle database errors
    if (err) {
        console.error(err);
        con.end();
        return;
    }

    // Display a successful response
    console.log("StudentCourse table created successfully!");

    // Close the database connection
    con.end();
});
