// Import the database connection
const con = require('../backend/db');

// SQL statement to create the Faculty table
const sql = `
    CREATE TABLE IF NOT EXISTS Faculty (
        faculty_id INT AUTO_INCREMENT PRIMARY KEY,
        last_name VARCHAR(50) NOT NULL,
        first_name VARCHAR(50) NOT NULL,
        email VARCHAR(255)
    )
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
    console.log("Faculty table created successfully!");

    // Close the database connection
    con.end();
});