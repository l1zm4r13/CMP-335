
// API endpoints
const uri = '/api/courses';

const facultyUri = '/api/faculty';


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


// Validate a positive integer ID
function isValidId(value) {

    const id = Number(value);

    return /^[1-9]\d*$/.test(value)
        && Number.isInteger(id)
        && String(id) === value
        && id <= 2147483647;
}


// Process an API response
async function processResponse(response) {

    const data = await response.json();

    if (!response.ok) {

        throw new Error(
            data.message || 'Unable to complete the request'
        );
    }

    return data;
}


// Validate course information
function validateCourse(course) {

    if (course.course_number === '') {

        return 'Course number is required.';
    }

    if (course.course_number.length > 20) {

        return 'Course number cannot exceed 20 characters.';
    }

    if (course.course_name === '') {

        return 'Course name is required.';
    }

    if (course.course_name.length > 100) {

        return 'Course name cannot exceed 100 characters.';
    }

    if (!isValidId(String(course.faculty_id))) {

        return 'Please select a valid faculty member.';
    }

    if (!isValidId(String(course.enrollment_limit))) {

        return 'Enrollment limit must be a positive integer.';
    }

    return null;
}


// Retrieve course information from a form
function readCourseForm(prefix = '') {

    return {

        course_number:
            document.getElementById(prefix + 'course-number')
                .value.trim(),

        course_name:
            document.getElementById(prefix + 'course-name')
                .value.trim(),

        faculty_id:
            Number(document.getElementById(
                prefix + 'faculty-id'
            ).value),

        enrollment_limit:
            Number(document.getElementById(
                prefix + 'enrollment-limit'
            ).value)
    };
}


// Retrieve the faculty member's full name
function getFacultyName(course) {

    return course.faculty_first_name
        + ' '
        + course.faculty_last_name;
}


// Create a table cell
function createCell(value) {

    const cell = document.createElement('td');

    cell.textContent = value;

    return cell;
}

// GET - Retrieve faculty members for the dropdowns
function loadFacultyOptions() {

    // Retrieve the faculty list
    return fetch(facultyUri)

        .then(processResponse)

        .then(facultyList => {

            // Populate all three faculty dropdowns
            populateFacultySelect('faculty-id', facultyList);

            populateFacultySelect('edit-faculty-id', facultyList);

            populateFacultySelect(
                'schedule-faculty-id',
                facultyList
            );

            return facultyList;
        });
}


// Populate a faculty dropdown
function populateFacultySelect(elementId, facultyList) {

    const select = document.getElementById(elementId);

    // Preserve the current selection
    const selectedValue = select.value;

    // Clear existing options
    select.textContent = '';

    // Create the default option
    const defaultOption = document.createElement('option');

    defaultOption.value = '';

    defaultOption.textContent = 'Select faculty member';

    select.appendChild(defaultOption);

    // Create one option for each faculty member
    facultyList.forEach(function(facultyMember) {

        const option = document.createElement('option');

        option.value = facultyMember.faculty_id;

        option.textContent =
            facultyMember.first_name
            + ' '
            + facultyMember.last_name;

        select.appendChild(option);
    });

    // Restore the previous selection if it still exists
    select.value = selectedValue;

    if (select.selectedIndex === -1) {

        select.value = '';
    }
}


// GET - Retrieve all courses
function getCourses() {

    const total = document.getElementById('course-total');

    total.textContent = '-- records';

    displayTableMessage('Loading course records...');

    return fetch(uri)

        .then(processResponse)

        .then(courses => {

            displayCourses(courses);
        })

        .catch(error => {

            displayTableMessage('Unable to load course records.');

            showMessage(
                'course-message',
                error.message,
                'danger'
            );

            console.error(error);
        });
}


// Display a message inside the course table
function displayTableMessage(message) {

    const tableBody =
        document.getElementById('course-table-body');

    tableBody.textContent = '';

    const row = document.createElement('tr');

    const cell = createCell(message);

    cell.colSpan = 6;

    cell.className = 'text-center text-secondary';

    row.appendChild(cell);

    tableBody.appendChild(row);
}


// Display all courses
function displayCourses(courses) {

    const tableBody =
        document.getElementById('course-table-body');

    const total =
        document.getElementById('course-total');

    tableBody.textContent = '';

    total.textContent = courses.length + ' records';

    if (courses.length === 0) {

        displayTableMessage('No courses found.');

        return;
    }

    courses.forEach(function(course) {

        const row = document.createElement('tr');

        // Course information
        row.appendChild(createCell(course.course_id));

        row.appendChild(createCell(course.course_number));

        row.appendChild(createCell(course.course_name));

        row.appendChild(createCell(getFacultyName(course)));

        row.appendChild(createCell(course.enrollment_limit));

        // Actions
        const actionCell = document.createElement('td');

        // Edit button
        const editButton = document.createElement('button');

        editButton.type = 'button';

        editButton.className = 'btn btn-primary btn-sm me-2';

        editButton.textContent = 'Edit';

        editButton.addEventListener('click', function() {

            editCourse(course.course_id);
        });

        // Delete button
        const deleteButton = document.createElement('button');

        deleteButton.type = 'button';

        deleteButton.className = 'btn btn-danger btn-sm';

        deleteButton.textContent = 'Delete';

        deleteButton.addEventListener('click', function() {

            deleteCourse(course, deleteButton);
        });

        actionCell.appendChild(editButton);

        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);

        tableBody.appendChild(row);
    });
}

// GET by ID - Find an individual course
function findCourse(event) {

    event.preventDefault();

    const id = document.getElementById('search-id')
        .value.trim();

    if (!isValidId(id)) {

        showMessage(
            'search-result',
            'Please enter a valid positive course ID.',
            'danger'
        );

        return;
    }

    showMessage(
        'search-result',
        'Searching for course...',
        'info'
    );

    fetch(`${uri}/${id}`)

        .then(processResponse)

        .then(course => {

            displayCourse(course);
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


// Display an individual course
function displayCourse(course) {

    const result =
        document.getElementById('search-result');

    result.textContent = '';

    result.className = 'mt-3';

    const card = document.createElement('div');

    card.className = 'card bg-light';

    const cardBody = document.createElement('div');

    cardBody.className = 'card-body';

    const title = document.createElement('h5');

    title.className = 'card-title';

    title.textContent =
        course.course_number + ' - ' + course.course_name;

    cardBody.appendChild(title);

    const details = [

        'Course ID: ' + course.course_id,

        'Faculty Member: ' + getFacultyName(course),

        'Enrollment Limit: ' + course.enrollment_limit
    ];

    details.forEach(function(detail) {

        const paragraph = document.createElement('p');

        paragraph.className = 'mb-1';

        paragraph.textContent = detail;

        cardBody.appendChild(paragraph);
    });

    card.appendChild(cardBody);

    result.appendChild(card);
}


// POST - Create a new course
function addCourse(event) {

    event.preventDefault();

    const form = document.getElementById('add-course-form');

    const submitButton =
        form.querySelector('button[type="submit"]');

    if (submitButton.disabled) {

        return;
    }

    clearMessage('course-message');

    // Retrieve and validate course information
    const course = readCourseForm();

    const validationError = validateCourse(course);

    if (validationError) {

        showMessage(
            'course-message',
            validationError,
            'danger'
        );

        return;
    }

    submitButton.disabled = true;

    submitButton.textContent = 'Adding...';

    // Send the POST request
    fetch(uri, {

        method: 'POST',

        headers: {
            'Content-Type': 'application/json'
        },

        body: JSON.stringify(course)
    })

        .then(processResponse)

        .then(data => {

            showMessage(
                'course-message',
                data.message || 'Course created successfully!',
                'success'
            );

            form.reset();

            getCourses();

            clearFacultySchedule();
        })

        .catch(error => {

            showMessage(
                'course-message',
                error.message,
                'danger'
            );

            console.error(error);
        })

        .finally(() => {

            submitButton.disabled = false;

            submitButton.textContent = 'Add Course';
        });
}


// GET - Retrieve course information for editing
function editCourse(courseId) {

    const id = String(courseId);

    if (!isValidId(id)) {

        showMessage(
            'course-message',
            'Invalid course ID.',
            'danger'
        );

        return;
    }

    clearMessage('course-message');

    clearMessage('edit-message');

    // Refresh faculty options before opening the modal
    loadFacultyOptions()

        .then(() => fetch(`${uri}/${id}`))

        .then(processResponse)

        .then(course => {

            document.getElementById('edit-course-id')
                .value = course.course_id;

            document.getElementById('edit-course-number')
                .value = course.course_number;

            document.getElementById('edit-course-name')
                .value = course.course_name;

            document.getElementById('edit-faculty-id')
                .value = course.faculty_id;

            document.getElementById('edit-enrollment-limit')
                .value = course.enrollment_limit;

            const modal = bootstrap.Modal.getOrCreateInstance(
                document.getElementById('editCourseModal')
            );

            modal.show();
        })

        .catch(error => {

            showMessage(
                'course-message',
                error.message,
                'danger'
            );

            console.error(error);
        });
}

// PUT - Update an existing course
function updateCourse(event) {

    event.preventDefault();

    const form = document.getElementById('edit-course-form');

    const submitButton =
        form.querySelector('button[type="submit"]');

    if (submitButton.disabled) {

        return;
    }

    clearMessage('edit-message');

    const id = document.getElementById('edit-course-id')
        .value.trim();

    if (!isValidId(id)) {

        showMessage(
            'edit-message',
            'Invalid course ID.',
            'danger'
        );

        return;
    }

    // Retrieve the updated course information
    const course = readCourseForm('edit-');

    const validationError = validateCourse(course);

    if (validationError) {

        showMessage(
            'edit-message',
            validationError,
            'danger'
        );

        return;
    }

    submitButton.disabled = true;

    submitButton.textContent = 'Saving...';

    // Send the PUT request
    fetch(`${uri}/${id}`, {

        method: 'PUT',

        headers: {
            'Content-Type': 'application/json'
        },

        body: JSON.stringify(course)
    })

        .then(processResponse)

        .then(data => {

            const modal = bootstrap.Modal.getOrCreateInstance(
                document.getElementById('editCourseModal')
            );

            modal.hide();

            showMessage(
                'course-message',
                data.message || 'Course updated successfully!',
                'success'
            );

            form.reset();

            clearMessage('search-result');

            getCourses();

            clearFacultySchedule();
        })

        .catch(error => {

            showMessage(
                'edit-message',
                error.message,
                'danger'
            );

            console.error(error);
        })

        .finally(() => {

            submitButton.disabled = false;

            submitButton.textContent = 'Save Changes';
        });
}


// DELETE - Delete an existing course
function deleteCourse(course, deleteButton) {

    const id = String(course.course_id);

    if (!isValidId(id)) {

        showMessage(
            'course-message',
            'Invalid course ID.',
            'danger'
        );

        return;
    }

    if (deleteButton.disabled) {

        return;
    }

    const courseTitle =
        course.course_number + ' - ' + course.course_name;

    // Confirm deletion
    const confirmed = window.confirm(
        'Are you sure you want to delete ' +
        courseTitle +
        '?\n\nThis action cannot be undone.'
    );

    if (!confirmed) {

        return;
    }

    clearMessage('course-message');

    deleteButton.disabled = true;

    deleteButton.textContent = 'Deleting...';

    // Send the DELETE request
    fetch(`${uri}/${id}`, {

        method: 'DELETE'
    })

        .then(processResponse)

        .then(data => {

            showMessage(
                'course-message',
                data.message || 'Course deleted successfully!',
                'success'
            );

            clearMessage('search-result');

            getCourses();

            clearFacultySchedule();
        })

        .catch(error => {

            showMessage(
                'course-message',
                error.message,
                'danger'
            );

            console.error(error);
        })

        .finally(() => {

            deleteButton.disabled = false;

            deleteButton.textContent = 'Delete';
        });
}


// GET - Retrieve courses assigned to a faculty member
function getFacultySchedule(event) {

    event.preventDefault();

    const id = document.getElementById('schedule-faculty-id')
        .value;

    clearFacultySchedule();

    if (!isValidId(id)) {

        showMessage(
            'schedule-message',
            'Please select a valid faculty member.',
            'danger'
        );

        return;
    }

    showMessage(
        'schedule-message',
        'Loading faculty schedule...',
        'info'
    );

    // Send a GET request using the faculty ID
    fetch(`${uri}/faculty/${id}`)

        .then(processResponse)

        .then(courses => {

            displayFacultySchedule(courses);
        })

        .catch(error => {

            showMessage(
                'schedule-message',
                error.message,
                'danger'
            );

            console.error(error);
        });
}


// Display the faculty schedule
function displayFacultySchedule(courses) {

    const tableBody =
        document.getElementById('schedule-table-body');

    tableBody.textContent = '';

    if (courses.length === 0) {

        showMessage(
            'schedule-message',
            'No courses assigned to this faculty member.',
            'info'
        );

        return;
    }

    showMessage(
        'schedule-message',
        courses.length + ' assigned course(s) found.',
        'success'
    );

    courses.forEach(function(course) {

        const row = document.createElement('tr');

        row.appendChild(createCell(course.course_number));

        row.appendChild(createCell(course.course_name));

        row.appendChild(createCell(getFacultyName(course)));

        row.appendChild(createCell(course.enrollment_limit));

        tableBody.appendChild(row);
    });
}


// Clear outdated faculty schedule results
function clearFacultySchedule() {

    document.getElementById('schedule-table-body')
        .textContent = '';

    clearMessage('schedule-message');
}


// Search course form
document.getElementById('search-course-form')
    .addEventListener('submit', findCourse);


// Add course form
document.getElementById('add-course-form')
    .addEventListener('submit', addCourse);


// Edit course form
document.getElementById('edit-course-form')
    .addEventListener('submit', updateCourse);


// Faculty schedule form
document.getElementById('faculty-schedule-form')
    .addEventListener('submit', getFacultySchedule);


// Clear outdated results when faculty selection changes
document.getElementById('schedule-faculty-id')
    .addEventListener('change', clearFacultySchedule);


// Refresh courses and faculty options
document.getElementById('refresh-courses')
    .addEventListener('click', function() {

        clearMessage('course-message');

        clearMessage('search-result');

        clearFacultySchedule();

        getCourses();

        loadFacultyOptions()

            .catch(error => {

                showMessage(
                    'course-message',
                    error.message,
                    'danger'
                );

                console.error(error);
            });
    });


// Load courses when the page opens
getCourses();


// Load faculty dropdown options
loadFacultyOptions()

    .catch(error => {

        showMessage(
            'course-message',
            error.message,
            'danger'
        );

        console.error(error);
    });
