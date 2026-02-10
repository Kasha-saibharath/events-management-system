const API_URL = 'http://localhost:5000/api';
const token = localStorage.getItem('token');

document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const eventId = urlParams.get('id');

    if (eventId) {
        loadEventDetails(eventId);
    }

    const logoutButton = document.getElementById('logout');
    if (logoutButton) {
        logoutButton.addEventListener('click', () => {
            localStorage.removeItem('token');
            window.location.href = 'login.html';
        });
    }
});

async function loadEventDetails(eventId) {
    const container = document.getElementById('event-details-container');
    try {
        const res = await fetch(`${API_URL}/events/${eventId}`);
        const event = await res.json();

        const seatsLeft = event.capacity - event.registeredUsers.length;

        container.innerHTML = `
            <h2>${event.title}</h2>
            <p>${event.description}</p>
            <p><strong>Date:</strong> ${new Date(event.date).toLocaleDateString()}</p>
            <p><strong>Time:</strong> ${event.time}</p>
            <p><strong>Venue:</strong> ${event.venue}</p>
            <p><strong>Category:</strong> ${event.category}</p>
            <p><strong>Seats Left:</strong> ${seatsLeft}</p>
            <button onclick="registerForEvent('${event._id}')">Register</button>
        `;
    } catch (err) {
        console.error(err);
        container.innerHTML = '<p>Error loading event details.</p>';
    }
}

async function registerForEvent(eventId) {
    if (!token) {
        alert('Please log in to register for events.');
        window.location.href = 'login.html';
        return;
    }

    try {
        const res = await fetch(`${API_URL}/events/${eventId}/register`, {
            method: 'POST',
            headers: { 'x-auth-token': token },
        });

        const data = await res.json();

        if (res.ok) {
            alert('Successfully registered for the event!');
            loadEventDetails(eventId); // Refresh details
        } else {
            alert(`Error: ${data.msg}`);
        }
    } catch (err) {
        console.error(err);
    }
}
