
// Get the sidebar element
const sidebar = document.getElementById('sidebar');

// Get the current page filename
const currentPage =
    window.location.pathname.split('/').pop()
    || 'index.html';


// Define our navigation links
const navigationLinks = [
    { name: 'Home', url: 'index.html' },
    { name: 'Students', url: 'students.html' },
    { name: 'Faculty', url: 'faculty.html' },
    { name: 'Courses', url: 'courses.html' },
    { name: 'Registration', url: 'registrations.html' }
];


// Create the sidebar heading
const heading = document.createElement('h4');

heading.textContent = 'College Registration';

sidebar.appendChild(heading);


// Create the sidebar subtitle
const subtitle = document.createElement('p');

subtitle.className = 'sidebar-subtitle';
subtitle.textContent = 'Management System';

sidebar.appendChild(subtitle);


// Add a horizontal divider
sidebar.appendChild(document.createElement('hr'));


// Create the navigation container
const navigation = document.createElement('nav');

navigation.className = 'nav flex-column';


// Create each navigation link
navigationLinks.forEach(function(item) {

    const link = document.createElement('a');

    link.className = 'nav-link';
    link.href = item.url;
    link.textContent = item.name;

    // Highlight the current page
    if (currentPage === item.url) {

        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
    }

    navigation.appendChild(link);
});


// Add the navigation to the sidebar
sidebar.appendChild(navigation);
