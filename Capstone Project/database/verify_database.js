
// Import the database connection
const con = require('../backend/db');

// Display all tables in the database
con.query("SHOW TABLES", function(err, result) {

    if (err) {
        console.error(err);
        con.end();
        return;
    }

    console.log("\nTables in collegedb:");
    console.table(result);

    // Tables to verify
    const tables = ["Student", "Faculty", "Course", "StudentCourse"];

    // Display the structure of each table
    tables.forEach(function(table) {

        con.query("DESCRIBE " + table, function(err, result) {

            if (err) {
                console.error(err);
                return;
            }

            console.log("\n" + table + " Table Structure:");
            console.table(result);
        });
    });

   // Display the complete StudentCourse table definition
    con.query("SHOW CREATE TABLE StudentCourse", function(err, result) {

        if (err) {
            console.error(err);
        } else {
            console.log("\nStudentCourse Table Definition:");
            console.log(result[0]["Create Table"]);
        }

        // Close the database connection
        con.end();
    });
});
