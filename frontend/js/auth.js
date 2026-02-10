const API_URL = 'http://localhost:5000/api';

document.addEventListener('DOMContentLoaded', () => {
    // --- REGISTRATION LOGIC ---
    const roleSelection = document.getElementById('role-selection');
    const userRegisterForm = document.getElementById('user-register-form');
    const adminRegisterForm = document.getElementById('admin-register-form');
    const showUserFormBtn = document.getElementById('show-user-form');
    const showAdminFormBtn = document.getElementById('show-admin-form');

    if (roleSelection) {
        showUserFormBtn.addEventListener('click', () => {
            roleSelection.classList.add('hidden');
            userRegisterForm.classList.remove('hidden');
        });

        showAdminFormBtn.addEventListener('click', () => {
            roleSelection.classList.add('hidden');
            adminRegisterForm.classList.remove('hidden');
        });

        userRegisterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const userData = {
                name: document.getElementById('user-name').value,
                email: document.getElementById('user-email').value,
                password: document.getElementById('user-password').value,
                year: document.getElementById('year').value,
                department: document.getElementById('department').value,
                role: 'student'
            };
            registerUser(userData);
        });

        adminRegisterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const adminData = {
                email: document.getElementById('admin-email').value,
                password: document.getElementById('admin-password').value,
                role: 'admin'
            };
            registerUser(adminData);
        });
    }

    // --- LOGIN LOGIC ---
    const loginRoleSelection = document.getElementById('login-role-selection');
    const userLoginForm = document.getElementById('user-login-form');
    const adminLoginForm = document.getElementById('admin-login-form');
    const showUserLoginBtn = document.getElementById('show-user-login');
    const showAdminLoginBtn = document.getElementById('show-admin-login');

    if (loginRoleSelection) {
        showUserLoginBtn.addEventListener('click', () => {
            loginRoleSelection.classList.add('hidden');
            userLoginForm.classList.remove('hidden');
        });

        showAdminLoginBtn.addEventListener('click', () => {
            loginRoleSelection.classList.add('hidden');
            adminLoginForm.classList.remove('hidden');
        });

        userLoginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('user-email-login').value;
            const password = document.getElementById('user-password-login').value;
            loginUser({ email, password });
        });

        adminLoginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('admin-email-login').value;
            const password = document.getElementById('admin-password-login').value;
            loginUser({ email, password });
        });
    }
});

async function loginUser(loginData) {
    try {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(loginData),
        });

        const data = await res.json();

        if (res.ok) {
            localStorage.setItem('token', data.token);
            const user = JSON.parse(atob(data.token.split('.')[1])).user;
            if (user.role === 'admin') {
                window.location.href = 'admin.html';
            } else {
                window.location.href = 'dashboard.html';
            }
        } else {
            alert(`Error: ${data.msg}`);
        }
    } catch (err) {
        console.error(err);
        alert('Server error during login.');
    }
}

async function registerUser(userData) {
    try {
        const res = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData),
        });

        const data = await res.json();

        if (res.ok) {
            alert('Registration successful! Please log in.');
            window.location.href = 'login.html';
        } else {
            alert(`Error: ${data.msg}`);
        }
    } catch (err) {
        console.error(err);
        alert('Server error during registration.');
    }
}
