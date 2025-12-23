// ----------------- USER AUTHENTICATION -----------------
const signupForm = document.getElementById('signupForm');
if (signupForm) {
    signupForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const username = document.getElementById('signupUsername').value.trim();
        const password = document.getElementById('signupPassword').value.trim();
        let users = JSON.parse(localStorage.getItem('users')) || [];
        if (users.some(u => u.username === username)) {
            document.getElementById('signupError').textContent = "Username already exists!";
            return;
        }
        users.push({ username, password, expenses: [] });
        localStorage.setItem('users', JSON.stringify(users));
        alert("Account created! Please login.");
        window.location.href = 'index.html';
    });
}

const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const username = document.getElementById('loginUsername').value.trim();
        const password = document.getElementById('loginPassword').value.trim();

        // Admin login
        if(username === "admin" && password === "admin123") {
            localStorage.setItem('currentUser', 'admin');
            window.location.href = 'admin.html';
            return;
        }

        // Normal user login
        let users = JSON.parse(localStorage.getItem('users')) || [];
        const user = users.find(u => u.username === username && u.password === password);
        if (!user) {
            document.getElementById('loginError').textContent = "Incorrect username or password!";
            return;
        }
        localStorage.setItem('currentUser', username);
        window.location.href = 'home.html';
    });
}

// ----------------- PAGE ACCESS CONTROL -----------------
const currentUser = localStorage.getItem('currentUser');
if ((window.location.pathname.includes('home.html') ||
     window.location.pathname.includes('expenses.html') ||
     window.location.pathname.includes('add.html') ||
     window.location.pathname.includes('monthly.html') ||
     window.location.pathname.includes('graph.html')) && !currentUser) {
    window.location.href = 'index.html';
}

if (window.location.pathname.includes('admin.html') && currentUser !== 'admin') {
    window.location.href = 'index.html';
}

// ----------------- USER DATA -----------------
function getCurrentUserData() {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const username = localStorage.getItem('currentUser');
    return users.find(u => u.username === username);
}

function saveCurrentUserData(userData) {
    let users = JSON.parse(localStorage.getItem('users')) || [];
    const index = users.findIndex(u => u.username === userData.username);
    users[index] = userData;
    localStorage.setItem('users', JSON.stringify(users));
}

// ----------------- HOME PAGE -----------------
const userGreeting = document.getElementById('userGreeting');
if (userGreeting) {
    userGreeting.textContent = currentUser;
}

// ----------------- EXPENSES -----------------
let currentUserData = getCurrentUserData();
let expenses = currentUserData ? currentUserData.expenses : [];

function saveExpenses() {
    currentUserData.expenses = expenses;
    saveCurrentUserData(currentUserData);
}

function displayExpenses() {
    const tableBody = document.querySelector('#expensesTable tbody');
    if (!tableBody) return;
    tableBody.innerHTML = '';
    expenses.forEach((exp, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${exp.date}</td>
            <td>${exp.name}</td>
            <td>${exp.category}</td>
            <td>${exp.type}</td>
            <td>₹${exp.amount}</td>
            <td><button class="delete-btn" onclick="deleteExpense(${index})">Delete</button></td>
        `;
        tableBody.appendChild(tr);
    });
}

function deleteExpense(index) {
    expenses.splice(index, 1);
    saveExpenses();
    displayExpenses();
    updateHomeCards();
}

const expenseForm = document.getElementById('expenseForm');
if (expenseForm) {
    expenseForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const newExpense = {
            date: document.getElementById('date').value,
            name: document.getElementById('name').value,
            category: document.getElementById('category').value,
            type: document.getElementById('type').value,
            amount: parseFloat(document.getElementById('amount').value)
        };
        expenses.push(newExpense);
        saveExpenses();
        alert('Expense Added!');
        expenseForm.reset();
    });
}

function updateHomeCards() {
    const balanceElem = document.getElementById('balance');
    const incomeElem = document.getElementById('totalIncome');
    const expenseElem = document.getElementById('totalExpense');
    if (!balanceElem) return;
    let totalIncome = 0;
    let totalExpense = 0;
    expenses.forEach(exp => {
        if (exp.type === 'Income') totalIncome += exp.amount;
        else totalExpense += exp.amount;
    });
    balanceElem.textContent = totalIncome - totalExpense;
    incomeElem.textContent = totalIncome;
    expenseElem.textContent = totalExpense;
}

// Monthly calculation
function calculateMonthly() {
    const month = document.getElementById('monthPicker').value;
    if (!month) return alert('Select a month!');
    let total = 0;
    expenses.forEach(exp => {
        if (exp.date.startsWith(month) && exp.type === 'Expense') total += exp.amount;
    });
    document.getElementById('monthlyResult').textContent = `Total expenditure for ${month}: ₹${total}`;
}

// Graph
function displayChart() {
    const ctx = document.getElementById('expenseChart');
    if (!ctx) return;
    const categories = {};
    expenses.forEach(exp => {
        if (exp.type === 'Expense') {
            if (!categories[exp.category]) categories[exp.category] = 0;
            categories[exp.category] += exp.amount;
        }
    });
    new Chart(ctx, {
        type: 'pie',
        data: {
            labels: Object.keys(categories),
            datasets: [{
                data: Object.values(categories),
                backgroundColor: ['#f6c1cc','#e8dff5','#f1aab8','#ffd6e0','#c8a2c8']
            }]
        }
    });
}

// Initial load
displayExpenses();
updateHomeCards();
displayChart();

// ----------------- ADMIN PAGE -----------------
function displayUsers() {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const tbody = document.querySelector('#usersTable tbody');
    if (!tbody) return;
    tbody.innerHTML = '';
    users.forEach((user, index) => {
        let income = 0, expense = 0;
        user.expenses.forEach(exp => {
            if (exp.type === 'Income') income += exp.amount;
            else expense += exp.amount;
        });
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${user.username}</td>
            <td>₹${income}</td>
            <td>₹${expense}</td>
            <td><button class="delete-btn" onclick="deleteUser(${index})">Delete User</button></td>
        `;
        tbody.appendChild(tr);
    });
}

function deleteUser(index) {
    let users = JSON.parse(localStorage.getItem('users')) || [];
    if (confirm(`Delete user ${users[index].username}?`)) {
        users.splice(index, 1);
        localStorage.setItem('users', JSON.stringify(users));
        displayUsers();
    }
}

function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

if (window.location.pathname.includes('admin.html')) {
    displayUsers();
}

