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

    console.log("Successfully connected to collegedb!");

    // Display all tables in the database
    con.query("SHOW TABLES", function(err, result) {
        if (err) throw err;

        console.log("Tables in collegedb:");
        console.table(result);

        // Display the structure of the Student table
        con.query("DESCRIBE Student", function(err, result) {
            if (err) throw err;

            console.log("Student table structure:");
            console.table(result);

            // Close the database connection
            con.end();
        });
    });
});