
// Faculty API endpoint
const uri = '/api/faculty';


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


// Validate a faculty ID
function isValidFacultyId(value) {

    const id = Number(value);

    return /^[1-9]\d*$/.test(value)
        && Number.isInteger(id)
        && String(id) === value
        && id <= 2147483647;
}

// Validate faculty information
function validateFaculty(faculty) {

    // Validate the first name
    if (faculty.first_name === '') {
        return 'First name is required.';
    }
    

    // Validate the last name
    if (faculty.last_name === '') {
        return 'Last name is required.';
    }

    // Validate the first name length
    if (faculty.first_name.length > 50) {
        return 'First name cannot exceed 50 characters.';
    }
    // Validate the last name length
    if (faculty.last_name.length > 50) {
        return 'Last name cannot exceed 50 characters.';
    }

    // Validate the optional email length
    if (faculty.email && faculty.email.length > 255) {
        return 'Email cannot exceed 255 characters.';
    }

    // Validate the optional email format
    if (faculty.email &&
        !/^[^\s@]+@[^\s@]+$/.test(faculty.email)) {
        return 'Please enter a valid email address.';
    }

    // No validation errors
    return null;
}

// GET - Retrieve all faculty members
function getFaculty() {

    const tableBody =
        document.getElementById('faculty-table-body');

    const total =
        document.getElementById('faculty-total');

    // Display a loading message
    displayTableMessage('Loading faculty records...');

    total.textContent = '-- records';

    // Send a GET request to the Faculty API
    fetch(uri)

        .then(response => {

            if (!response.ok) {

                throw new Error(
                    'Unable to retrieve faculty records'
                );
            }

            return response.json();
        })

        .then(data => {

            // Display the returned faculty records
            displayFacultyList(data);
        })

        .catch(error => {

            displayTableMessage(
                'Unable to load faculty records.'
            );

            showMessage(
                'faculty-message',
                error.message,
                'danger'
            );

            console.error(error);
        });
}


// Display a message inside the faculty table
function displayTableMessage(message) {

    const tableBody =
        document.getElementById('faculty-table-body');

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


// Display all faculty records
function displayFacultyList(faculty) {

    const tableBody =
        document.getElementById('faculty-table-body');

    const total =
        document.getElementById('faculty-total');

    // Clear existing table content
    tableBody.textContent = '';

    // Update the total number of faculty
    total.textContent = faculty.length + ' records';

    // Handle an empty faculty list
    if (faculty.length === 0) {

        displayTableMessage('No faculty found.');

        return;
    }

    // Create one table row for each faculty member
    faculty.forEach(function(facultyMember) {

        const row = document.createElement('tr');

        // Faculty ID
        const idCell = document.createElement('td');

        idCell.textContent = facultyMember.faculty_id;

        // First name
        const firstNameCell =
            document.createElement('td');

        firstNameCell.textContent = facultyMember.first_name;

        // Last name
        const lastNameCell =
            document.createElement('td');

        lastNameCell.textContent = facultyMember.last_name;

        // Optional email
        const emailCell = document.createElement('td');

        emailCell.textContent =
            facultyMember.email || 'Not provided';

        // Actions
        const actionCell = document.createElement('td');

        
        // Prepare the Edit button
        const editButton =
            document.createElement('button');

        editButton.type = 'button';

        editButton.className =
            'btn btn-primary btn-sm me-2';

        editButton.textContent = 'Edit';

        // Open the edit modal for this faculty member
        editButton.addEventListener('click', function() {

            editFaculty(facultyMember.faculty_id);
        });


        
        // Prepare the Delete button
        const deleteButton =
            document.createElement('button');

        deleteButton.type = 'button';

        deleteButton.className =
            'btn btn-danger btn-sm';

        deleteButton.textContent = 'Delete';

        // Delete the selected faculty member
        deleteButton.addEventListener('click', function() {

            deleteFaculty(facultyMember, deleteButton);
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


// GET by ID - Find an individual faculty member
function findFaculty(event) {

    // Prevent the form from reloading the page
    event.preventDefault();

    // Get the entered faculty ID
    const id =
        document.getElementById('search-id')
            .value.trim();

    const result =
        document.getElementById('search-result');

    // Clear the previous search result
    result.textContent = '';

    // Validate the faculty ID
    if (!isValidFacultyId(id)) {

        showMessage(
            'search-result',
            'Please enter a valid positive faculty ID.',
            'danger'
        );

        return;
    }

    // Display a loading message
    showMessage(
        'search-result',
        'Searching for faculty member...',
        'info'
    );

    // Send a GET request for the selected faculty member
    fetch(`${uri}/${id}`)

        .then(response => {

            // Handle a nonexistent faculty member
            if (response.status === 404) {

                throw new Error('Faculty member not found');
            }

            // Handle other HTTP errors
            if (!response.ok) {

                throw new Error(
                    'Unable to retrieve faculty member'
                );
            }

            return response.json();
        })

        .then(facultyMember => {

            displayFacultyMember(facultyMember);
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


// Display an individual faculty member
function displayFacultyMember(facultyMember) {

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

    // Display the faculty member's name
    const name = document.createElement('h5');

    name.className = 'card-title';

    name.textContent =
        facultyMember.first_name + ' ' + facultyMember.last_name;

    // Display the faculty member's ID
    const id = document.createElement('p');

    id.className = 'mb-1';

    id.textContent =
        'Faculty ID: ' + facultyMember.faculty_id;

    // Display the faculty member's email
    const email = document.createElement('p');

    email.className = 'mb-0';

    email.textContent =
        'Email: ' + (facultyMember.email || 'Not provided');

    // Assemble the card
    cardBody.appendChild(name);

    cardBody.appendChild(id);

    cardBody.appendChild(email);

    card.appendChild(cardBody);

    result.appendChild(card);
}


// POST - Create a new faculty member
function addFaculty(event) {

    // Prevent the form from reloading the page
    event.preventDefault();

    // Get the add faculty form
    const form =
        document.getElementById('add-faculty-form');

    // Get the submit button
    const submitButton =
        form.querySelector('button[type="submit"]');

    // Clear previous messages
    clearMessage('faculty-message');

    // Get the faculty member information
    const firstName =
        document.getElementById('first-name')
            .value.trim();

    const lastName =
        document.getElementById('last-name')
            .value.trim();

    const email =
        document.getElementById('email')
            .value.trim();

    // Create the faculty member object
    const facultyMember = {

        first_name: firstName,

        last_name: lastName,

        email: email || null
    };

    // Validate the faculty member information
    const validationError = validateFaculty(facultyMember);

    if (validationError) {

        showMessage(
            'faculty-message',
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

    // Send a POST request to the Faculty API
    fetch(uri, {

        method: 'POST',

        headers: {
            'Content-Type': 'application/json'
        },

        body: JSON.stringify(facultyMember)
    })

        // Process the HTTP response
        .then(async response => {

            const data = await response.json();

            // Handle unsuccessful requests
            if (!response.ok) {

                throw new Error(
                    data.message ||
                    'Unable to create faculty member'
                );
            }

            return data;
        })

        // Process the successful response
        .then(data => {

            // Display a success message
            showMessage(
                'faculty-message',
                data.message ||
                'Faculty member created successfully!',
                'success'
            );

            // Clear the form
            form.reset();

            // Refresh the faculty table
            getFaculty();
        })

        // Handle errors
        .catch(error => {

            showMessage(
                'faculty-message',
                error.message,
                'danger'
            );

            console.error(error);
        })

        // Restore the submit button
        .finally(() => {

            submitButton.disabled = false;

            submitButton.textContent = 'Add Faculty';
        });
}


// GET - Retrieve faculty member information for editing
function editFaculty(facultyId) {

    // Convert the ID to a string for validation
    const id = String(facultyId);

    // Validate the faculty member ID
    if (!isValidFacultyId(id)) {

        showMessage(
            'faculty-message',
            'Invalid faculty member ID.',
            'danger'
        );

        return;
    }

    // Clear previous messages
    clearMessage('faculty-message');
    clearMessage('edit-message');

    // Retrieve the selected faculty member from the Faculty API    
    fetch(`${uri}/${id}`)

        .then(async response => {

            const data = await response.json();

            if (!response.ok) {

                throw new Error(
                    data.message ||
                    'Unable to retrieve faculty member'
                );
            }

            return data;
        })

        .then(faculty => {

            // Populate the edit form
            document.getElementById('edit-faculty-id')
                .value = faculty.faculty_id;

            document.getElementById('edit-first-name')
                .value = faculty.first_name;

            document.getElementById('edit-last-name')
                .value = faculty.last_name;

            document.getElementById('edit-email')
                .value = faculty.email || '';

            // Retrieve the Bootstrap modal
            const modal = bootstrap.Modal.getOrCreateInstance(
                document.getElementById('editFacultyModal')
            );

            // Open the modal
            modal.show();
        })

        .catch(error => {

            showMessage(
                'faculty-message',
                error.message,
                'danger'
            );

            console.error(error);
        });
}


// PUT - Update an existing faculty member  
function updateFaculty(event) {

    // Prevent the page from reloading
    event.preventDefault();

    // Retrieve the edit form
    const form =
        document.getElementById('edit-faculty-form');

    const submitButton =
        form.querySelector('button[type="submit"]');

    // Prevent repeated submissions
    if (submitButton.disabled) {
        return;
    }

    // Clear previous validation messages
    clearMessage('edit-message');

    // Retrieve the faculty member ID
    const id =
        document.getElementById('edit-faculty-id')
            .value.trim();

    // Validate the faculty member ID
    if (!isValidFacultyId(id)) {

        showMessage(
            'edit-message',
            'Invalid faculty member ID.',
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

    // Create the updated faculty member object
    const faculty = {

        first_name: firstName,

        last_name: lastName,

        email: email || null
    };

    // Reuse our existing validation function
    const validationError = validateFaculty(faculty);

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

    // Send a PUT request to the Faculty API
    fetch(`${uri}/${id}`, {

        method: 'PUT',

        headers: {
            'Content-Type': 'application/json'
        },

        body: JSON.stringify(faculty)
    })

        .then(async response => {

            const data = await response.json();

            // Handle unsuccessful requests
            if (!response.ok) {

                throw new Error(
                    data.message ||
                    'Unable to update faculty member'
                );
            }

            return data;
        })

        .then(data => {

            // Retrieve and close the edit modal
            const modal = bootstrap.Modal.getOrCreateInstance(
                document.getElementById('editFacultyModal')
            );

            modal.hide();

            // Display a success message
            showMessage(
                'faculty-message',
                data.message ||
                'Faculty member updated successfully!',
                'success'
            );

            // Clear the edit form
            form.reset();

            // Clear outdated search results
            clearMessage('search-result');

            // Refresh the faculty table
            getFaculty();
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

// DELETE - Delete an existing faculty member
function deleteFaculty(faculty, deleteButton) {

    // Retrieve the faculty member ID
    const id = String(faculty.faculty_id);

    // Validate the faculty member ID
    if (!isValidFacultyId(id)) {

        showMessage(
            'faculty-message',
            'Invalid faculty member ID.',
            'danger'
        );

        return;
    }

    // Prevent repeated deletion requests
    if (deleteButton.disabled) {

        return;
    }

    // Retrieve the faculty member's full name
    const fullName =
        faculty.first_name + ' ' + faculty.last_name;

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
    clearMessage('faculty-message');

    // Disable the button while processing
    deleteButton.disabled = true;

    deleteButton.textContent = 'Deleting...';

    // Send a DELETE request to the Faculty API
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
                    'Unable to delete faculty member'
                );
            }

            return data;
        })

        // Process the successful response
        .then(data => {

            // Display a success message
            showMessage(
                'faculty-message',
                data.message ||
                'Faculty member deleted successfully!',
                'success'
            );

            // Clear outdated search results
            clearMessage('search-result');

            // Refresh the faculty table
            getFaculty();
        })

        // Handle errors and course assignment conflicts
        .catch(error => {

            showMessage(
                'faculty-message',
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

// Search faculty form
document.getElementById('search-faculty-form')
    .addEventListener('submit', findFaculty);


// Refresh the faculty table
document.getElementById('refresh-faculty')
    .addEventListener('click', function() {

        clearMessage('faculty-message');

        getFaculty();
    });


// Add faculty form
document.getElementById('add-faculty-form')
    .addEventListener('submit', addFaculty);


// Edit faculty form
document.getElementById('edit-faculty-form')
    .addEventListener('submit', updateFaculty);


// Retrieve all faculty members when the page opens
getFaculty();
