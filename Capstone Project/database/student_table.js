// Import the mysql2 package
const mysql = require('mysql2');

// Create a connection to the project database
const con = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: process.env.DB_PASSWORD,
    database: "collegedb"
});

// Connect to the project database
con.connect(function(err) {
    if (err) throw err;

    console.log("Connected to collegedb!");

    // SQL statement to create the Student table
    const sql = `
        CREATE TABLE IF NOT EXISTS Student (
            student_id INT AUTO_INCREMENT PRIMARY KEY,
            last_name VARCHAR(50) NOT NULL,
            first_name VARCHAR(50) NOT NULL,
            email VARCHAR(255)
        )
    `;

    // Execute the SQL statement
    con.query(sql, function(err, result) {
        if (err) throw err;

        console.log("Student table is ready!");

        // Close the database connection
        con.end();
    });
});