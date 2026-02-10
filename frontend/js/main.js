const API_URL = 'http://localhost:5000/api';

document.addEventListener('DOMContentLoaded', () => {
    loadSampleEvents();
});

async function loadSampleEvents() {
    const eventsContainer = document.getElementById('events-container');
    if (!eventsContainer) return;

    try {
        const res = await fetch(`${API_URL}/events`);
        const events = await res.json();

        eventsContainer.innerHTML = '';
        // Display only the first 4 events as samples
        events.slice(0, 4).forEach(event => {
            const eventElement = document.createElement('div');
            eventElement.className = 'event-card glass-effect';
            eventElement.innerHTML = `
                <div class="card-header">
                    <h3>${event.title}</h3>
                    <span class="event-tag">${event.category}</span>
                </div>
                <p><strong>Date:</strong> ${new Date(event.date).toLocaleDateString()}</p>
                <p>${event.description.substring(0, 100)}...</p>
            `;
            eventsContainer.appendChild(eventElement);
        });
    } catch (err) {
        console.error(err);
        eventsContainer.innerHTML = '<p>Could not load events at this time.</p>';
    }
}
