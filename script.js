window.onload = function () {

    let savedUser = localStorage.getItem("user");

    if (savedUser) {
        currentUser = savedUser;   // ✅ FIX: restore user

        loginPage.style.display = "none";
        sidebar.style.display = "block";
        main.style.display = "block";

        showPage("dashboard");

        setTimeout(() => {
            init();
        }, 200);
    }
};
let currentUser = "";
let stocks = { "AAPL": 180, "MSFT": 420, "TSLA": 250 };

/* ================= LOGIN ================= */

async function login() {

    let res = await fetch("http://localhost:5000/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            username: user.value,
            password: pass.value
        })
    });

    let data = await res.json();

    if (data.success) {

        currentUser = user.value;              // ✅ set user
        localStorage.setItem("user", user.value); // ✅ persist user

        loginPage.style.display = "none";
        sidebar.style.display = "block";
        main.style.display = "block";

        showPage("dashboard");
        init();
    } else {
        alert("Invalid login");
    }
}

/* ================= NAVIGATION ================= */

function showPage(p) {
    document.querySelectorAll(".page").forEach(x => x.classList.remove("active"));
    document.getElementById(p).classList.add("active");
}

/* ================= INIT ================= */

function init() {
    let t = document.getElementById("stockTable");
    t.innerHTML = "<tr><th>Stock</th><th>Price</th><th>Buy</th></tr>";

    for (let s in stocks) {
        let r = t.insertRow();
        r.insertCell(0).innerText = s;
        r.insertCell(1).innerText = "$" + stocks[s];
        r.insertCell(2).innerHTML = `<button class='buy' onclick="buy('${s}')">Buy</button>`;
    }

    drawChart();
    loadPortfolio();
}

/* ================= NOTIFICATION ================= */

function notify(msg, color = "#00b386") {
    let n = document.createElement("div");
    n.className = "notify";
    n.style.background = color;
    n.innerText = msg;
    document.body.appendChild(n);
    setTimeout(() => n.remove(), 2000);
}

/* ================= BUY (BACKEND) ================= */

async function buy(s) {

    await fetch("http://localhost:5000/buy", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            username: currentUser,
            stock: s,
            price: stocks[s]
        })
    });

    notify("Bought " + s);
    loadPortfolio();
}

/* ================= SELL (BACKEND) ================= */

async function sell(s) {

    await fetch("http://localhost:5000/sell", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            username: currentUser,
            stock: s
        })
    });

    notify("Sold " + s, "#ef4444");
    loadPortfolio();
}
/* ================= LOAD PORTFOLIO FROM DB ================= */

async function loadPortfolio() {

    let res = await fetch(`http://localhost:5000/portfolio/${currentUser}`);
    let data = await res.json();

    let t = document.getElementById("portfolioTable");

    t.innerHTML = "<tr><th>Stock</th><th>Qty</th><th>Buy</th><th>Current</th><th>P/L</th><th>Sell</th></tr>";

    data.forEach(item => {

        let cur = stocks[item.stock] + (Math.random() * 20 - 10);
        let pl = (cur - item.buy) * item.qty;

        let r = t.insertRow();

        r.insertCell(0).innerText = item.stock;
        r.insertCell(1).innerText = item.qty;
        r.insertCell(2).innerText = "$" + item.buy;
        r.insertCell(3).innerText = "$" + cur.toFixed(2);

        r.insertCell(4).innerHTML =
            `<span style="color:${pl >= 0 ? 'green' : 'red'}">$${pl.toFixed(2)}</span>`;

        r.insertCell(5).innerHTML =
            `<button class='sell' onclick="sell('${item.stock}')">Sell</button>`;
    });
}


/* ================= CHART ================= */

function drawChart() {

    new Chart(document.getElementById("chart"), {
        type: "line",
        data: {
            labels: ["Mon", "Tue", "Wed", "Thu", "Fri"],
            datasets: [
                {
                    label: "Portfolio",
                    data: [10000, 11000, 10500, 12000, 13000]
                }
            ]
        }
    });
}

/* ================= AI RECOMMEND ================= */

let funds = [
    { name: "HDFC Index Fund", risk: "Low", ret: 10 },
    { name: "ICICI Bluechip", risk: "Medium", ret: 14 },
    { name: "Axis Small Cap", risk: "High", ret: 20 }
];

function recommend() {

    let r = risk.value;
    let amt = parseInt(amount.value || 0);
    let yrs = parseInt(years.value || 1);

    let res = "";

    funds.filter(f => f.risk === r).forEach(f => {

        let future = Math.round(amt * Math.pow(1 + f.ret / 100, yrs));

        res += `<div class="ai-card"><b>${f.name}</b><br>Return ${f.ret}%<br>Future ₹${future}</div>`;
    });

    aiResult.innerHTML = res;
}

/* ================= REAL API ================= */

async function loadFunds() {

    let res = await fetch("https://api.mfapi.in/mf/119551");
    let data = await res.json();

    aiResult.innerHTML =
        `<div class="fund-card"><b>${data.meta.scheme_name}</b><br>NAV: ${data.data[0].nav}</div>`;
}

/* ================= CHAT ================= */

function chat() {

    let q = chatInput.value.toLowerCase();

    let ans = "Diversify with index + flexicap funds.";

    if (q.includes("low"))
        ans = "Try HDFC Index Fund.";

    if (q.includes("high"))
        ans = "Try small cap funds.";

    chatBox.innerHTML = "<b>AI:</b> " + ans;
}

/* ================= SIP ================= */

function calcSIP() {

    let P = parseInt(sipAmt.value || 0);
    let r = parseFloat(sipRate.value || 12) / 100 / 12;
    let n = parseInt(sipYears.value || 1) * 12;

    let FV = P * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);

    sipResult.innerHTML = "Future Value ₹" + Math.round(FV);
}
async function signup() {

    let res = await fetch("http://localhost:5000/signup", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            username: user.value,
            password: pass.value
        })
    });

    let data = await res.json();

    if (data.success) {
        alert("Signup successful! Now login");
    } else {
        alert(data.message);
    }
}
function logout() {
    localStorage.removeItem("user");   // ✅ clear user
    currentUser = "";

    location.reload(); // simple reset
}