// ── Theme Toggle ──
const html = document.documentElement;
const themeBtn = document.getElementById('themeToggle');
const saved = localStorage.getItem('theme');
if (saved) html.setAttribute('data-theme', saved);

themeBtn.addEventListener('click', () => {
    const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
});

// ── Tab Switching ──
document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById('tab-' + tab.dataset.tab).classList.add('active');
        clearResults();
    });
});

// ── Helpers ──
const fmt = n => '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 0 });

function clearResults() {
    document.getElementById('results-panel').innerHTML =
        '<div class="results-placeholder"><p>Enter values and click <strong>Calculate</strong> to see results.</p></div>';
    document.getElementById('breakdown-section').style.display = 'none';
}

function showResults(cards) {
    const panel = document.getElementById('results-panel');
    panel.innerHTML = '<div class="result-cards">' +
        cards.map(c => `<div class="result-card ${c.cls || ''}">
            <div class="label">${c.label}</div>
            <div class="value">${c.value}</div>
        </div>`).join('') + '</div>';
}

function showBreakdown(title, headers, rows) {
    const section = document.getElementById('breakdown-section');
    document.getElementById('breakdown-title').textContent = title;
    document.getElementById('breakdown-thead').innerHTML =
        '<tr>' + headers.map(h => `<th>${h}</th>`).join('') + '</tr>';
    document.getElementById('breakdown-tbody').innerHTML =
        rows.map(r => '<tr>' + r.map(c => `<td>${c}</td>`).join('') + '</tr>').join('');
    section.style.display = 'block';
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function getTimeInYears(timeVal, unitId) {
    const unit = document.getElementById(unitId).value;
    return unit === 'months' ? timeVal / 12 : timeVal;
}

// ── Simple Interest ──
function calcSimple() {
    const P = +document.getElementById('si-principal').value;
    const R = +document.getElementById('si-rate').value;
    const T = getTimeInYears(+document.getElementById('si-time').value, 'si-time-unit');

    const SI = (P * R * T) / 100;
    const total = P + SI;

    showResults([
        { label: 'Principal Amount', value: fmt(P) },
        { label: 'Total Interest', value: fmt(SI), cls: 'accent' },
        { label: 'Total Amount', value: fmt(total), cls: 'warn' }
    ]);

    const years = Math.ceil(T);
    const rows = [];
    for (let y = 1; y <= years; y++) {
        const effectiveYear = Math.min(y, T);
        const interest = (P * R * effectiveYear) / 100;
        rows.push([y, fmt(P), fmt(interest), fmt(P + interest)]);
    }
    showBreakdown('Year-by-Year Breakdown', ['Year', 'Principal', 'Interest Earned', 'Total Amount'], rows);
}

// ── Compound Interest ──
function calcCompound() {
    const P = +document.getElementById('ci-principal').value;
    const R = +document.getElementById('ci-rate').value;
    const T = getTimeInYears(+document.getElementById('ci-time').value, 'ci-time-unit');
    const n = +document.getElementById('ci-freq').value;

    const A = P * Math.pow(1 + R / (n * 100), n * T);
    const CI = A - P;

    showResults([
        { label: 'Principal Amount', value: fmt(P) },
        { label: 'Total Interest', value: fmt(CI), cls: 'accent' },
        { label: 'Total Amount', value: fmt(A), cls: 'warn' }
    ]);

    const years = Math.ceil(T);
    const rows = [];
    for (let y = 1; y <= years; y++) {
        const amt = P * Math.pow(1 + R / (n * 100), n * Math.min(y, T));
        const prevAmt = y === 1 ? P : P * Math.pow(1 + R / (n * 100), n * (y - 1));
        rows.push([y, fmt(prevAmt), fmt(amt - prevAmt), fmt(amt)]);
    }
    showBreakdown('Year-by-Year Breakdown', ['Year', 'Opening Balance', 'Interest Earned', 'Closing Balance'], rows);
}

// ── EMI ──
function calcEMI() {
    const P = +document.getElementById('emi-principal').value;
    const annualR = +document.getElementById('emi-rate').value;
    const T = getTimeInYears(+document.getElementById('emi-tenure').value, 'emi-tenure-unit');

    const r = annualR / 12 / 100;
    const n = Math.round(T * 12);
    const emi = P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
    const totalPay = emi * n;
    const totalInterest = totalPay - P;

    showResults([
        { label: 'Monthly EMI', value: fmt(emi), cls: 'warn' },
        { label: 'Total Interest Payable', value: fmt(totalInterest), cls: 'accent' },
        { label: 'Total Payment', value: fmt(totalPay) },
        { label: 'Loan Amount', value: fmt(P) }
    ]);

    const rows = [];
    let balance = P;
    const years = Math.ceil(T);
    for (let y = 1; y <= years; y++) {
        const monthsInYear = y === years && n % 12 !== 0 ? n % 12 : 12;
        let yearInterest = 0, yearPrincipal = 0;
        for (let m = 0; m < monthsInYear; m++) {
            const intPart = balance * r;
            const prinPart = emi - intPart;
            yearInterest += intPart;
            yearPrincipal += prinPart;
            balance -= prinPart;
        }
        if (balance < 0) balance = 0;
        rows.push([y, fmt(yearPrincipal), fmt(yearInterest), fmt(balance)]);
    }
    showBreakdown('Year-by-Year Breakdown', ['Year', 'Principal Paid', 'Interest Paid', 'Outstanding Balance'], rows);
}

// ── Fixed Deposit ──
function calcFD() {
    const P = +document.getElementById('fd-principal').value;
    const R = +document.getElementById('fd-rate').value;
    const T = getTimeInYears(+document.getElementById('fd-time').value, 'fd-time-unit');
    const n = +document.getElementById('fd-freq').value;

    const A = P * Math.pow(1 + R / (n * 100), n * T);
    const interest = A - P;

    showResults([
        { label: 'Deposit Amount', value: fmt(P) },
        { label: 'Interest Earned', value: fmt(interest), cls: 'accent' },
        { label: 'Maturity Amount', value: fmt(A), cls: 'warn' }
    ]);

    const years = Math.ceil(T);
    const rows = [];
    for (let y = 1; y <= years; y++) {
        const amt = P * Math.pow(1 + R / (n * 100), n * Math.min(y, T));
        const prevAmt = y === 1 ? P : P * Math.pow(1 + R / (n * 100), n * (y - 1));
        rows.push([y, fmt(prevAmt), fmt(amt - prevAmt), fmt(amt)]);
    }
    showBreakdown('Year-by-Year Breakdown', ['Year', 'Opening Balance', 'Interest Earned', 'Closing Balance'], rows);
}

// ── Recurring Deposit ──
function calcRD() {
    const M = +document.getElementById('rd-monthly').value;
    const R = +document.getElementById('rd-rate').value;
    const T = getTimeInYears(+document.getElementById('rd-time').value, 'rd-time-unit');
    const n = Math.round(T * 12);
    const r = R / 400; // quarterly compounding rate

    const maturity = M * n + M * n * (n + 1) / (2 * 12) * (R / 100);
    const totalDeposited = M * n;

    // More accurate RD formula using quarterly compounding
    let total = 0;
    for (let i = 1; i <= n; i++) {
        const monthsRemaining = n - i + 1;
        total += M * Math.pow(1 + R / (12 * 100), monthsRemaining);
    }
    const interest = total - totalDeposited;

    showResults([
        { label: 'Total Deposited', value: fmt(totalDeposited) },
        { label: 'Interest Earned', value: fmt(interest), cls: 'accent' },
        { label: 'Maturity Amount', value: fmt(total), cls: 'warn' }
    ]);

    const years = Math.ceil(T);
    const rows = [];
    for (let y = 1; y <= years; y++) {
        const monthsUpTo = Math.min(y * 12, n);
        let yearTotal = 0;
        for (let i = 1; i <= monthsUpTo; i++) {
            const monthsRemaining = n - i + 1;
            yearTotal += M * Math.pow(1 + R / (12 * 100), monthsRemaining);
        }
        const deposited = M * monthsUpTo;
        rows.push([y, fmt(deposited), fmt(yearTotal - deposited), fmt(yearTotal)]);
    }
    showBreakdown('Year-by-Year Breakdown', ['Year', 'Total Deposited', 'Interest Earned', 'Maturity Value'], rows);
}

// ── SIP ──
function calcSIP() {
    const M = +document.getElementById('sip-monthly').value;
    const R = +document.getElementById('sip-rate').value;
    const T = +document.getElementById('sip-time').value;
    const stepUp = +document.getElementById('sip-stepup').value;

    const r = R / 12 / 100;
    let totalInvested = 0;
    let totalValue = 0;
    const rows = [];
    let monthlyAmt = M;

    for (let y = 1; y <= T; y++) {
        let yearInvested = 0;
        for (let m = 0; m < 12; m++) {
            totalValue = (totalValue + monthlyAmt) * (1 + r);
            yearInvested += monthlyAmt;
        }
        totalInvested += yearInvested;
        rows.push([y, fmt(monthlyAmt) + '/mo', fmt(totalInvested), fmt(totalValue - totalInvested), fmt(totalValue)]);
        monthlyAmt = Math.round(monthlyAmt * (1 + stepUp / 100));
    }

    showResults([
        { label: 'Total Invested', value: fmt(totalInvested) },
        { label: 'Wealth Gained', value: fmt(totalValue - totalInvested), cls: 'accent' },
        { label: 'Total Value', value: fmt(totalValue), cls: 'warn' }
    ]);

    showBreakdown('Year-by-Year Breakdown', ['Year', 'Monthly SIP', 'Total Invested', 'Wealth Gained', 'Total Value'], rows);
}

// ── PPF ──
function calcPPF() {
    const yearly = +document.getElementById('ppf-yearly').value;
    const R = +document.getElementById('ppf-rate').value;
    const T = +document.getElementById('ppf-time').value;

    let balance = 0;
    let totalInvested = 0;
    const rows = [];

    for (let y = 1; y <= T; y++) {
        balance += yearly;
        const interest = balance * R / 100;
        balance += interest;
        totalInvested += yearly;
        rows.push([y, fmt(yearly), fmt(totalInvested), fmt(interest), fmt(balance)]);
    }

    showResults([
        { label: 'Total Invested', value: fmt(totalInvested) },
        { label: 'Interest Earned', value: fmt(balance - totalInvested), cls: 'accent' },
        { label: 'Maturity Amount', value: fmt(balance), cls: 'warn' }
    ]);

    showBreakdown('Year-by-Year Breakdown', ['Year', 'Yearly Deposit', 'Total Deposited', 'Interest (Year)', 'Balance'], rows);
}

// ── EPF ──
function calcEPF() {
    const baseSalary = +document.getElementById('epf-salary').value;
    const R = +document.getElementById('epf-rate').value;
    const currentAge = +document.getElementById('epf-age').value;
    const retireAge = +document.getElementById('epf-retire').value;
    const stepUp = +document.getElementById('epf-stepup').value;

    const years = retireAge - currentAge;
    const employeeRate = 0.12;
    const employerRate = 0.0367;

    let salary = baseSalary;
    let balance = 0;
    let totalEmployee = 0, totalEmployer = 0;
    const rows = [];

    for (let y = 1; y <= years; y++) {
        const empContrib = salary * employeeRate * 12;
        const erContrib = salary * employerRate * 12;
        const yearContrib = empContrib + erContrib;

        balance += yearContrib;
        const interest = balance * R / 100;
        balance += interest;

        totalEmployee += empContrib;
        totalEmployer += erContrib;

        rows.push([y, currentAge + y, fmt(salary), fmt(empContrib), fmt(erContrib), fmt(interest), fmt(balance)]);
        salary = Math.round(salary * (1 + stepUp / 100));
    }

    showResults([
        { label: 'Your Contribution', value: fmt(totalEmployee) },
        { label: 'Employer Contribution', value: fmt(totalEmployer) },
        { label: 'Total Interest Earned', value: fmt(balance - totalEmployee - totalEmployer), cls: 'accent' },
        { label: 'Total EPF Corpus', value: fmt(balance), cls: 'warn' }
    ]);

    showBreakdown('Year-by-Year Breakdown',
        ['Year', 'Age', 'Monthly Salary', 'Employee (12%)', 'Employer (3.67%)', 'Interest', 'Balance'], rows);
}
