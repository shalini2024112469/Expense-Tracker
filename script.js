let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

function getCurrentMonth() {
    let today = new Date();

    let year = today.getFullYear();
    let month = String(today.getMonth() + 1).padStart(2, "0");

    return year + "-" + month;
}

// Keep older transactions compatible
transactions.forEach(function(item) {
    if (!item.date) {
        item.date = getCurrentMonth();
    }
});

function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}

function addTransaction() {

    let name = document.getElementById("name").value.trim();
    let amount = Number(document.getElementById("amount").value);
    let type = document.getElementById("type").value;

    if (name === "" || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter valid details");
        return;
    }

    let transaction = {
        name: name,
        amount: amount,
        type: type,
        date: getCurrentMonth()
    };

    transactions.push(transaction);

    saveTransactions();
    updateBalance();
    displayTransactions();
    displayChart();

    document.getElementById("name").value = "";
    document.getElementById("amount").value = "";
}

function updateBalance() {

    let income = 0;
    let expense = 0;

    transactions.forEach(function(item) {

        if (item.type === "income") {
            income += item.amount;
        } else {
            expense += item.amount;
        }

    });

    document.getElementById("income").innerText = "₹" + income;
    document.getElementById("expense").innerText = "₹" + expense;
    document.getElementById("balance").innerText = "₹" + (income - expense);
}

function displayTransactions() {

    let list = document.getElementById("list");
    list.innerHTML = "";

    transactions.forEach(function(item, index) {

        let li = document.createElement("li");

        let name = document.createElement("span");
        name.className = "transaction-name";
        name.textContent = item.name + " - ₹" + item.amount + " (" + item.type + ")";

        let editBtn = document.createElement("button");
        editBtn.innerText = "Edit";
        editBtn.className = "edit-btn";

        editBtn.onclick = function() {
            editTransaction(index);
        };

        let deleteBtn = document.createElement("button");
        deleteBtn.innerText = "Delete";
        deleteBtn.className = "delete-btn";

        deleteBtn.onclick = function() {
            deleteTransaction(index);
        };

        li.appendChild(name);
        li.appendChild(editBtn);
        li.appendChild(deleteBtn);

        list.appendChild(li);

    });
}

function editTransaction(index) {

    let newName = prompt(
        "Enter new description:",
        transactions[index].name
    );

    if (newName === null || newName.trim() === "") {
        return;
    }

    let newAmount = prompt(
        "Enter new amount:",
        transactions[index].amount
    );

    if (newAmount === null || newAmount.trim() === "") {
        return;
    }

    newAmount = Number(newAmount);

    if (!Number.isFinite(newAmount) || newAmount <= 0) {
        alert("Please enter a valid amount");
        return;
    }

    transactions[index].name = newName.trim();
    transactions[index].amount = newAmount;

    saveTransactions();
    updateBalance();
    displayTransactions();
    displayChart();
}

function deleteTransaction(index) {

    transactions.splice(index, 1);

    saveTransactions();
    updateBalance();
    displayTransactions();
    displayChart();
}

function displayChart() {

    let chart = document.getElementById("chart");
    chart.innerHTML = "";

    let months = [];

    for (let i = 5; i >= 0; i--) {

        let date = new Date();
        date.setDate(1);
        date.setMonth(date.getMonth() - i);

        let year = date.getFullYear();
        let month = String(date.getMonth() + 1).padStart(2, "0");

        months.push({
            key: year + "-" + month,
            label: date.toLocaleDateString("en-IN", {
                month: "short"
            })
        });
    }

    let totals = months.map(function(month) {

        let total = 0;

        transactions.forEach(function(item) {
            if (item.type === "expense" && item.date === month.key) {
                total += item.amount;
            }
        });

        return total;
    });

    let maxAmount = Math.max(...totals);

    months.forEach(function(month, index) {

        let column = document.createElement("div");
        column.className = "chart-column";

        let value = document.createElement("span");
        value.className = "bar-value";
        value.textContent = "₹" + totals[index];

        let bar = document.createElement("div");
        bar.className = "bar";

        let barHeight = maxAmount === 0
            ? 3
            : (totals[index] / maxAmount) * 150;

        bar.style.height = barHeight + "px";

        let label = document.createElement("span");
        label.className = "bar-month";
        label.textContent = month.label;

        column.appendChild(value);
        column.appendChild(bar);
        column.appendChild(label);

        chart.appendChild(column);
    });
}

saveTransactions();
updateBalance();
displayTransactions();
displayChart();