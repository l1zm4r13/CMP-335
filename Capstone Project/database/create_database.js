// Import the mysql2 package
const mysql = require('mysql2');

// Create a connection to the MySQL server
const con = mysql.createConnection({host: "localhost", user: "root", password: process.env.DB_PASSWORD});

// Connect to the MySQL server
con.connect(function(err) {if (err) throw err; console.log("Connected to MySQL!");

    // SQL statement to create the project database
    const sql = "CREATE DATABASE IF NOT EXISTS collegedb";

    // Execute the SQL statement
    con.query(sql, function(err, result) {if (err) throw err; console.log("Database created or already exists!");

        // Close the connection after testing
        con.end();
    });
});