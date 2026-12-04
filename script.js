const expenseForm = document.getElementById("expenseForm");
const transactionList = document.getElementById("transactionList");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

const dateInput = document.getElementById("date");
dateInput.value = new Date().toISOString().split("T")[0];

let expenseChart;
let editingId = null;


expenseForm.addEventListener("submit", function(event) {
    
    event.preventDefault();

    const description = document.getElementById("description").value.trim();
    const amount = Number(document.getElementById("amount").value);
    const type = document.getElementById("type").value;
    const category = document.getElementById("category").value;
    const date = dateInput.value;

    if (!description || !Number.isFinite(amount) || amount <= 0 || !date) {
        alert("Please enter valid transaction details.");
        return;
    }

    const transaction = {
        id: Date.now(),
        description,
        amount,
        type,
        category,
        date
    };

    transactions.push(transaction);
    if (editingId !== null) {
    transactions = transactions.map(t =>
        t.id === editingId ? transaction : t
    );
    editingId = null;
    expenseForm.querySelector("button[type='submit']").textContent =
        "Add Transaction";
} else {
    transactions.push(transaction);
}

    saveData();
    displayTransactions();
    updateSummary();
    updateChart();

    expenseForm.reset();
    dateInput.value = new Date().toISOString().split("T")[0];
});

function saveData() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}

function displayTransactions() {
    transactionList.innerHTML = "";

    if (transactions.length === 0) {
        transactionList.innerHTML = "<p>No transactions yet.</p>";
        return;
    }

    [...transactions].reverse().forEach(item => {
        const div = document.createElement("div");
        div.className = "transaction-item";

        const details = document.createElement("div");
        const name = document.createElement("strong");
        name.textContent = item.description;

        const info = document.createElement("small");
        info.textContent = ` • ${item.category} • ${item.date}`;

        details.append(name, info);

        const amount = document.createElement("span");
        amount.className = item.type;
        amount.textContent =
            `${item.type === "income" ? "+" : "-"}₹${item.amount.toFixed(2)}`;
            const editButton = document.createElement("button");
editButton.className = "edit-btn";
editButton.textContent = "Edit";
editButton.type = "button";

editButton.addEventListener("click", () => {
    editingId = item.id;

    document.getElementById("description").value = item.description;
    document.getElementById("amount").value = item.amount;
    document.getElementById("type").value = item.type;
    document.getElementById("category").value = item.category;
    document.getElementById("date").value = item.date;

    expenseForm.querySelector("button[type='submit']").textContent =
        "Update Transaction";
});

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            transactions = transactions.filter(t => t.id !== item.id);
            saveData();
            displayTransactions();
            updateSummary();
            updateChart();
        });

        div.append(details, amount, editButton, deleteButton);
        transactionList.appendChild(div);
    });
}

function updateSummary() {
    const totalIncome = transactions
        .filter(t => t.type === "income")
        .reduce((sum, t) => sum + t.amount, 0);

    const totalExpense = transactions
        .filter(t => t.type === "expense")
        .reduce((sum, t) => sum + t.amount, 0);

    document.getElementById("totalIncome").textContent =
        `₹${totalIncome.toFixed(2)}`;

    document.getElementById("totalExpense").textContent =
        `₹${totalExpense.toFixed(2)}`;

    document.getElementById("balance").textContent =
        `₹${(totalIncome - totalExpense).toFixed(2)}`;
}

function updateChart() {
    const categoryTotals = {};

    transactions
        .filter(t => t.type === "expense")
        .forEach(t => {
            categoryTotals[t.category] =
                (categoryTotals[t.category] || 0) + t.amount;
        });

    const canvas = document.getElementById("expenseChart");

    if (expenseChart) {
        expenseChart.destroy();
    }

    expenseChart = new Chart(canvas, {
        type: "doughnut",
        data: {
            labels: Object.keys(categoryTotals),
            datasets: [{
                data: Object.values(categoryTotals),
                backgroundColor: [
                    "#3949ab",
                    "#26a69a",
                    "#ffa726",
                    "#ef5350",
                    "#ab47bc",
                    "#78909c"
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: "bottom"
                }
            }
        }
    });
}

// Load saved data when the page opens
displayTransactions();
updateSummary();
updateChart();