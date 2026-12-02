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
});

// Export the database connection
module.exports = con;