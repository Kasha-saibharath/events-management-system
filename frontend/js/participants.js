const API_URL = 'http://localhost:5000/api';
const token = localStorage.getItem('token');

document.addEventListener('DOMContentLoaded', () => {
    if (!token) {
        window.location.href = 'login.html';
        return;
    }

    const urlParams = new URLSearchParams(window.location.search);
    const eventId = urlParams.get('id');

    if (eventId) {
        loadParticipants(eventId);
    }

    const logoutButton = document.getElementById('logout');
    if (logoutButton) {
        logoutButton.addEventListener('click', () => {
            localStorage.removeItem('token');
            window.location.href = 'login.html';
        });
    }
});

async function loadParticipants(eventId) {
    try {
        const res = await fetch(`${API_URL}/events/${eventId}`, {
            headers: { 'x-auth-token': token },
        });

        if (!res.ok) {
            throw new Error('Failed to fetch event details');
        }

        const event = await res.json();

        document.getElementById('event-title').textContent = `Participants for: ${event.title}`;

        const participantsList = document.getElementById('participants-list');
        participantsList.innerHTML = '';

        if (event.registeredUsers && event.registeredUsers.length > 0) {
            const list = document.createElement('ul');
            event.registeredUsers.forEach(user => {
                const item = document.createElement('li');
                item.textContent = user.name;
                list.appendChild(item);
            });
            participantsList.appendChild(list);
        } else {
            participantsList.innerHTML = '<p>No users are registered for this event.</p>';
        }
    } catch (err) {
        console.error(err);
        document.getElementById('participants-list').innerHTML = '<p>Error loading participants.</p>';
    }
}
