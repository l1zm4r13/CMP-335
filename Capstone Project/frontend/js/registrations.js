
// API endpoints
const uri = '/api/registrations';

const studentUri = '/api/students';

const courseUri = '/api/courses';


// Display success or error messages
function showMessage(elementId, message, type) {

    const element = document.getElementById(elementId);

    element.className = 'alert alert-' + type;

    element.textContent = message;
}


// Clear messages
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


// Process API responses
async function processResponse(response) {

    const data = await response.json();

    if (!response.ok) {

        throw new Error(
            data.message || 'Unable to complete the request'
        );
    }

    return data;
}


// Retrieve the student's full name
function getStudentName(registration) {

    return registration.student_first_name
        + ' '
        + registration.student_last_name;
}


// Retrieve the faculty member's full name
function getFacultyName(registration) {

    return registration.faculty_first_name
        + ' '
        + registration.faculty_last_name;
}


// Create a table cell
function createCell(value) {

    const cell = document.createElement('td');

    cell.textContent = value;

    return cell;
}


// Retrieve registration information from a form
function readRegistrationForm(prefix = '') {

    return {

        student_id: Number(
            document.getElementById(prefix + 'student-id').value
        ),

        course_id: Number(
            document.getElementById(prefix + 'course-id').value
        )
    };
}


// Validate registration information
function validateRegistration(registration) {

    if (!isValidId(String(registration.student_id))) {

        return 'Please select a valid student.';
    }

    if (!isValidId(String(registration.course_id))) {

        return 'Please select a valid course.';
    }

    return null;
}


// Retrieve students and courses for the dropdowns
function loadRegistrationOptions() {

    return Promise.all([

        fetch(studentUri).then(processResponse),

        fetch(courseUri).then(processResponse)

    ])

        .then(([students, courses]) => {

            // Populate student dropdowns
            populateStudentSelect('student-id', students);

            populateStudentSelect('edit-student-id', students);

            populateStudentSelect(
                'schedule-student-id',
                students
            );

            // Populate course dropdowns
            populateCourseSelect('course-id', courses);

            populateCourseSelect('edit-course-id', courses);

            populateCourseSelect(
                'roster-course-id',
                courses
            );
        });
}


// Populate a student dropdown
function populateStudentSelect(elementId, students) {

    const select = document.getElementById(elementId);

    const selectedValue = select.value;

    select.textContent = '';

    const defaultOption = document.createElement('option');

    defaultOption.value = '';

    defaultOption.textContent = 'Select student';

    select.appendChild(defaultOption);

    students.forEach(function(student) {

        const option = document.createElement('option');

        option.value = student.student_id;

        option.textContent =
            student.first_name + ' ' + student.last_name;

        select.appendChild(option);
    });

    // Restore the previous selection
    select.value = selectedValue;

    if (select.selectedIndex === -1) {

        select.value = '';
    }
}


// Populate a course dropdown
function populateCourseSelect(elementId, courses) {

    const select = document.getElementById(elementId);

    const selectedValue = select.value;

    select.textContent = '';

    const defaultOption = document.createElement('option');

    defaultOption.value = '';

    defaultOption.textContent = 'Select course';

    select.appendChild(defaultOption);

    courses.forEach(function(course) {

        const option = document.createElement('option');

        option.value = course.course_id;

        option.textContent =
            course.course_number
            + ' - '
            + course.course_name
            + ' (' + getFacultyName(course) + ')';

        select.appendChild(option);
    });

    // Restore the previous selection
    select.value = selectedValue;

    if (select.selectedIndex === -1) {

        select.value = '';
    }
}

// GET - Retrieve all registrations
function getRegistrations() {

    const total =
        document.getElementById('registration-total');

    total.textContent = '-- records';

    displayTableMessage('Loading registration records...');

    return fetch(uri)

        .then(processResponse)

        .then(registrations => {

            displayRegistrations(registrations);
        })

        .catch(error => {

            displayTableMessage(
                'Unable to load registration records.'
            );

            showMessage(
                'registration-message',
                error.message,
                'danger'
            );

            console.error(error);
        });
}


// Display a message inside the registration table
function displayTableMessage(message) {

    const tableBody =
        document.getElementById('registration-table-body');

    tableBody.textContent = '';

    const row = document.createElement('tr');

    const cell = createCell(message);

    cell.colSpan = 6;

    cell.className = 'text-center text-secondary';

    row.appendChild(cell);

    tableBody.appendChild(row);
}


// Display all registrations
function displayRegistrations(registrations) {

    const tableBody =
        document.getElementById('registration-table-body');

    const total =
        document.getElementById('registration-total');

    tableBody.textContent = '';

    total.textContent = registrations.length + ' records';

    if (registrations.length === 0) {

        displayTableMessage('No registrations found.');

        return;
    }

    registrations.forEach(function(registration) {

        const row = document.createElement('tr');

        // Registration information
        row.appendChild(createCell(registration.id));

        row.appendChild(
            createCell(getStudentName(registration))
        );

        row.appendChild(
            createCell(registration.course_number)
        );

        row.appendChild(
            createCell(registration.course_name)
        );

        row.appendChild(
            createCell(getFacultyName(registration))
        );

        // Actions
        const actionCell = document.createElement('td');

        // Edit button
        const editButton = document.createElement('button');

        editButton.type = 'button';

        editButton.className = 'btn btn-primary btn-sm me-2';

        editButton.textContent = 'Edit';

        editButton.addEventListener('click', function() {

            editRegistration(registration.id);
        });

        // Unregister button
        const deleteButton = document.createElement('button');

        deleteButton.type = 'button';

        deleteButton.className = 'btn btn-danger btn-sm';

        deleteButton.textContent = 'Unregister';

        deleteButton.addEventListener('click', function() {

            deleteRegistration(registration, deleteButton);
        });

        actionCell.appendChild(editButton);

        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);

        tableBody.appendChild(row);
    });
}


// GET by ID - Find an individual registration
function findRegistration(event) {

    event.preventDefault();

    const id = document.getElementById('search-id')
        .value.trim();

    if (!isValidId(id)) {

        showMessage(
            'search-result',
            'Please enter a valid positive registration ID.',
            'danger'
        );

        return;
    }

    showMessage(
        'search-result',
        'Searching for registration...',
        'info'
    );

    fetch(`${uri}/${id}`)

        .then(processResponse)

        .then(registration => {

            displayRegistration(registration);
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


// Display an individual registration
function displayRegistration(registration) {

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

    title.textContent = getStudentName(registration);

    cardBody.appendChild(title);

    const details = [

        'Registration ID: ' + registration.id,

        'Course Number: ' + registration.course_number,

        'Course Name: ' + registration.course_name,

        'Faculty Member: ' + getFacultyName(registration)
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


// POST - Register a student
function addRegistration(event) {

    event.preventDefault();

    const form =
        document.getElementById('add-registration-form');

    const submitButton =
        form.querySelector('button[type="submit"]');

    if (submitButton.disabled) {

        return;
    }

    clearMessage('registration-message');

    const registration = readRegistrationForm();

    const validationError =
        validateRegistration(registration);

    if (validationError) {

        showMessage(
            'registration-message',
            validationError,
            'danger'
        );

        return;
    }

    submitButton.disabled = true;

    submitButton.textContent = 'Registering...';

    // Send the POST request
    fetch(uri, {

        method: 'POST',

        headers: {
            'Content-Type': 'application/json'
        },

        body: JSON.stringify(registration)
    })

        .then(processResponse)

        .then(data => {

            showMessage(
                'registration-message',
                data.message || 'Student registered successfully!',
                'success'
            );

            form.reset();

            getRegistrations();

            clearMessage('search-result');

            clearStudentSchedule();

            clearCourseRoster();
        })

        .catch(error => {

            showMessage(
                'registration-message',
                error.message,
                'danger'
            );

            console.error(error);
        })

        .finally(() => {

            submitButton.disabled = false;

            submitButton.textContent = 'Register Student';
        });
}


// GET - Retrieve registration information for editing
function editRegistration(registrationId) {

    const id = String(registrationId);

    if (!isValidId(id)) {

        showMessage(
            'registration-message',
            'Invalid registration ID.',
            'danger'
        );

        return;
    }

    clearMessage('registration-message');

    clearMessage('edit-message');

    // Refresh dropdown options before opening the modal
    loadRegistrationOptions()

        .then(() => fetch(`${uri}/${id}`))

        .then(processResponse)

        .then(registration => {

            document.getElementById('edit-registration-id')
                .value = registration.id;

            document.getElementById('edit-student-id')
                .value = registration.student_id;

            document.getElementById('edit-course-id')
                .value = registration.course_id;

            const modal = bootstrap.Modal.getOrCreateInstance(
                document.getElementById('editRegistrationModal')
            );

            modal.show();
        })

        .catch(error => {

            showMessage(
                'registration-message',
                error.message,
                'danger'
            );

            console.error(error);
        });
}


// PUT - Update an existing registration
function updateRegistration(event) {

    event.preventDefault();

    const form =
        document.getElementById('edit-registration-form');

    const submitButton =
        form.querySelector('button[type="submit"]');

    if (submitButton.disabled) {

        return;
    }

    clearMessage('edit-message');

    const id =
        document.getElementById('edit-registration-id')
            .value.trim();

    if (!isValidId(id)) {

        showMessage(
            'edit-message',
            'Invalid registration ID.',
            'danger'
        );

        return;
    }

    const registration = readRegistrationForm('edit-');

    const validationError =
        validateRegistration(registration);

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

        body: JSON.stringify(registration)
    })

        .then(processResponse)

        .then(data => {

            const modal = bootstrap.Modal.getOrCreateInstance(
                document.getElementById('editRegistrationModal')
            );

            modal.hide();

            showMessage(
                'registration-message',
                data.message || 'Registration updated successfully!',
                'success'
            );

            form.reset();

            getRegistrations();

            clearMessage('search-result');

            clearStudentSchedule();

            clearCourseRoster();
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


// DELETE - Unregister a student from a course
function deleteRegistration(registration, deleteButton) {

    const id = String(registration.id);

    if (!isValidId(id)) {

        showMessage(
            'registration-message',
            'Invalid registration ID.',
            'danger'
        );

        return;
    }

    if (deleteButton.disabled) {

        return;
    }

    const studentName = getStudentName(registration);

    const courseTitle =
        registration.course_number
        + ' - '
        + registration.course_name;

    // Confirm the unregister operation
    const confirmed = window.confirm(

        'Are you sure you want to unregister '
        + studentName
        + ' from '
        + courseTitle
        + '?\n\nThis will remove the registration, '
        + 'but will not delete the student or course.'
    );

    if (!confirmed) {

        return;
    }

    clearMessage('registration-message');

    deleteButton.disabled = true;

    deleteButton.textContent = 'Unregistering...';

    // Send the DELETE request
    fetch(`${uri}/${id}`, {

        method: 'DELETE'
    })

        .then(processResponse)

        .then(data => {

            showMessage(
                'registration-message',
                data.message || 'Student unregistered successfully!',
                'success'
            );

            clearMessage('search-result');

            getRegistrations();

            clearStudentSchedule();

            clearCourseRoster();
        })

        .catch(error => {

            showMessage(
                'registration-message',
                error.message,
                'danger'
            );

            console.error(error);
        })

        .finally(() => {

            deleteButton.disabled = false;

            deleteButton.textContent = 'Unregister';
        });
}


// GET - Retrieve a student's schedule
function getStudentSchedule(event) {

    event.preventDefault();

    const select =
        document.getElementById('schedule-student-id');

    const id = select.value;

    clearStudentSchedule();

    if (!isValidId(id)) {

        showMessage(
            'schedule-message',
            'Please select a valid student.',
            'danger'
        );

        return;
    }

    showMessage(
        'schedule-message',
        'Loading student schedule...',
        'info'
    );

    fetch(`${uri}/student/${id}`)

        .then(processResponse)

        .then(registrations => {

            // Ignore results if the selection has changed
            if (select.value !== id) {

                return;
            }

            displayStudentSchedule(registrations);
        })

        .catch(error => {

            if (select.value !== id) {

                return;
            }

            showMessage(
                'schedule-message',
                error.message,
                'danger'
            );

            console.error(error);
        });
}


// Display a student's schedule
function displayStudentSchedule(registrations) {

    const tableBody =
        document.getElementById('schedule-table-body');

    tableBody.textContent = '';

    if (registrations.length === 0) {

        showMessage(
            'schedule-message',
            'No courses registered for this student.',
            'info'
        );

        return;
    }

    showMessage(
        'schedule-message',
        registrations.length + ' registered course(s) found.',
        'success'
    );

    registrations.forEach(function(registration) {

        const row = document.createElement('tr');

        row.appendChild(
            createCell(registration.course_number)
        );

        row.appendChild(
            createCell(registration.course_name)
        );

        row.appendChild(
            createCell(getFacultyName(registration))
        );

        tableBody.appendChild(row);
    });
}


// Clear outdated student schedule results
function clearStudentSchedule() {

    document.getElementById('schedule-table-body')
        .textContent = '';

    clearMessage('schedule-message');
}


// GET - Retrieve a course roster
function getCourseRoster(event) {

    event.preventDefault();

    const select =
        document.getElementById('roster-course-id');

    const id = select.value;

    clearCourseRoster();

    if (!isValidId(id)) {

        showMessage(
            'roster-message',
            'Please select a valid course.',
            'danger'
        );

        return;
    }

    showMessage(
        'roster-message',
        'Loading course roster...',
        'info'
    );

    // Retrieve roster and course information
    Promise.all([

        fetch(`${uri}/course/${id}`)
            .then(processResponse),

        fetch(`${courseUri}/${id}`)
            .then(processResponse)

    ])

        .then(([registrations, course]) => {

            // Ignore results if the selection has changed
            if (select.value !== id) {

                return;
            }

            displayCourseRoster(registrations, course);
        })

        .catch(error => {

            if (select.value !== id) {

                return;
            }

            showMessage(
                'roster-message',
                error.message,
                'danger'
            );

            console.error(error);
        });
}


// Display a course roster
function displayCourseRoster(registrations, course) {

    const tableBody =
        document.getElementById('roster-table-body');

    tableBody.textContent = '';

    displayRosterSummary(registrations.length, course);

    if (registrations.length === 0) {

        showMessage(
            'roster-message',
            'No students registered for this course.',
            'info'
        );

        return;
    }

    showMessage(
        'roster-message',
        registrations.length + ' registered student(s) found.',
        'success'
    );

    registrations.forEach(function(registration) {

        const row = document.createElement('tr');

        row.appendChild(
            createCell(registration.student_first_name)
        );

        row.appendChild(
            createCell(registration.student_last_name)
        );

        row.appendChild(
            createCell(getFacultyName(registration))
        );

        tableBody.appendChild(row);
    });
}


// Display enrollment information
function displayRosterSummary(enrolled, course) {

    const summary =
        document.getElementById('roster-summary');

    summary.textContent = '';

    const limit = course.enrollment_limit;

    const available = Math.max(0, limit - enrolled);

    const percentage =
        Math.min(100, enrolled / limit * 100);

    // Course title
    const title = document.createElement('h6');

    title.textContent =
        course.course_number + ' - ' + course.course_name;

    summary.appendChild(title);

    // Faculty information
    const faculty = document.createElement('p');

    faculty.className = 'mb-1';

    faculty.textContent =
        'Faculty Member: ' + getFacultyName(course);

    summary.appendChild(faculty);

    // Enrollment information
    const enrollment = document.createElement('p');

    enrollment.className = 'mb-2';

    enrollment.textContent =
        enrolled + ' of ' + limit
        + ' places occupied. '
        + available + ' available.';

    summary.appendChild(enrollment);

    // Bootstrap progress bar
    const progress = document.createElement('div');

    progress.className = 'progress';

    progress.setAttribute('role', 'progressbar');

    progress.setAttribute(
        'aria-label',
        'Course enrollment'
    );

    progress.setAttribute(
        'aria-valuenow',
        String(Math.min(enrolled, limit))
    );

    progress.setAttribute('aria-valuemin', '0');

    progress.setAttribute(
        'aria-valuemax',
        String(limit)
    );

    const progressBar = document.createElement('div');

    progressBar.className = 'progress-bar';

    if (enrolled >= limit) {

        progressBar.classList.add('bg-danger');

    } else {

        progressBar.classList.add('bg-success');
    }

    progressBar.style.width = percentage + '%';

    progress.appendChild(progressBar);

    summary.appendChild(progress);
}


// Clear outdated course roster results
function clearCourseRoster() {

    document.getElementById('roster-table-body')
        .textContent = '';

    document.getElementById('roster-summary')
        .textContent = '';

    clearMessage('roster-message');
}


// Search registration form
document.getElementById('search-registration-form')
    .addEventListener('submit', findRegistration);


// Register student form
document.getElementById('add-registration-form')
    .addEventListener('submit', addRegistration);


// Edit registration form
document.getElementById('edit-registration-form')
    .addEventListener('submit', updateRegistration);


// Student schedule form
document.getElementById('student-schedule-form')
    .addEventListener('submit', getStudentSchedule);


// Course roster form
document.getElementById('course-roster-form')
    .addEventListener('submit', getCourseRoster);


// Clear outdated student schedule
document.getElementById('schedule-student-id')
    .addEventListener('change', clearStudentSchedule);


// Clear outdated course roster
document.getElementById('roster-course-id')
    .addEventListener('change', clearCourseRoster);


// Refresh registrations and dropdown options
document.getElementById('refresh-registrations')
    .addEventListener('click', function() {

        clearMessage('registration-message');

        clearMessage('search-result');

        clearStudentSchedule();

        clearCourseRoster();

        getRegistrations();

        loadRegistrationOptions()

            .catch(error => {

                showMessage(
                    'registration-message',
                    error.message,
                    'danger'
                );

                console.error(error);
            });
    });


// Load registrations when the page opens
getRegistrations();


// Load student and course dropdown options
loadRegistrationOptions()

    .catch(error => {

        showMessage(
            'registration-message',
            error.message,
            'danger'
        );

        console.error(error);
    });
