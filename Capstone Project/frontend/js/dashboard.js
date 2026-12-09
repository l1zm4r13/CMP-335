
// API endpoints
const studentUri = '/api/students';
const facultyUri = '/api/faculty';
const courseUri = '/api/courses';
const registrationUri = '/api/registrations';


// Retrieve data from an API
function getData(uri) {

    return fetch(uri)

        .then(response => {

            if (!response.ok) {
                throw new Error('Unable to retrieve ' + uri);
            }

            return response.json();
        });
}


// Load dashboard information
function loadDashboard() {

    // Retrieve data from all four services
    Promise.all([
        getData(studentUri),
        getData(facultyUri),
        getData(courseUri),
        getData(registrationUri)
    ])

        .then(data => {

            // Store the results from each API
            const students = data[0];
            const faculty = data[1];
            const courses = data[2];
            const registrations = data[3];

            // Update the summary cards
            document.getElementById('student-count')
                .textContent = students.length;

            document.getElementById('faculty-count')
                .textContent = faculty.length;

            document.getElementById('course-count')
                .textContent = courses.length;

            document.getElementById('registration-count')
                .textContent = registrations.length;

            // Display course enrollment
            displayEnrollment(courses, registrations);
        })

        .catch(error => {

            const message =
                document.getElementById('dashboard-message');

            message.className = 'alert alert-danger';

            message.textContent =
                'Unable to load dashboard information.';

            document.getElementById('course-enrollment')
                .textContent = 'Course information unavailable.';

            console.error(error);
        });
}


// Display course enrollment information
function displayEnrollment(courses, registrations) {

    const container =
        document.getElementById('course-enrollment');

    // Clear the previous content
    container.textContent = '';

    // Handle an empty course list
    if (courses.length === 0) {

        container.textContent = 'No courses available.';
        return;
    }

    // Display each course
    courses.forEach(function(course) {

        // Count registrations for this course
        const enrolled = registrations.filter(
            registration =>
                registration.course_id === course.course_id
        ).length;

        // Calculate enrollment percentage
        const percentage =
            (enrolled / course.enrollment_limit) * 100;

        // Create the course section
        const section = document.createElement('div');

        section.className = 'mb-3';

        // Create the course information
        const information = document.createElement('div');

        information.className =
            'd-flex justify-content-between flex-wrap mb-1';

        // Create the course name
        const name = document.createElement('span');

        name.textContent =
            course.course_number + ' - ' + course.course_name;

        // Create the enrollment count
        const count = document.createElement('span');

        count.className = 'text-secondary';

        count.textContent =
            enrolled + ' / ' + course.enrollment_limit;

        information.appendChild(name);
        information.appendChild(count);

        // Create the Bootstrap progress container
        const progress = document.createElement('div');

        progress.className = 'progress';

        progress.setAttribute('role', 'progressbar');

        progress.setAttribute(
            'aria-label',
            course.course_number + ' enrollment'
        );

        progress.setAttribute('aria-valuemin', '0');
        progress.setAttribute('aria-valuemax', '100');

        progress.setAttribute(
            'aria-valuenow',
            Math.min(100, Math.round(percentage))
        );

        // Create the progress bar
        const bar = document.createElement('div');

        bar.className = 'progress-bar';

        bar.style.width =
            Math.min(100, percentage) + '%';

        // Highlight courses that have reached capacity
        if (enrolled >= course.enrollment_limit) {

            bar.classList.add('bg-danger');
        }

        progress.appendChild(bar);

        // Add the course section to the dashboard
        section.appendChild(information);
        section.appendChild(progress);

        container.appendChild(section);
    });
}


// Load the dashboard when the page opens
loadDashboard();
