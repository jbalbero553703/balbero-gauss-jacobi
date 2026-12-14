<div align="center">
 
# Gauss-Jacobi Calculator
 
### Watch a system of equations settle, one iteration at a time.
 
A browser-based solver for linear systems that shows every step of the Gauss-Jacobi method: the values, the error of each variable, and a graph of how that error shrinks.
 
<br>
 
[![Live Demo](https://img.shields.io/badge/%E2%96%B6%20Live%20Demo-open%20the%20calculator-1f7f85?style=for-the-badge)](https://YOUR-USERNAME.github.io/gauss-jacobi-calculator/)
 
![HTML5](https://img.shields.io/badge/HTML5-85CED1?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-85CED1?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-85CED1?style=flat-square&logo=javascript&logoColor=white)
![Dependencies](https://img.shields.io/badge/dependencies-none-1f7f85?style=flat-square)
![Single file](https://img.shields.io/badge/single%20file-index.html-1f7f85?style=flat-square)
 
<br>
 
<!-- Main screenshot: the whole page after pressing "Solve System" with the sample loaded -->
<img src="assets/hero.png" alt="Gauss-Jacobi Calculator showing the iteration table and error graph" width="880">
 
</div>
 
<br>
 
## Contents
 
- [What it does](#what-it-does)
- [Features](#features)
- [Walkthrough](#walkthrough)
- [How the method works](#how-the-method-works)
- [A worked example](#a-worked-example)
- [Run it locally](#run-it-locally)
- [Built with](#built-with)
- [Good to know](#good-to-know)
- [Author](#author)
 
<br>
 
## What it does
 
Solving a system like
 
```
 10x₁ −   x₂ + 2x₃ =   6
 −1x₁ + 11x₂ −  x₃ =  25
  2x₁ −   x₂ + 10x₃ = −11
```
 
by hand with the Gauss-Jacobi method means repeating the same update again and again until the answers stop changing. This calculator does the repeating for you and, more importantly, **shows its work**. Every iteration is laid out in a table, every variable's error is tracked, and a graph shows how quickly (or whether) the method closes in on the answer.
 
It is meant for learning: type in a system, press **Solve System**, and see *why* the method converged, not just what it converged to.
 
<br>
 
## Features
 
| | |
|---|---|
| **Any size from 2 to 10 variables** | The input grid rebuilds itself for the size you choose. |
| **Full iteration table** | Every iteration's values for x₁…xₙ, next to the error of each variable. |
| **Per-variable error graph** | Switch between ε₁, ε₂, … or overlay them all. Log scale on by default, with your tolerance drawn as a dashed line. |
| **Honest status messages** | Tells you if it converged, ran out of iterations, or diverged. |
| **Convergence warning** | Flags matrices that are not strictly diagonally dominant, where convergence is not guaranteed. |
| **Input safety checks** | Catches a zero on the diagonal (division by zero) and invalid tolerance or iteration values. |
| **Adjustable precision** | Choose the tolerance, maximum iterations and decimal places (0 to 10). |
| **Keyboard friendly** | Move between cells with the arrow keys or Enter. |
| **Sample and Clear** | Load a known-good example in one click, or wipe the grid. |
| **Light and dark themes** | A teal-accented design that remembers your choice. |
| **Zero dependencies** | One HTML file. The chart is hand-drawn SVG, with no charting library. |
 
<br>
 
## Walkthrough
 
<!--
  Add your screenshots to the /assets folder using the file names below,
  or change the paths to match your own file names.
-->
 
### 1. Choose the size and settings
 
Set the number of variables, the tolerance (when to stop), the maximum number of iterations and how many decimals to show. Press **Apply Size** to rebuild the grid.
 
<p align="center"><img src="assets/step-1-parameters.png" alt="Parameters panel with variables, tolerance, max iterations and decimals" width="420"></p>
 
### 2. Enter your system
 
Fill in the coefficients of **A** and the constants of **b**, or press **Sample** to load an example. Blank cells count as 0.
 
<p align="center"><img src="assets/step-2-matrix.png" alt="Linear system input grid filled with the sample values" width="420"></p>
 
### 3. Press Solve System
 
A banner tells you right away how it went: converged in *k* iterations, hit the iteration limit, or diverged.
 
<p align="center"><img src="assets/step-3-status.png" alt="Green banner saying the system converged in 8 iterations" width="760"></p>
 
### 4. Read the iteration table
 
Row *k* shows the estimate after *k* iterations. The right-hand columns show how much each variable moved since the previous row. The final row is highlighted when the method converges.
 
<p align="center"><img src="assets/step-4-table.png" alt="Iteration table with values and per-variable errors" width="760"></p>
 
### 5. Explore the error graph
 
Pick ε₁, ε₂, ε₃ and so on to follow one variable, or choose **All** to compare them. Hover any point for its exact value. Turn log scale off for a plain linear axis.
 
<p align="center"><img src="assets/step-5-graph.png" alt="Error graph with variable tabs and a dashed tolerance line" width="760"></p>
 
### 6. Pick a theme
 
<table align="center">
  <tr>
    <td align="center"><img src="assets/theme-light.png" alt="Light theme" width="400"><br><sub>Light</sub></td>
    <td align="center"><img src="assets/theme-dark.png" alt="Dark theme" width="400"><br><sub>Dark</sub></td>
  </tr>
</table>
 
<br>
 
## How the method works
 
Gauss-Jacobi solves $Ax = b$ by starting with a guess and improving it repeatedly. Each variable is re-estimated from its own equation, using the **previous** iteration's values for all the other variables:
 
$$
x_i^{(k+1)} = \frac{1}{a_{ii}}\left(b_i - \sum_{j \neq i} a_{ij}\, x_j^{(k)}\right)
$$
 
Because every new value depends only on the *old* iteration, all variables are updated at the same time. That simultaneous update is what separates Jacobi from Gauss-Seidel.
 
**Starting point:** the calculator begins with $x^{(0)} = 0$ for every variable.
 
**Error of each variable:** how much it changed in the latest iteration.
 
$$
\varepsilon_i^{(k)} = \left| x_i^{(k)} - x_i^{(k-1)} \right|
$$
 
**When it stops:** as soon as the largest of those errors drops below your tolerance, or when it reaches the maximum number of iterations.
 
$$
\max_i \, \varepsilon_i^{(k)} < \text{tolerance}
$$
 
**When it works:** convergence is guaranteed if the matrix is *strictly diagonally dominant*, meaning each diagonal entry outweighs the rest of its row:
 
$$
|a_{ii}| > \sum_{j \neq i} |a_{ij}| \quad \text{for every row } i
$$
 
Many systems that fail this test still converge, but nothing promises it, so the calculator shows a warning.
 
<br>
 
## A worked example
 
The built-in **Sample** loads this system:
 
```
10x₁ −  x₂ + 2x₃ =   6
−x₁  + 11x₂ −  x₃ =  25
2x₁  −  x₂ + 10x₃ = −11
```
 
Starting from $x^{(0)} = (0, 0, 0)$ with a tolerance of `0.0001`, the first iteration gives:
 
$$
x_1^{(1)} = \frac{6}{10} = 0.6 \qquad
x_2^{(1)} = \frac{25}{11} \approx 2.272727 \qquad
x_3^{(1)} = \frac{-11}{10} = -1.1
$$
 
After **8 iterations** the largest change is below the tolerance, and the calculator reports:
 
| Variable | Value |
|:---:|:---:|
| x₁ | 1.043285 |
| x₂ | 2.269218 |
| x₃ | −1.081710 |
 
The rows in between are all in the table, and you can watch the errors fall from about 2.27 down to under 0.0001 in the error graph.
 
<br>
 
## Run it locally
 
There is nothing to install or build.
 
1. Download `index.html` (or clone the repository).
2. Open it in any modern browser.
 
```bash
git clone https://github.com/YOUR-USERNAME/gauss-jacobi-calculator.git
cd gauss-jacobi-calculator
# then open index.html in your browser
```
 
An internet connection is only needed to load the Inter font and the icon font from Google Fonts. The calculator itself works offline.
 
<br>
 
## Built with
 
- **HTML5** for the structure
- **CSS3** with custom properties, which power the light and dark themes
- **Vanilla JavaScript** for the solver, the table and the chart, with no frameworks or libraries
- **Inline SVG**, drawn from scratch, for the error graph
- **Google Fonts** for Inter and the Material Icons
 
### Project structure
 
```
gauss-jacobi-calculator/
├── index.html      # the entire app: markup, styles and logic
├── README.md
└── assets/         # screenshots used in this README
```
 
<br>
 
## Good to know
 
- Gauss-Jacobi can **diverge** on systems that are not diagonally dominant. The calculator tells you when that happens and plots the error values up to the point they blow up.
- A **zero on the diagonal** stops the calculation, since the method divides by each diagonal entry. Reorder the equations so every diagonal entry is non-zero.
- The size is limited to **10 variables**, which keeps the grid and the table readable.
- The starting guess is fixed at **zero** for every variable.
 
<br>
 
## Author
 
**John Ely Balbero**
 
Built as a school project to understand iterative methods in numerical analysis.
 
<!-- Optional: add the course name, your school, or links to your portfolio / LinkedIn / GitHub profile here. -->
 
<br>
 
<div align="center">
 
&copy; 2026 John Ely Balbero. All rights reserved.
 
</div>
 
