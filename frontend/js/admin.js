const API_URL = 'http://localhost:5000/api';
const token = localStorage.getItem('token');

document.addEventListener('DOMContentLoaded', () => {
    // Initial setup and security checks
    if (!token) {
        window.location.href = 'login.html';
        return;
    }
    const user = JSON.parse(atob(token.split('.')[1])).user;
    if (user.role !== 'admin') {
        alert('Access Denied: Admins only.');
        window.location.href = 'index.html';
        return;
    }

    // Page sections
    const sections = {
        dashboard: document.getElementById('dashboard-section'),
        manageEvents: document.getElementById('manage-events-section'),
        viewParticipants: document.getElementById('view-participants-section'),
    };

    // Navigation links
    const navLinks = {
        dashboard: document.getElementById('nav-dashboard'),
        manageEvents: document.getElementById('nav-manage-events'),
    };

    // Main header
    const mainHeader = document.getElementById('main-header');

    // Function to switch between sections
    const showSection = (sectionName) => {
        // Hide all sections
        Object.values(sections).forEach(section => section.classList.add('hidden'));
        // Deactivate all nav links
        Object.values(navLinks).forEach(link => link.classList.remove('active'));

        // Show the target section and activate the link
        sections[sectionName].classList.remove('hidden');
        if (navLinks[sectionName]) {
            navLinks[sectionName].classList.add('active');
        }
        
        // Update header text
        mainHeader.textContent = sectionName.charAt(0).toUpperCase() + sectionName.slice(1).replace(/([A-Z])/g, ' $1');
    };

    // Sidebar navigation event listeners
    navLinks.dashboard.addEventListener('click', () => showSection('dashboard'));
    navLinks.manageEvents.addEventListener('click', () => showSection('manageEvents'));

    // Form submissions
    document.getElementById('create-event-form').addEventListener('submit', createEvent);

    // Logout
    document.getElementById('logout').addEventListener('click', () => {
        localStorage.removeItem('token');
        window.location.href = 'login.html';
    });

    // Initial load
    loadAnalytics();
    loadEvents();
});

// Expose viewParticipants to global scope so it can be called from HTML onclick
window.viewParticipants = async (eventId) => {
    const sections = {
        dashboard: document.getElementById('dashboard-section'),
        manageEvents: document.getElementById('manage-events-section'),
        viewParticipants: document.getElementById('view-participants-section'),
    };
    const mainHeader = document.getElementById('main-header');
    const navLinks = {
        dashboard: document.getElementById('nav-dashboard'),
        manageEvents: document.getElementById('nav-manage-events'),
    };

    // Show the participants section
    Object.values(sections).forEach(section => section.classList.add('hidden'));
    Object.values(navLinks).forEach(link => link.classList.remove('active'));
    sections.viewParticipants.classList.remove('hidden');
    mainHeader.textContent = 'Event Participants';

    // Fetch and display participants
    const participantsList = document.getElementById('participants-list');
    const participantsTitle = document.getElementById('participants-event-title');
    participantsList.innerHTML = '<p>Loading participants...</p>';

    try {
        const res = await fetch(`${API_URL}/events/${eventId}`);
        if (!res.ok) throw new Error('Failed to fetch event details.');
        
        const event = await res.json();
        participantsTitle.textContent = `Participants for: ${event.title}`;

        if (event.registeredUsers && event.registeredUsers.length > 0) {
            const list = document.createElement('ul');
            event.registeredUsers.forEach(user => {
                const item = document.createElement('li');
                item.textContent = `${user.name} (${user.email}) - Dept: ${user.department}, Year: ${user.year}`;
                list.appendChild(item);
            });
            participantsList.innerHTML = '';
            participantsList.appendChild(list);
        } else {
            participantsList.innerHTML = '<p>No users are registered for this event.</p>';
        }
    } catch (err) {
        console.error(err);
        participantsList.innerHTML = '<p>Error loading participants.</p>';
    }
};

async function loadAnalytics() {
    try {
        const res = await fetch(`${API_URL}/admin/analytics`, {
            headers: { 'x-auth-token': token },
        });
        const data = await res.json();

        document.getElementById('total-users').textContent = data.totalUsers;
        document.getElementById('total-events').textContent = data.totalEvents;
        document.getElementById('total-registrations').textContent = data.totalRegistrations;
    } catch (err) {
        console.error(err);
    }
}

async function loadEvents() {
    const eventsList = document.getElementById('events-list');
    try {
        const res = await fetch(`${API_URL}/events`);
        const events = await res.json();

        eventsList.innerHTML = ''; // Clear list
        events.forEach(event => {
            const eventElement = document.createElement('div');
            eventElement.innerHTML = `
                <h3>${event.title}</h3>
                <p>${event.description}</p>
                <p><strong>Date:</strong> ${new Date(event.date).toLocaleDateString()}</p>
                <p><strong>Time:</strong> ${event.time}</p>
                <p><strong>Venue:</strong> ${event.venue}</p>
                <button onclick="deleteEvent('${event._id}')">Delete</button>
                <button onclick="viewParticipants('${event._id}')">View Participants</button>
            `;
            eventsList.appendChild(eventElement);
        });
    } catch (err) {
        console.error(err);
    }
}

async function createEvent(e) {
    e.preventDefault();
    const eventData = {
        title: document.getElementById('title').value,
        description: document.getElementById('description').value,
        date: document.getElementById('date').value,
        time: document.getElementById('time').value,
        venue: document.getElementById('venue').value,
        category: document.getElementById('category').value,
        capacity: document.getElementById('capacity').value,
    };

    try {
        const res = await fetch(`${API_URL}/events`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-auth-token': token,
            },
            body: JSON.stringify(eventData),
        });

        if (res.ok) {
            loadEvents(); // Reload events list
            document.getElementById('create-event-form').reset(); // Reset form
        } else {
            const errorData = await res.json();
            alert(`Error: ${errorData.msg}`);
        }
    } catch (err) {
        console.error(err);
    }
}



async function deleteEvent(eventId) {
    if (!confirm('Are you sure you want to delete this event?')) {
        return;
    }

    try {
        const res = await fetch(`${API_URL}/events/${eventId}`, {
            method: 'DELETE',
            headers: {
                'x-auth-token': token,
            },
        });

        if (res.ok) {
            loadEvents(); // Reload events list
        } else {
            const errorData = await res.json();
            alert(`Error: ${errorData.msg}`);
        }
    } catch (err) {
        console.error(err);
    }
}
