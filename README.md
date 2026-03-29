# Interest Calculator

A comprehensive, browser-based interest calculator with 8 financial calculation modes, dark/light theme support, and detailed year-by-year breakdowns. Built with vanilla HTML, CSS, and JavaScript.

## Calculator Modes

| Mode | Description |
|------|-------------|
| **Simple Interest** | Calculate interest using P × R × T / 100 |
| **Compound Interest** | Supports annual, semi-annual, quarterly, monthly, and daily compounding |
| **EMI** | Loan EMI calculator with full amortization schedule |
| **Fixed Deposit** | FD maturity calculator with configurable compounding |
| **Recurring Deposit** | Monthly deposit maturity calculator |
| **SIP** | Systematic Investment Plan with optional annual step-up |
| **PPF** | Public Provident Fund (15-year lock-in, 7.1% rate, max ₹1.5L/year) |
| **EPF** | Employee Provident Fund with employee/employer split and salary increments |

## Features

- Dark / Light theme toggle (persisted in localStorage)
- Indian Rupee (₹) formatting with locale-specific grouping
- Year-by-year breakdown tables for every calculator
- Responsive design for mobile and desktop
- No external dependencies

## Installation

### Download via Git

```bash
git clone https://github.com/premmohantyagi/Interest-Calculator.git
```

### Setup

1. Copy the `Interest-Calculator` folder into your web server's root directory (e.g., `www` for WAMP, `htdocs` for XAMPP).
2. Start your local web server (WAMP, XAMPP, or any static file server).
3. Open `http://localhost/Interest-Calculator/` in your browser.

> **No build step or dependencies required.** Just clone and open.

## Project Structure

```
Interest-Calculator/
├── index.html   # Page structure and layout
├── style.css    # Styling with CSS custom properties for theming
├── script.js    # Calculation logic and UI interactions
└── README.md
```
