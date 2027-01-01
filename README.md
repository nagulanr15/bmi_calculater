# VitalMetric — BMI Calculator Web Application

A modern, responsive **Body Mass Index (BMI) Calculator** built with clean HTML5, CSS3 (glassmorphism & dark/light themes), and modular Vanilla JavaScript. Designed as a college mini project with zero external dependencies or paid APIs.

## Features

- **Metric BMI Calculation**: Accepts weight in kilograms (`kg`) and height in centimetres (`cm`), automatically converting centimetres to metres (`height_m = height_cm / 100`) before applying:
  $$\text{BMI} = \frac{\text{Weight (kg)}}{\text{Height (m)}^2}$$
- **Two-Decimal Precision & Classification**:
  - Below `18.5` — **Underweight**
  - `18.5` to `24.9` — **Normal weight**
  - `25.0` to `29.9` — **Overweight**
  - `30.0` and above — **Obesity**
- **Interactive Range Visualization**: Colour-coded segmented BMI bar (`10` to `40+`) with an animated marker pin, healthy weight range indicator, and category explanation.
- **Session Calculation History**: Tracks all calculations performed in the current browser session with a **Clear History** button.
- **Sample Presets & Reset**: Quick one-click sample calculations for all four BMI categories and a **Reset** button.
- **Strict Input Validation**: Prevents division by zero, rejects negative, empty, non-numeric, and unrealistic inputs with clear inline error messages.
- **Light & Dark Mode**: Theme toggle persisted via `localStorage` with smooth gradient transitions.
- **Responsive Layout**: Adapts cleanly across desktop, tablet, and mobile screens.

## Project Structure

```text
bmi-calculator/
├── index.html                    # Main application layout
├── css/
│   └── styles.css                # Glassmorphism design, light/dark themes, animations, responsive rules
├── js/
│   ├── bmi.js                    # Pure BMI calculation, conversion, categorization & validation logic
│   └── app.js                    # DOM controller, animations, theme toggle & session history
├── tests/
│   └── tests.html                # Browser-based unit test suite
├── docs/
│   ├── TESTING.md                # Test cases and verification report
│   ├── SCREENSHOTS.md            # Guide for capturing application screenshots
│   └── IMPLEMENTATION_SUMMARY.md # Architecture and implementation overview
└── README.md                     # Project overview and setup guide
```

## Installation & Execution

No build tools, package managers, or backend servers are required.

### Option 1: Open Directly in Browser
1. Navigate to the `bmi-calculator/` folder.
2. Double-click `index.html` to open it in any modern browser (Chrome, Edge, Firefox, Safari).

### Option 2: Run with a Local HTTP Server (Recommended for Development)
From the `bmi-calculator/` directory, run:

```powershell
python -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

## Running Automated Unit Tests

Open `tests/tests.html` in your browser (or visit `http://localhost:8080/tests/tests.html` when running the local server) to execute the 14 automated unit tests covering formula accuracy, boundary thresholds, and invalid input handling.
