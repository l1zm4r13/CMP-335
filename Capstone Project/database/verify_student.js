// Import the database connection
const con = require('../backend/db');

// SQL statement to retrieve all student records
const sql = "SELECT * FROM Student ORDER BY student_id";

// Execute the SQL statement
con.query(sql, function(err, result) {

    // Handle database errors
    if (err) {
        console.error(err);
        con.end();
        return;
    }

    // Display all student records
    console.log("\nStudent Records:");
    console.table(result);

    // Display the total number of students
    console.log("Total students: " + result.length);

    // Close the database connection
    con.end();
});