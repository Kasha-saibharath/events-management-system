const API_URL = 'http://localhost:5000/api';
const token = localStorage.getItem('token');

document.addEventListener('DOMContentLoaded', () => {
    if (!token) {
        window.location.href = 'login.html';
        return;
    }

    loadProfile();

    const updateProfileForm = document.getElementById('update-profile-form');
    updateProfileForm.addEventListener('submit', updateUserProfile);

    const logoutButton = document.getElementById('logout');
    logoutButton.addEventListener('click', () => {
        localStorage.removeItem('token');
        window.location.href = 'login.html';
    });
});

async function loadProfile() {
    try {
        const res = await fetch(`${API_URL}/auth/me`, {
            headers: {
                'x-auth-token': token,
            },
        });

        if (!res.ok) {
            throw new Error('Failed to fetch profile');
        }

        const { user, events } = await res.json();

        const userDetails = document.getElementById('user-details');
        userDetails.innerHTML = `
            <p><strong>Name:</strong> ${user.name}</p>
            <p><strong>Email:</strong> ${user.email}</p>
            <p><strong>Department:</strong> ${user.department || 'N/A'}</p>
            <p><strong>Year:</strong> ${user.year || 'N/A'}</p>
        `;

        // Pre-fill the update form
        document.getElementById('update-name').value = user.name;
        document.getElementById('update-department').value = user.department || '';
        document.getElementById('update-year').value = user.year || '';

        const registeredEvents = document.getElementById('registered-events');
        registeredEvents.innerHTML = '';
        if (events.length > 0) {
            events.forEach(event => {
                const eventElement = document.createElement('div');
                eventElement.innerHTML = `
                    <h3>${event.title}</h3>
                    <p>${event.description}</p>
                    <p><strong>Date:</strong> ${new Date(event.date).toLocaleDateString()}</p>
                    <button onclick="cancelRegistration('${event._id}')">Cancel Registration</button>
                `;
                registeredEvents.appendChild(eventElement);
            });
        } else {
            registeredEvents.innerHTML = '<p>You have not registered for any events.</p>';
        }
    } catch (err) {
        console.error(err);
        localStorage.removeItem('token');
        window.location.href = 'login.html';
    }
}

async function updateUserProfile(e) {
    e.preventDefault();

    const updatedData = {
        name: document.getElementById('update-name').value,
        department: document.getElementById('update-department').value,
        year: document.getElementById('update-year').value,
    };

    try {
        const res = await fetch(`${API_URL}/users/profile`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'x-auth-token': token,
            },
            body: JSON.stringify(updatedData),
        });

        if (res.ok) {
            alert('Profile updated successfully.');
            loadProfile(); // Refresh profile data
        } else {
            const errorData = await res.json();
            alert(`Error: ${errorData.msg}`);
        }
    } catch (err) {
        console.error(err);
    }
}

async function cancelRegistration(eventId) {
    if (!confirm('Are you sure you want to cancel your registration for this event?')) {
        return;
    }

    try {
        const res = await fetch(`${API_URL}/events/${eventId}/cancel`, {
            method: 'POST',
            headers: {
                'x-auth-token': token,
            },
        });

        if (res.ok) {
            alert('Registration cancelled successfully.');
            loadProfile(); // Refresh the profile to show updated event list
        } else {
            const errorData = await res.json();
            alert(`Error: ${errorData.msg}`);
        }
    } catch (err) {
        console.error(err);
    }
}
