
# College Registration System
## Student Service - API Testing Report

### 1. General Information

- Project: College Registration System
- Sprint: Sprint 1 - Student Backend Development
- User Story: US5 - Test GET and POST Requests
- Service: Student
- Testing tools: Postman, Node.js, MySQL, and VS Code
- Testing method: Manual functional testing

### 2. Testing Objective

The objective of this testing process is to verify that the
Student REST API successfully retrieves and creates student
records, validates incoming information, automatically
generates unique student IDs, and maintains database integrity.

### 3. Testing Environment

- Backend: Node.js and Express.js
- Database: MySQL
- Database name: collegedb
- Database table: Student
- Database driver: mysql2
- Server: http://localhost:3000
- API endpoint: /api/students

### 4. Functional Requirements

- Retrieve all student records.
- Create new student records.
- Automatically generate unique student IDs.
- Require a first name and last name.
- Allow email to be optional.
- Reject invalid student information.
- Maintain existing database records.

### 5. Test Cases and Results

| Test ID | Test Scenario | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| STU-GET-001 | Retrieve all students | 200 OK | 200 OK | PASS |
| STU-POST-001 | Create student with all fields | 201 Created | 201 Created | PASS |
| STU-POST-002 | Create student without email | 201 Created | 201 Created | PASS |
| STU-POST-003 | Missing last name | 400 Bad Request | 400 Bad Request | PASS |
| STU-POST-004 | Missing first name | 400 Bad Request | 400 Bad Request | PASS |
| STU-POST-005 | Missing both names | 400 Bad Request | 400 Bad Request | PASS |
| STU-POST-006 | Empty last name | 400 Bad Request | 400 Bad Request | PASS |
| STU-POST-007 | Empty first name | 400 Bad Request | 400 Bad Request | PASS |
| STU-POST-008 | Whitespace-only name | 400 Bad Request | 400 Bad Request | PASS |
| STU-POST-009 | Incorrect name data type | 400 Bad Request | 400 Bad Request | PASS |
| STU-POST-010 | Name exceeds 50 characters | 400 Bad Request | 400 Bad Request | PASS |
| STU-POST-011 | Incorrect email data type | 400 Bad Request | 400 Bad Request | PASS |
| STU-POST-012 | Email exceeds 255 characters | 400 Bad Request | 400 Bad Request | PASS |
| STU-DB-001 | Direct database verification | Four valid records | Four valid records | PASS |

### 6. Database Verification

The database was independently verified using the
verify_students.js script.

The following SQL statement was executed:

    SELECT * FROM Student ORDER BY student_id;

Final database records:

| Student ID | Last Name | First Name | Email |
|---|---|---|---|
| 1 | Johnson | Emma | emma@example.com |
| 2 | Garcia | Daniel | daniel@example.com |
| 3 | Taylor | Sophia | sophia@example.com |
| 4 | Smith | Olivia | NULL |

Database verification confirmed that:

- All four student records were stored correctly.
- Every student has a unique, automatically generated ID.
- Optional email information is stored as NULL when omitted.
- Invalid POST requests did not create new records.
- Existing student records remained unchanged.

### 7. Testing Summary

| Category | Result |
|---|---|
| Total test cases | 14 |
| Passed test cases | 14 |
| Failed test cases | 0 |
| Pending test cases | 0 |
| Success rate | 100% |

### 8. Known Limitations

- Email validation currently checks data type and length,
  but does not validate email address format.
- Validation returns the first detected error rather than
  collecting multiple errors.
- Testing is currently performed manually.
- GET by ID, PUT, and DELETE operations will be implemented
  and tested in subsequent user stories.

### 9. Conclusion

All planned GET and POST test cases were successfully
completed. The Student REST API correctly retrieves and
creates student records, validates required information,
generates unique student IDs, and supports optional email
addresses.

Negative testing confirmed that invalid information is
rejected without modifying existing database records.

The Student Service has successfully satisfied the GET
and POST requirements established for US5.

US5 Status: COMPLETED

---

# Sprint 1 - US7: GET Student by ID Testing

## 1. General Information

- **Project:** College Registration System
- **Sprint:** Sprint 1 - Student Backend Development
- **User Story:** US7 - Test GET Student by ID
- **HTTP Method:** GET
- **Endpoint:** `/api/students/:id`
- **Base URL:** `http://localhost:3000`
- **Testing Tool:** Postman
- **Testing Type:** Manual functional, negative, boundary, security, and regression testing

## 2. Testing Objective

The objective of this testing phase is to verify that the Student API correctly retrieves individual student records, handles nonexistent student IDs, rejects invalid input, and protects the database against tested SQL injection attempts and unexpected characters.

Testing also verifies that existing API functionality and database records remain unchanged after unsuccessful requests.

## 3. Testing Environment

- Windows
- Visual Studio Code
- Command Prompt (CMD)
- Node.js
- Express.js
- MySQL
- mysql2
- Postman
- Database: `collegedb`
- Table: `Student`
- Server port: `3000`

## 4. Functional Requirements

The GET Student by ID endpoint must:

- Retrieve an individual student using a unique student ID.
- Return HTTP 200 when the student exists.
- Return HTTP 404 when a valid student ID does not exist.
- Return HTTP 400 when the student ID is invalid.
- Accept only positive integer IDs within the supported MySQL INT range.
- Return an individual JSON object instead of an array.
- Correctly retrieve optional email values.
- Use parameterized SQL queries.
- Reject tested SQL injection inputs.
- Avoid exposing internal database information in handled error responses.
- Preserve existing database records.

## 5. Expected Database Records

The following records were established and verified before testing.

| Student ID | Last Name | First Name | Email |
|---|---|---|---|
| 1 | Johnson | Emma | emma@example.com |
| 2 | Garcia | Daniel | daniel@example.com |
| 3 | Taylor | Sophia | sophia@example.com |
| 4 | Smith | Olivia | NULL |

## 6. Positive Functional Testing

Positive functional testing verifies that valid student IDs return the correct individual student records.

| Test ID | Description | Input | Expected | Actual | Result |
|---|---|---|---|---|---|
| STU-GET-002 | Retrieve Emma Johnson | 1 | 200 OK | 200 OK | PASS |
| STU-GET-003 | Retrieve Daniel Garcia | 2 | 200 OK | 200 OK | PASS |
| STU-GET-004 | Retrieve Sophia Taylor | 3 | 200 OK | 200 OK | PASS |
| STU-GET-005 | Retrieve Olivia Smith | 4 | 200 OK | 200 OK | PASS |

### Example Successful Response

Request:

`GET /api/students/3`

Response:

```json
{
    "student_id": 3,
    "last_name": "Taylor",
    "first_name": "Sophia",
    "email": "sophia@example.com"
}
```

All four requests returned the correct individual JSON objects. Olivia Smith's optional email was correctly returned as null.

Repeated GET requests returned consistent results without modifying the database.

## 7. Negative Functional Testing

Negative functional testing verifies that valid but nonexistent student IDs return the appropriate error response.

| Test ID | Description | Input | Expected | Actual | Result |
|---|---|---|---|---|---|
| STU-GET-006 | Nonexistent student | 5 | 404 | 404 | PASS |
| STU-GET-007 | Nonexistent student | 999 | 404 | 404 | PASS |
| STU-GET-008 | Maximum valid signed INT | 2147483647 | 404 | 404 | PASS |

### Expected Error Response

```json
{
    "message": "Student not found"
}
```

All three requests returned HTTP 404 Not Found with the expected JSON message.

## 8. Invalid ID and Boundary Value Testing

These tests verify that the application rejects invalid student identifiers and values outside the supported integer range.

| Test ID | Description | Input | Expected | Actual | Result |
|---|---|---|---|---|---|
| STU-GET-009 | Alphabetical characters | abc | 400 | 400 | PASS |
| STU-GET-010 | Zero | 0 | 400 | 400 | PASS |
| STU-GET-011 | Negative integer | -1 | 400 | 400 | PASS |
| STU-GET-012 | Decimal number | 1.5 | 400 | 400 | PASS |
| STU-GET-013 | Integer written as decimal | 1.0 | 400 | 400 | PASS |
| STU-GET-014 | Leading zeros | 001 | 400 | 400 | PASS |
| STU-GET-015 | Scientific notation | 1e0 | 400 | 400 | PASS |
| STU-GET-016 | Encoded leading whitespace | %203 | 400 | 400 | PASS |
| STU-GET-017 | Integer overflow | 2147483648 | 400 | 400 | PASS |
| STU-GET-018 | Extremely large number | 999999999999999999999 | 400 | 400 | PASS |

### Expected Error Response

```json
{
    "message": "Invalid student ID"
}
```

All ten requests returned HTTP 400 Bad Request with the expected JSON message.

The application correctly distinguished between invalid identifiers and valid identifiers belonging to nonexistent students.

## 9. Security Testing

Security testing was performed against the local development API using non-destructive inputs to evaluate the application's protection against SQL injection and unexpected characters.

| Test ID | Description | Encoded Input | Expected | Actual | Result |
|---|---|---|---|---|---|
| STU-GET-019 | Single quotation mark | 3%27 | 400 | 400 | PASS |
| STU-GET-020 | Double quotation mark | 3%22 | 400 | 400 | PASS |
| STU-GET-021 | Semicolon | 3%3B | 400 | 400 | PASS |
| STU-GET-022 | SQL comment characters | 3-- | 400 | 400 | PASS |
| STU-GET-023 | SQL logical expression | 3%20OR%201%3D1 | 400 | 400 | PASS |
| STU-GET-024 | Quoted SQL expression | 3%27%20OR%20%271%27%3D%271 | 400 | 400 | PASS |
| STU-GET-025 | SQL keyword | SELECT | 400 | 400 | PASS |
| STU-GET-026 | SQL block comment | 3%2F%2Atest%2A%2F | 400 | 400 | PASS |
| STU-GET-027 | Percent character | 3%25 | 400 | 400 | PASS |
| STU-GET-028 | Hashtag character | 3%23 | 400 | 400 | PASS |
| STU-GET-029 | HTML-like input | %3Ctest%3E | 400 | 400 | PASS |
| STU-GET-030 | Null character | 3%00 | 400 | 400 | PASS |
| STU-GET-031 | Encoded trailing newline | 3%0A | 400 | Pending | PENDING |

### Expected Security Error Response

```json
{
    "message": "Invalid student ID"
}
```

The original twelve security tests successfully rejected the supplied inputs.

No tested malformed request returned unexpected student information, SQL statements, stack traces, or internal database errors.

The Express server remained operational after testing.

## 10. Implemented Security Mechanisms

### 10.1 Allowlist Input Validation

The student ID is validated before executing the SQL query. Only canonical positive integer identifiers within the signed MySQL INT range are permitted.

```javascript
const id = Number(req.params.id);

if (!/^[1-9]\d*$/.test(req.params.id) ||
    !Number.isInteger(id) ||
    String(id) !== req.params.id ||
    id > 2147483647) {
    return res.status(400).json({
        message: "Invalid student ID"
    });
}
```

An additional exact-string comparison was identified during final documentation review to prevent unexpected trailing newline characters from passing validation.

Implementation and regression verification of this improvement must be confirmed before closing US7.

### 10.2 Parameterized SQL Queries

The application uses SQL placeholders rather than directly concatenating user input into SQL statements.

```javascript
const sql = "SELECT * FROM Student WHERE student_id = ?";

con.query(sql, [id], function(err, result) {
    // Process the database response
});
```

The mysql2 query method safely formats the validated numeric parameter into the SQL statement.

### 10.3 Resource Existence Validation

The application checks whether the requested student exists before returning a successful response.

```javascript
if (result.length === 0) {
    return res.status(404).json({
        message: "Student not found"
    });
}
```

### 10.4 Generic Error Handling

Database errors are logged on the server, while clients receive a generic error message.

```javascript
if (err) {
    console.error(err);
    return res.status(500).json({
        message: "Error retrieving student"
    });
}
```

This reduces the risk of exposing internal database information to clients.

## 11. Database Integrity Verification

The database was independently verified using the existing verification script.

Command:

`node database/verify_students.js`

SQL statement:

```sql
SELECT * FROM Student ORDER BY student_id;
```

### Verification Results

| Verification | Before Testing | After Original Testing | Result |
|---|---|---|---|
| Total student records | 4 | 4 | PASS |
| Unique student IDs | 4 | 4 | PASS |
| Students with email | 3 | 3 | PASS |
| Students without email | 1 | 1 | PASS |
| Unexpected inserted records | 0 | 0 | PASS |
| Deleted records | 0 | 0 | PASS |
| Modified records | 0 | 0 | PASS |

All original student records remained unchanged after the initial 29 formal tests.

Database verification after the additional validation improvement: PENDING.

## 12. Regression Testing

Regression testing was performed to verify that existing functionality remained operational after the original security testing phase.

| Test | Expected | Actual | Result |
|---|---|---|---|
| GET all students | 200 OK | 200 OK | PASS |
| GET student ID 3 | 200 OK | 200 OK | PASS |
| GET student ID 999 | 404 Not Found | 404 Not Found | PASS |
| GET invalid student ID | 400 Bad Request | 400 Bad Request | PASS |
| POST with missing last name | 400 Bad Request | 400 Bad Request | PASS |
| Express server remains operational | Running | Running | PASS |

Successful POST insertion was previously verified during US5 and was not repeated to avoid unnecessarily modifying the database.

Regression testing following the additional validation improvement: PENDING.

## 13. Testing Summary

| Testing Category | Total | Passed | Failed | Pending |
|---|---:|---:|---:|---:|
| Positive functional testing | 4 | 4 | 0 | 0 |
| Negative functional testing | 3 | 3 | 0 | 0 |
| Invalid ID and boundary testing | 10 | 10 | 0 | 0 |
| Security testing | 13 | 12 | 0 | 1 |
| **Total** | **30** | **29** | **0** | **1** |

- Original test execution success rate: 100%
- Additional security test: Pending
- Original database integrity verification: Passed
- Original regression verification: Passed
- Post-improvement regression verification: Pending

## 14. Known Limitations

- Testing was performed manually using Postman.
- Passing the selected security tests does not guarantee protection against every possible attack.
- Authentication and authorization have not yet been implemented.
- Database access currently uses a development account rather than a dedicated least-privilege application account.
- Frontend cross-site scripting protection must be considered during frontend development.
- HTTP 500 database error handling was implemented but was not intentionally triggered during this testing phase.
- Database verification confirms the final stored records rather than providing a complete database activity audit.

## 15. Conclusion

The original GET Student by ID testing phase successfully completed all 29 formal test cases.

The application correctly retrieved existing students, handled nonexistent identifiers, rejected invalid input, and resisted the tested SQL injection inputs.

Independent database verification confirmed that the original student records remained unchanged.

An additional input validation improvement was identified during documentation review. US7 will be considered complete once this improvement, the additional security test, and the associated regression verification have been successfully confirmed.