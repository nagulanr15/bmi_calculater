# Project Implementation Summary

## Overview

**VitalMetric BMI Calculator** is a client-side web application built for calculating Body Mass Index (BMI) in metric units (`kg` and `cm`), visualizing where the score falls on the WHO classification spectrum, and recording calculation history for the active browser session.

## Architecture & File Separation

- **`index.html`**: Semantic HTML5 dashboard structure divided into an accessible header, measurement input card, WHO reference card, animated result card with range bar, session history card, and informational footer.
- **`css/styles.css`**: CSS custom properties powering light and dark themes, glassmorphism surfaces (`backdrop-filter`), colour-coded status tokens, smooth keyframe transitions, and responsive breakpoints (`920px` and `560px`).
- **`js/bmi.js`**: Framework-free calculation module (`window.BMICalculator`) encapsulating:
  - Input parsing and strict validation (empty, non-numeric, zero, negative, and out-of-range checks).
  - Centimetre-to-metre conversion (`heightCm / 100`) and division-by-zero protection.
  - BMI computation (`weightKg / (heightMeters * heightMeters)`) formatted to 2 decimal places.
  - Category classification (`Underweight`, `Normal weight`, `Overweight`, `Obesity`), scale percentage mapping (`10`–`40+`), and healthy weight range calculation.
- **`js/app.js`**: UI controller handling form submission, real-time error clearing, `requestAnimationFrame` number count-up animation, range marker positioning, session history persistence via `sessionStorage`, theme persistence via `localStorage`, sample preset triggers, and reset/clear controls.
- **`tests/tests.html`**: Self-contained browser unit test runner verifying 14 core calculation and validation cases.

## Key Engineering Choices

- **Zero External Dependencies**: Inline SVG icons and native system font stacks avoid CDN failures and guarantee zero console errors even offline.
- **`file://` and HTTP Compatibility**: Standard deferred scripts (`js/bmi.js` + `js/app.js`) ensure the app runs both when opened directly as a local file and when served over HTTP.
- **Safe Storage Access**: `localStorage` and `sessionStorage` calls are wrapped in `try/catch` blocks so the application continues working smoothly even under strict browser privacy settings.
