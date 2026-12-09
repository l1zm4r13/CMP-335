
// Student API endpoint
const uri = '/api/students';


// Display success or error messages
function showMessage(elementId, message, type) {

    const element = document.getElementById(elementId);

    element.className = 'alert alert-' + type;

    element.textContent = message;
}


// Clear a message
function clearMessage(elementId) {

    const element = document.getElementById(elementId);

    element.className = '';

    element.textContent = '';
}


// Validate a student ID
function isValidStudentId(value) {

    const id = Number(value);

    return /^[1-9]\d*$/.test(value)
        && Number.isInteger(id)
        && String(id) === value
        && id <= 2147483647;
}

// Validate student information
function validateStudent(student) {

    // Validate the first name
    if (student.first_name === '') {
        return 'First name is required.';
    }
    

    // Validate the last name
    if (student.last_name === '') {
        return 'Last name is required.';
    }

    // Validate the first name length
    if (student.first_name.length > 50) {
        return 'First name cannot exceed 50 characters.';
    }
    // Validate the last name length
    if (student.last_name.length > 50) {
        return 'Last name cannot exceed 50 characters.';
    }

    // Validate the optional email length
    if (student.email && student.email.length > 255) {
        return 'Email cannot exceed 255 characters.';
    }

    // Validate the optional email format
    if (student.email &&
        !/^[^\s@]+@[^\s@]+$/.test(student.email)) {
        return 'Please enter a valid email address.';
    }

    // No validation errors
    return null;
}

// GET - Retrieve all students
function getStudents() {

    const tableBody =
        document.getElementById('student-table-body');

    const total =
        document.getElementById('student-total');

    // Display a loading message
    displayTableMessage('Loading student records...');

    total.textContent = '-- records';

    // Send a GET request to the Student API
    fetch(uri)

        .then(response => {

            if (!response.ok) {

                throw new Error(
                    'Unable to retrieve students'
                );
            }

            return response.json();
        })

        .then(data => {

            // Display the returned student records
            displayStudents(data);
        })

        .catch(error => {

            displayTableMessage(
                'Unable to load student records.'
            );

            showMessage(
                'student-message',
                error.message,
                'danger'
            );

            console.error(error);
        });
}


// Display a message inside the student table
function displayTableMessage(message) {

    const tableBody =
        document.getElementById('student-table-body');

    // Clear existing table content
    tableBody.textContent = '';

    // Create a table row and cell
    const row = document.createElement('tr');

    const cell = document.createElement('td');

    cell.colSpan = 5;

    cell.className = 'text-center text-secondary';

    cell.textContent = message;

    row.appendChild(cell);

    tableBody.appendChild(row);
}


// Display all student records
function displayStudents(students) {

    const tableBody =
        document.getElementById('student-table-body');

    const total =
        document.getElementById('student-total');

    // Clear existing table content
    tableBody.textContent = '';

    // Update the total number of students
    total.textContent = students.length + ' records';

    // Handle an empty student list
    if (students.length === 0) {

        displayTableMessage('No students found.');

        return;
    }

    // Create one table row for each student
    students.forEach(function(student) {

        const row = document.createElement('tr');

        // Student ID
        const idCell = document.createElement('td');

        idCell.textContent = student.student_id;

        // First name
        const firstNameCell =
            document.createElement('td');

        firstNameCell.textContent = student.first_name;

        // Last name
        const lastNameCell =
            document.createElement('td');

        lastNameCell.textContent = student.last_name;

        // Optional email
        const emailCell = document.createElement('td');

        emailCell.textContent =
            student.email || 'Not provided';

        // Actions
        const actionCell = document.createElement('td');

        
        // Prepare the Edit button
        const editButton =
            document.createElement('button');

        editButton.type = 'button';

        editButton.className =
            'btn btn-primary btn-sm me-2';

        editButton.textContent = 'Edit';

        // Open the edit modal for this student
        editButton.addEventListener('click', function() {

            editStudent(student.student_id);
        });


        
        // Prepare the Delete button
        const deleteButton =
            document.createElement('button');

        deleteButton.type = 'button';

        deleteButton.className =
            'btn btn-danger btn-sm';

        deleteButton.textContent = 'Delete';

        // Delete the selected student
        deleteButton.addEventListener('click', function() {

            deleteStudent(student, deleteButton);
        });


        // Add buttons to the action cell
        actionCell.appendChild(editButton);

        actionCell.appendChild(deleteButton);

        // Add all cells to the row
        row.appendChild(idCell);

        row.appendChild(firstNameCell);

        row.appendChild(lastNameCell);

        row.appendChild(emailCell);

        row.appendChild(actionCell);

        // Add the completed row to the table
        tableBody.appendChild(row);
    });
}


// GET by ID - Find an individual student
function findStudent(event) {

    // Prevent the form from reloading the page
    event.preventDefault();

    // Get the entered student ID
    const id =
        document.getElementById('search-id')
            .value.trim();

    const result =
        document.getElementById('search-result');

    // Clear the previous search result
    result.textContent = '';

    // Validate the student ID
    if (!isValidStudentId(id)) {

        showMessage(
            'search-result',
            'Please enter a valid positive student ID.',
            'danger'
        );

        return;
    }

    // Display a loading message
    showMessage(
        'search-result',
        'Searching for student...',
        'info'
    );

    // Send a GET request for the selected student
    fetch(`${uri}/${id}`)

        .then(response => {

            // Handle a nonexistent student
            if (response.status === 404) {

                throw new Error('Student not found');
            }

            // Handle other HTTP errors
            if (!response.ok) {

                throw new Error(
                    'Unable to retrieve student'
                );
            }

            return response.json();
        })

        .then(student => {

            displayStudent(student);
        })

        .catch(error => {

            showMessage(
                'search-result',
                error.message,
                'danger'
            );

            console.error(error);
        });
}


// Display an individual student
function displayStudent(student) {

    const result =
        document.getElementById('search-result');

    // Clear the previous result and alert styling
    result.textContent = '';

    result.className = 'mt-3';

    // Create a Bootstrap card
    const card = document.createElement('div');

    card.className = 'card bg-light';

    const cardBody = document.createElement('div');

    cardBody.className = 'card-body';

    // Display the student's name
    const name = document.createElement('h5');

    name.className = 'card-title';

    name.textContent =
        student.first_name + ' ' + student.last_name;

    // Display the student ID
    const id = document.createElement('p');

    id.className = 'mb-1';

    id.textContent =
        'Student ID: ' + student.student_id;

    // Display the student's email
    const email = document.createElement('p');

    email.className = 'mb-0';

    email.textContent =
        'Email: ' + (student.email || 'Not provided');

    // Assemble the card
    cardBody.appendChild(name);

    cardBody.appendChild(id);

    cardBody.appendChild(email);

    card.appendChild(cardBody);

    result.appendChild(card);
}


// POST - Create a new student
function addStudent(event) {

    // Prevent the form from reloading the page
    event.preventDefault();

    // Get the add student form
    const form =
        document.getElementById('add-student-form');

    // Get the submit button
    const submitButton =
        form.querySelector('button[type="submit"]');

    // Clear previous messages
    clearMessage('student-message');

    // Get the student information
    const firstName =
        document.getElementById('first-name')
            .value.trim();

    const lastName =
        document.getElementById('last-name')
            .value.trim();

    const email =
        document.getElementById('email')
            .value.trim();

    // Create the student object
    const student = {

        first_name: firstName,

        last_name: lastName,

        email: email || null
    };

    // Validate the student information
    const validationError = validateStudent(student);

    if (validationError) {

        showMessage(
            'student-message',
            validationError,
            'danger'
        );

        return;
    }

    // Prevent repeated submissions
    if (submitButton.disabled) {

        return;
    }

    // Disable the button while processing
    submitButton.disabled = true;

    submitButton.textContent = 'Adding...';

    // Send a POST request to the Student API
    fetch(uri, {

        method: 'POST',

        headers: {
            'Content-Type': 'application/json'
        },

        body: JSON.stringify(student)
    })

        // Process the HTTP response
        .then(async response => {

            const data = await response.json();

            // Handle unsuccessful requests
            if (!response.ok) {

                throw new Error(
                    data.message ||
                    'Unable to create student'
                );
            }

            return data;
        })

        // Process the successful response
        .then(data => {

            // Display a success message
            showMessage(
                'student-message',
                data.message ||
                'Student created successfully!',
                'success'
            );

            // Clear the form
            form.reset();

            // Refresh the student table
            getStudents();
        })

        // Handle errors
        .catch(error => {

            showMessage(
                'student-message',
                error.message,
                'danger'
            );

            console.error(error);
        })

        // Restore the submit button
        .finally(() => {

            submitButton.disabled = false;

            submitButton.textContent = 'Add Student';
        });
}


// GET - Retrieve student information for editing
function editStudent(studentId) {

    // Convert the ID to a string for validation
    const id = String(studentId);

    // Validate the student ID
    if (!isValidStudentId(id)) {

        showMessage(
            'student-message',
            'Invalid student ID.',
            'danger'
        );

        return;
    }

    // Clear previous messages
    clearMessage('student-message');
    clearMessage('edit-message');

    // Retrieve the selected student
    fetch(`${uri}/${id}`)

        .then(async response => {

            const data = await response.json();

            if (!response.ok) {

                throw new Error(
                    data.message ||
                    'Unable to retrieve student'
                );
            }

            return data;
        })

        .then(student => {

            // Populate the edit form
            document.getElementById('edit-student-id')
                .value = student.student_id;

            document.getElementById('edit-first-name')
                .value = student.first_name;

            document.getElementById('edit-last-name')
                .value = student.last_name;

            document.getElementById('edit-email')
                .value = student.email || '';

            // Retrieve the Bootstrap modal
            const modal = bootstrap.Modal.getOrCreateInstance(
                document.getElementById('editStudentModal')
            );

            // Open the modal
            modal.show();
        })

        .catch(error => {

            showMessage(
                'student-message',
                error.message,
                'danger'
            );

            console.error(error);
        });
}


// PUT - Update an existing student
function updateStudent(event) {

    // Prevent the page from reloading
    event.preventDefault();

    // Retrieve the edit form
    const form =
        document.getElementById('edit-student-form');

    const submitButton =
        form.querySelector('button[type="submit"]');

    // Prevent repeated submissions
    if (submitButton.disabled) {
        return;
    }

    // Clear previous validation messages
    clearMessage('edit-message');

    // Retrieve the student ID
    const id =
        document.getElementById('edit-student-id')
            .value.trim();

    // Validate the student ID
    if (!isValidStudentId(id)) {

        showMessage(
            'edit-message',
            'Invalid student ID.',
            'danger'
        );

        return;
    }

    // Retrieve the updated information
    const firstName =
        document.getElementById('edit-first-name')
            .value.trim();

    const lastName =
        document.getElementById('edit-last-name')
            .value.trim();

    const email =
        document.getElementById('edit-email')
            .value.trim();

    // Create the updated student object
    const student = {

        first_name: firstName,

        last_name: lastName,

        email: email || null
    };

    // Reuse our existing validation function
    const validationError = validateStudent(student);

    if (validationError) {

        showMessage(
            'edit-message',
            validationError,
            'danger'
        );

        return;
    }

    // Disable the button while processing
    submitButton.disabled = true;

    submitButton.textContent = 'Saving...';

    // Send a PUT request to the Student API
    fetch(`${uri}/${id}`, {

        method: 'PUT',

        headers: {
            'Content-Type': 'application/json'
        },

        body: JSON.stringify(student)
    })

        .then(async response => {

            const data = await response.json();

            // Handle unsuccessful requests
            if (!response.ok) {

                throw new Error(
                    data.message ||
                    'Unable to update student'
                );
            }

            return data;
        })

        .then(data => {

            // Retrieve and close the edit modal
            const modal = bootstrap.Modal.getOrCreateInstance(
                document.getElementById('editStudentModal')
            );

            modal.hide();

            // Display a success message
            showMessage(
                'student-message',
                data.message ||
                'Student updated successfully!',
                'success'
            );

            // Clear the edit form
            form.reset();

            // Clear outdated search results
            clearMessage('search-result');

            // Refresh the student table
            getStudents();
        })

        .catch(error => {

            // Display errors inside the modal
            showMessage(
                'edit-message',
                error.message,
                'danger'
            );

            console.error(error);
        })

        .finally(() => {

            // Restore the submit button
            submitButton.disabled = false;

            submitButton.textContent = 'Save Changes';
        });
}

// DELETE - Delete an existing student
function deleteStudent(student, deleteButton) {

    // Retrieve the student ID
    const id = String(student.student_id);

    // Validate the student ID
    if (!isValidStudentId(id)) {

        showMessage(
            'student-message',
            'Invalid student ID.',
            'danger'
        );

        return;
    }

    // Prevent repeated deletion requests
    if (deleteButton.disabled) {

        return;
    }

    // Retrieve the student's full name
    const fullName =
        student.first_name + ' ' + student.last_name;

    // Ask the user to confirm the deletion
    const confirmed = window.confirm(
        'Are you sure you want to delete ' +
        fullName +
        '?\n\nThis action cannot be undone.'
    );

    // Cancel the operation if not confirmed
    if (!confirmed) {

        return;
    }

    // Clear previous messages
    clearMessage('student-message');

    // Disable the button while processing
    deleteButton.disabled = true;

    deleteButton.textContent = 'Deleting...';

    // Send a DELETE request to the Student API
    fetch(`${uri}/${id}`, {

        method: 'DELETE'
    })

        // Process the HTTP response
        .then(async response => {

            const data = await response.json();

            // Handle unsuccessful requests
            if (!response.ok) {

                throw new Error(
                    data.message ||
                    'Unable to delete student'
                );
            }

            return data;
        })

        // Process the successful response
        .then(data => {

            // Display a success message
            showMessage(
                'student-message',
                data.message ||
                'Student deleted successfully!',
                'success'
            );

            // Clear outdated search results
            clearMessage('search-result');

            // Refresh the student table
            getStudents();
        })

        // Handle errors and registration conflicts
        .catch(error => {

            showMessage(
                'student-message',
                error.message,
                'danger'
            );

            console.error(error);
        })

        // Restore the Delete button
        .finally(() => {

            deleteButton.disabled = false;

            deleteButton.textContent = 'Delete';
        });
}

// Temporary handler for upcoming operations
function showPendingMessage(event) {

    event.preventDefault();

    showMessage(
        'student-message',
        'This operation will be implemented in an upcoming user story.',
        'info'
    );
}

// Search student form
document.getElementById('search-student-form')
    .addEventListener('submit', findStudent);


// Refresh the student table
document.getElementById('refresh-students')
    .addEventListener('click', function() {

        clearMessage('student-message');

        getStudents();
    });


// Add student form
document.getElementById('add-student-form')
    .addEventListener('submit', addStudent);


// Edit student form
document.getElementById('edit-student-form')
    .addEventListener('submit', updateStudent);


// Retrieve all students when the page opens
getStudents();
