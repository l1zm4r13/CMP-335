
// Import the mysql2 package
const mysql = require('mysql2');

// Create a connection pool
const con = mysql.createPool({
    host: "localhost",
    user: "root",
    password: process.env.DB_PASSWORD,
    database: "collegedb",

    // Connection pool configuration
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Verify the database connection
con.getConnection(function(err, connection) {

    if (err) {
        console.error("Database connection failed:", err.message);
        process.exit(1);
    }

    console.log("Connected to collegedb!");

    // Return the connection to the pool
    connection.release();
});

// Export the database connection pool
module.exports = con;
