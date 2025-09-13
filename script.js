// Utility: get transactions from localStorage
function getTransactions() {
  return JSON.parse(localStorage.getItem('transactions') || '[]');
}

// Utility: Save transactions
function saveTransactions(data) {
  localStorage.setItem('transactions', JSON.stringify(data));
}

// Add Transaction
document.getElementById('transactionForm').onsubmit = function (e) {
  e.preventDefault();

  const descVal = document.getElementById('desc').value.trim();
  const amountVal = parseInt(document.getElementById('amount').value);
  const typeVal = document.getElementById('type').value;
  const categoryVal = document.getElementById('category').value;
  const dateVal = document.getElementById('date').value;

  // Give each transaction a unique id
  const transaction = {
    id: Date.now(),
    desc: descVal,
    amount: amountVal,
    type: typeVal,
    category: categoryVal,
    date: dateVal
  };

  let transactions = getTransactions();
  transactions.push(transaction);
  saveTransactions(transactions);

  this.reset();
  renderData();
};

// Delete Transaction
function deleteTransaction(id) {
  let transactions = getTransactions();
  transactions = transactions.filter(t => t.id !== id);
  saveTransactions(transactions);
  renderData();
}

// Filter by date
function getFilteredTransactions(filter) {
  const transactions = getTransactions();
  if (filter === "all") return transactions;

  const today = new Date().toISOString().slice(0, 10);
  const thisWeekStart = ((d) => {
    d.setDate(d.getDate() - d.getDay());
    return d;
  })(new Date());

  return transactions.filter(t => {
    if (filter === "today") return t.date === today;
    if (filter === "week") {
      const d = new Date(t.date);
      return d >= thisWeekStart;
    }
    return true;
  });
}

// Render All Data
function renderData() {
  const filter = document.getElementById('dateFilter').value;
  const transactions = getFilteredTransactions(filter);

  // Balance Calculation
  let income = 0, expense = 0;
  transactions.forEach(t => {
    if (t.type === 'Income') income += t.amount;
    else expense += t.amount;
  });

  document.getElementById('totalIncome').textContent = `₹${income}`;
  document.getElementById('totalExpense').textContent = `₹${expense}`;
  document.getElementById('currentBalance').textContent = `₹${income - expense}`;

  // Transaction List
  const list = document.getElementById('transactionList');
  list.innerHTML = '';
  transactions.forEach((t) => {
    const li = document.createElement('li');
    li.innerHTML = `
      <span class="${t.type.toLowerCase()}">
        ${t.desc}, ₹${t.amount} (${t.type}, ${t.category}, ${t.date})
      </span>
      <button class="delete-btn" onclick="deleteTransaction(${t.id})">Delete</button>
    `;
    list.appendChild(li);
  });

  // Charts
  renderPieChart(transactions);
  renderBarChart(transactions);
}

// Charts
let pieChartObj, barChartObj;

function renderPieChart(transactions) {
  const ctx = document.getElementById('pieChart').getContext('2d');
  const income = transactions.filter(t => t.type === 'Income').reduce((a, c) => a + c.amount, 0);
  const expense = transactions.filter(t => t.type === 'Expense').reduce((a, c) => a + c.amount, 0);

  const data = {
    labels: ['Income', 'Expense'],
    datasets: [{
      data: [income, expense],
      backgroundColor: ['#219ebc', '#d90429']
    }]
  };

  if (pieChartObj) pieChartObj.destroy();
  pieChartObj = new Chart(ctx, { type: 'pie', data });
}

function renderBarChart(transactions) {
  const ctx = document.getElementById('barChart').getContext('2d');
  const catMap = {};

  transactions.filter(t => t.type === 'Expense').forEach(t => {
    catMap[t.category] = (catMap[t.category] || 0) + t.amount;
  });

  const data = {
    labels: Object.keys(catMap),
    datasets: [{
      label: 'Expenses by Category',
      data: Object.values(catMap),
      backgroundColor: '#d90429'
    }]
  };

  if (barChartObj) barChartObj.destroy();
  barChartObj = new Chart(ctx, { type: 'bar', data });
}

// Dark Mode Toggle
document.getElementById('darkModeToggle').onclick = function () {
  document.body.classList.toggle('dark');
  localStorage.setItem('darkMode', document.body.classList.contains('dark'));
};

window.onload = function () {
  if (localStorage.getItem('darkMode') === 'true') {
    document.body.classList.add('dark');
  }
  renderData();
};

document.getElementById('dateFilter').onchange = renderData;

// Export CSV
document.getElementById('exportCSV').onclick = function () {
  const filter = document.getElementById('dateFilter').value;
  const transactions = getFilteredTransactions(filter);

  let csv = "Description,Amount,Type,Category,Date\n";
  transactions.forEach(t => {
    csv += `${t.desc},${t.amount},${t.type},${t.category},${t.date}\n`;
  });

  const blob = new Blob([csv], { type: "text/csv" });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'kharcha.csv';
  a.click();
};
