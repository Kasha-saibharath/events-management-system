const API_URL = 'http://localhost:5000/api';
const token = localStorage.getItem('token');

document.addEventListener('DOMContentLoaded', () => {
    if (!token) {
        window.location.href = 'login.html';
        return;
    }

    loadDashboard();

    const logoutButton = document.getElementById('logout');
    logoutButton.addEventListener('click', () => {
        localStorage.removeItem('token');
        window.location.href = 'login.html';
    });
});

async function loadDashboard() {
    try {
        // Fetch user profile and registered events
        const profileRes = await fetch(`${API_URL}/auth/me`, {
            headers: { 'x-auth-token': token },
        });
        const { user, events: registeredEventsData } = await profileRes.json();

        document.getElementById('user-name').textContent = user.name;

        // Fetch all upcoming events
        const eventsRes = await fetch(`${API_URL}/events`);
        const allEvents = await eventsRes.json();

        displayUpcomingEvents(allEvents);
        displayRegisteredEvents(registeredEventsData);

    } catch (err) {
        console.error(err);
    }
}

function displayUpcomingEvents(events) {
    const container = document.getElementById('upcoming-events');
    container.innerHTML = '';
    if (events.length > 0) {
        events.slice(0, 5).forEach(event => { // Show first 5 upcoming events
            const eventElement = document.createElement('div');
            eventElement.className = 'event-card';
            eventElement.innerHTML = `
                <h3>${event.title}</h3>
                <p><strong>Date:</strong> ${new Date(event.date).toLocaleDateString()}</p>
                <p><strong>Venue:</strong> ${event.venue}</p>
                <a href="event.html?id=${event._id}">View Details</a>
            `;
            container.appendChild(eventElement);
        });
    } else {
        container.innerHTML = '<p>No upcoming events.</p>';
    }
}

function displayRegisteredEvents(events) {
    const container = document.getElementById('registered-events');
    container.innerHTML = '';
    if (events.length > 0) {
        events.forEach(event => {
            const eventElement = document.createElement('div');
            eventElement.className = 'event-card';
            eventElement.innerHTML = `
                <h3>${event.title}</h3>
                <p><strong>Date:</strong> ${new Date(event.date).toLocaleDateString()}</p>
                <button onclick="cancelRegistration('${event._id}')">Cancel Registration</button>
            `;
            container.appendChild(eventElement);
        });
    } else {
        container.innerHTML = '<p>You have no registered events.</p>';
    }
}

async function cancelRegistration(eventId) {
    if (!confirm('Are you sure you want to cancel your registration?')) return;

    try {
        const res = await fetch(`${API_URL}/events/${eventId}/cancel`, {
            method: 'POST',
            headers: { 'x-auth-token': token },
        });

        if (res.ok) {
            alert('Registration cancelled.');
            loadDashboard(); // Refresh dashboard
        } else {
            const data = await res.json();
            alert(`Error: ${data.msg}`);
        }
    } catch (err) {
        console.error(err);
    }
}
