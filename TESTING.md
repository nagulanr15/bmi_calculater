# Testing Documentation

## Test Strategy

Testing is split into two layers:
1. **Automated Unit Tests (`tests/tests.html`)**: Tests the pure business logic in `js/bmi.js` directly in the browser.
2. **End-to-End UI Verification**: Tests all interactive buttons, form validation messages, animations, dark/light mode toggle, session history, clear history, reset flow, and responsive viewports in a live browser.

## Test Case Matrix

| ID | Scenario | Input (`Weight kg`, `Height cm`) | Expected Result | Status |
|---|---|---|---|---|
| TC-01 | Underweight calculation | `48`, `172` | BMI `16.22`, Category `Underweight` | Covered |
| TC-02 | Normal weight calculation | `68`, `175` | BMI `22.20`, Category `Normal weight` | Covered |
| TC-03 | Overweight calculation | `84`, `174` | BMI `27.74`, Category `Overweight` | Covered |
| TC-04 | Obesity calculation | `102`, `170` | BMI `35.29`, Category `Obesity` | Covered |
| TC-05 | Lower normal boundary | BMI `18.49` vs `18.50` | `18.49` = Underweight, `18.50` = Normal weight | Covered |
| TC-06 | Overweight boundary | BMI `24.99` vs `25.00` | `24.99` = Normal weight, `25.00` = Overweight | Covered |
| TC-07 | Obesity boundary | BMI `29.99` vs `30.00` | `29.99` = Overweight, `30.00` = Obesity | Covered |
| TC-08 | Division by zero guard | `70`, `0` | Rejected with explicit height error | Covered |
| TC-09 | Zero weight guard | `0`, `170` | Rejected with weight error | Covered |
| TC-10 | Negative inputs | `-65`, `-170` | Rejected with inline errors on both fields | Covered |
| TC-11 | Empty / non-numeric inputs | `""`, `"abc"` | Rejected with inline validation prompts | Covered |
| TC-12 | Out-of-bounds inputs | `600`, `400` | Rejected with realistic range guidance | Covered |
| TC-13 | Scale marker clamping | BMI `8`, `25`, `55` | `0%`, `50%`, `100%` | Covered |
| TC-14 | Healthy weight range | `1.75 m` | `56.7 – 76.6 kg` | Covered |
| TC-15 | Reset & Clear History | UI button clicks | Form & result reset; history cleared | UI Verified |
| TC-16 | Dark / Light mode toggle | Toggle button | Theme switches cleanly without console errors | UI Verified |
| TC-17 | Responsive layout | Desktop & mobile viewports | No horizontal overflow; readable cards | UI Verified |

## How to Run Unit Tests

1. Start a local server in `bmi-calculator/` (`python -m http.server 8080`) or open `tests/tests.html` directly.
2. Verify that the summary banner shows **17 passed, 0 failed**.
