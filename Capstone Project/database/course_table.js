
// Import the database connection
const con = require('../backend/db');

// SQL statement to create the Course table
const sql = `
    CREATE TABLE IF NOT EXISTS Course (
        course_id INT AUTO_INCREMENT PRIMARY KEY,
        course_number VARCHAR(20) NOT NULL,
        course_name VARCHAR(100) NOT NULL,
        faculty_id INT NOT NULL,
        enrollment_limit INT NOT NULL,

        CHECK (enrollment_limit > 0),

        FOREIGN KEY (faculty_id)
            REFERENCES Faculty(faculty_id)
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
    console.log("Course table created successfully!");

    // Close the database connection
    con.end();
});
