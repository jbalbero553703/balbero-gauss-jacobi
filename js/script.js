    // Theme Toggle Logic
    const themeToggleButton = document.getElementById('theme-toggle-button');
    const currentTheme = localStorage.getItem('theme') || 'light';

    if (currentTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    themeToggleButton.innerHTML = '<i class="material-icons">dark_mode</i> Dark';
    }

    themeToggleButton.addEventListener('click', () => {
    const newTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    themeToggleButton.innerHTML = newTheme === 'dark' ? '<i class="material-icons">dark_mode</i> Dark' : '<i class="material-icons">light_mode</i> Light';
    });

    // Matrix Generation Logic
    const matrixSizeInput = document.getElementById('matrixSize');
    const matrixContainer = document.getElementById('matrixContainer');
    const generateBtn = document.getElementById('generateBtn');
    const sampleBtn = document.getElementById('sampleBtn');
    const clearBtn = document.getElementById('clearBtn');

    function generateMatrix() {
    let n = parseInt(matrixSizeInput.value, 10);
    if (isNaN(n) || n < 2) n = 2;
    if (n > 10) n = 10;
    matrixSizeInput.value = n;

    matrixContainer.innerHTML = '';

    for (let i = 0; i < n; i++) {
        const row = document.createElement('div');
        row.className = 'matrix-row';

        // Coefficient inputs (A)
        for (let j = 0; j < n; j++) {
        const input = document.createElement('input');
        input.type = 'number';
        input.step = 'any';
        input.placeholder = '0';
        input.dataset.row = i;
        input.dataset.col = j;
        input.setAttribute('aria-label', `Row ${i + 1} variable x${j + 1}`);
        row.appendChild(input);

        const label = document.createElement('span');
        label.className = 'var-label';
        label.innerHTML = j < n - 1 ? `x<sub>${j + 1}</sub> +` : `x<sub>${j + 1}</sub>`;
        row.appendChild(label);
        }

        const equals = document.createElement('span');
        equals.className = 'equals-sign';
        equals.textContent = '=';
        row.appendChild(equals);

        const bInput = document.createElement('input');
        bInput.type = 'number';
        bInput.step = 'any';
        bInput.placeholder = '0';
        bInput.dataset.row = i;
        bInput.dataset.col = n;
        bInput.setAttribute('aria-label', `Row ${i + 1} constant b${i + 1}`);
        row.appendChild(bInput);

        matrixContainer.appendChild(row);
    }
    }

    matrixContainer.addEventListener('keydown', (e) => {
    const target = e.target;
    if (target.tagName !== 'INPUT') return;

    const r = parseInt(target.dataset.row, 10);
    const c = parseInt(target.dataset.col, 10);
    const n = parseInt(matrixSizeInput.value, 10);

    let nextR = r;
    let nextC = c;

    if (e.key === 'ArrowRight') {
        nextC = c + 1;
    } else if (e.key === 'ArrowLeft') {
        nextC = c - 1;
    } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        nextR = r + 1;
    } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        nextR = r - 1;
    } else if (e.key === 'Enter') {
        e.preventDefault();
        if (c < n) {
        nextC = c + 1;
        } else {
        nextC = 0;
        nextR = r + 1;
        }
    } else {
        return;
    }

    const nextInput = matrixContainer.querySelector(
        `input[data-row="${nextR}"][data-col="${nextC}"]`
    );
    if (nextInput) {
        nextInput.focus();
        nextInput.select();
    }
    });

    function loadSample() {
    const n = parseInt(matrixSizeInput.value, 10);
    generateMatrix();

    if (n === 3) {
        const sampleA = [
        [10, -1, 2],
        [-1, 11, -1],
        [2, -1, 10]
        ];
        const sampleB = [6, 25, -11];

        for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            matrixContainer.querySelector(`input[data-row="${i}"][data-col="${j}"]`).value = sampleA[i][j];
        }
        matrixContainer.querySelector(`input[data-row="${i}"][data-col="3"]`).value = sampleB[i];
        }
        return;
    }

    for (let i = 0; i < n; i++) {
        let offDiagSum = 0;
        for (let j = 0; j < n; j++) {
        if (i !== j) {
            const val = ((i + j) % 3) - 1;
            matrixContainer.querySelector(`input[data-row="${i}"][data-col="${j}"]`).value = val;
            offDiagSum += Math.abs(val);
        }
        }
        const diagVal = offDiagSum + 4;
        matrixContainer.querySelector(`input[data-row="${i}"][data-col="${i}"]`).value = diagVal;
        matrixContainer.querySelector(`input[data-row="${i}"][data-col="${n}"]`).value = diagVal + i + 1;
    }
    }

    function clearMatrix() {
    const inputs = matrixContainer.querySelectorAll('input');
    inputs.forEach((input) => (input.value = ''));
    }

    generateBtn.addEventListener('click', generateMatrix);
    sampleBtn.addEventListener('click', loadSample);
    clearBtn.addEventListener('click', clearMatrix);

    generateMatrix();

    // Gauss-Jacobi Solver Logic
    const solveBtn = document.getElementById('solveBtn');
    const outputEl = document.getElementById('output');

    function gaussJacobi(A, b, tol, maxIter) {
    const n = b.length;
    let x = new Array(n).fill(0);
    const rows = [{ k: 0, x: x.slice(), errs: null, err: null }];
    let converged = false;
    let diverged = false;

    for (let k = 1; k <= maxIter; k++) {
        const xNew = new Array(n);
        for (let i = 0; i < n; i++) {
        let sum = 0;
        for (let j = 0; j < n; j++) {
            if (j !== i) sum += A[i][j] * x[j];
        }
        xNew[i] = (b[i] - sum) / A[i][i];
        }

        const errs = xNew.map((v, i) => Math.abs(v - x[i]));

        const err = Math.max(...errs);

        rows.push({ k, x: xNew.slice(), errs, err });
        x = xNew;

        if (!xNew.every(Number.isFinite)) { diverged = true; break; }
        if (err < tol) { converged = true; break; }
    }

    return { rows, converged, diverged, solution: x };
    }

    function readSystem() {
    const n = parseInt(matrixSizeInput.value, 10);
    const A = [];
    const b = [];
    for (let i = 0; i < n; i++) {
        A.push([]);
        for (let j = 0; j < n; j++) {
        const v = parseFloat(matrixContainer.querySelector(`input[data-row="${i}"][data-col="${j}"]`).value);
        A[i].push(isNaN(v) ? 0 : v);
        }
        const bv = parseFloat(matrixContainer.querySelector(`input[data-row="${i}"][data-col="${n}"]`).value);
        b.push(isNaN(bv) ? 0 : bv);
    }
    return { n, A, b };
    }

    function isDiagonallyDominant(A) {
    return A.every((row, i) =>
        Math.abs(row[i]) > row.reduce((s, v, j) => (j === i ? s : s + Math.abs(v)), 0)
    );
    }

    function showStatus(message, type) {
    outputEl.innerHTML = `<div class="status ${type}">${message}</div>`;
    resetGraph();
    }

    function renderResults(n, result, decimals, tol, maxIter, dominant) {
    const fmt = (v) => v.toFixed(decimals);

    let html = '';

    if (result.diverged) {
        html += `<div class="status error">The values blew up (diverged) after ${result.rows.length - 1} iteration(s). This system does not converge with Gauss-Jacobi.</div>`;
    } else if (result.converged) {
        html += `<div class="status success">Converged in <strong>${result.rows.length - 1}</strong> iteration(s) with tolerance ${tol}.</div>`;
    } else {
        html += `<div class="status warning">Did not reach tolerance ${tol} within ${maxIter} iterations. Showing the last estimate.</div>`;
    }

    if (!dominant) {
        html += `<div class="status warning">The matrix is not strictly diagonally dominant, so convergence is not guaranteed.</div>`;
    }

    html += '<div class="table-wrapper"><table class="results"><thead>';
    html += `<tr><th rowspan="2">k</th><th colspan="${n}" class="group-start">Values</th>`;
    html += `<th colspan="${n}" class="group-start">Error</th>`;
    html += '</tr><tr>';
    for (let j = 0; j < n; j++) html += `<th${j === 0 ? ' class="group-start"' : ''}>x<sub>${j + 1}</sub></th>`;
    for (let j = 0; j < n; j++) html += `<th${j === 0 ? ' class="group-start"' : ''}>&epsilon;<sub>${j + 1}</sub></th>`;
    html += '</tr></thead><tbody>';

    const lastIndex = result.rows.length - 1;
    result.rows.forEach((row, idx) => {
        const isFinal = idx === lastIndex && result.converged;
        html += `<tr${isFinal ? ' class="final-row"' : ''}><td>${row.k}</td>`;
        const cell = (v, cls = '') =>
        `<td${cls ? ` class="${cls}"` : ''}>${v === null ? '&mdash;' : (Number.isFinite(v) ? fmt(v) : '&infin;')}</td>`;

        row.x.forEach((v, j) => { html += cell(v, j === 0 ? 'group-start' : ''); });
        for (let j = 0; j < n; j++) {
        html += cell(row.errs === null ? null : row.errs[j], j === 0 ? 'group-start' : '');
        }
        html += '</tr>';
    });
    html += '</tbody></table></div>';

    if (!result.diverged) {
        html += '<div class="solution-line"><strong>Solution:</strong><br>';
        html += result.solution
        .map((v, i) => `x<sub>${i + 1}</sub> = ${fmt(v)}`)
        .join('<br>');
        html += '</div>';
    }

    outputEl.innerHTML = html;
    }

    function solveSystem() {
    const { n, A, b } = readSystem();

    const tol = parseFloat(document.getElementById('tolerance').value);
    const maxIter = parseInt(document.getElementById('maxIter').value, 10);
    const decimals = parseInt(document.getElementById('decimalPlaces').value, 10);

    if (isNaN(tol) || tol <= 0) {
        showStatus('Tolerance must be a number greater than 0.', 'error');
        return;
    }
    if (isNaN(maxIter) || maxIter < 1) {
        showStatus('Max iterations must be at least 1.', 'error');
        return;
    }

    for (let i = 0; i < n; i++) {
        if (A[i][i] === 0) {
        showStatus(`The diagonal entry in row ${i + 1} is 0. Rearrange the equations so every diagonal entry is non-zero.`, 'error');
        return;
        }
    }

    const result = gaussJacobi(A, b, tol, maxIter);
    renderResults(n, result, decimals, tol, maxIter, isDiagonallyDominant(A));
    updateGraph(n, result, tol, decimals);
    }

    function resetOutput() {
    outputEl.innerHTML = '<div class="status">Enter your system and press <strong>Solve System</strong> to see the iterations.</div>';
    resetGraph();
    }

    // ---------------------------------------------------------------
    // Error graph: error of each variable per iteration
    // ---------------------------------------------------------------
    const graphStatusEl = document.getElementById('graphStatus');
    const graphBodyEl = document.getElementById('graphBody');
    const graphTabsEl = document.getElementById('graphTabs');
    const graphChartEl = document.getElementById('graphChart');
    const graphLegendEl = document.getElementById('graphLegend');
    const logScaleEl = document.getElementById('logScale');

    const ERR_COLORS = ['#e4572e', '#2f7fd1', '#8a4fd6', '#e0a100', '#2f9e44',
                        '#d6459f', '#0e9aa7', '#7a5c3e', '#5c6bc0', '#9aa31b'];
    let graphData = null;        // { n, ks, series[i][j], tol, decimals }
    let selectedVar = 0;         // a variable index, or 'all'

    function niceStep(range, target = 5) {
    const raw = range / target;
    const pow = Math.pow(10, Math.floor(Math.log10(raw)));
    const f = raw / pow;
    return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * pow;
    }

    function resetGraph() {
    graphData = null;
    graphBodyEl.classList.add('is-hidden');
    graphStatusEl.classList.remove('is-hidden');
    graphStatusEl.textContent = '';
    graphStatusEl.innerHTML = 'The error graph appears here after you press <strong>Solve System</strong>.';
    }

    function updateGraph(n, result, tol, decimals) {
    // Iteration 0 has no error, so start at k = 1; stop at the first non-finite value
    const rows = [];
    for (const row of result.rows.slice(1)) {
        if (!row.errs.every(Number.isFinite)) break;
        rows.push(row);
    }
    if (rows.length === 0) {
        graphBodyEl.classList.add('is-hidden');
        graphStatusEl.classList.remove('is-hidden');
        graphStatusEl.textContent = 'There are no finite error values to plot.';
        return;
    }

    graphData = {
        n, tol, decimals,
        ks: rows.map((row) => row.k),
        series: Array.from({ length: n }, (_, i) => rows.map((row) => row.errs[i]))
    };
    if (selectedVar !== 'all' && selectedVar >= n) selectedVar = 0;

    graphStatusEl.classList.add('is-hidden');
    graphBodyEl.classList.remove('is-hidden');
    buildTabs();
    drawChart();
    }

    function buildTabs() {
    let html = '';
    for (let i = 0; i < graphData.n; i++) {
        html += `<button type="button" class="btn btn-secondary btn-xs" data-var="${i}">&epsilon;<sub>${i + 1}</sub></button>`;
    }
    html += '<button type="button" class="btn btn-secondary btn-xs" data-var="all">All</button>';
    graphTabsEl.innerHTML = html;
    markActiveTab();
    }

    function markActiveTab() {
    graphTabsEl.querySelectorAll('button').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.var === String(selectedVar));
    });
    }

    graphTabsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    selectedVar = btn.dataset.var === 'all' ? 'all' : parseInt(btn.dataset.var, 10);
    markActiveTab();
    drawChart();
    });
    logScaleEl.addEventListener('change', drawChart);

    function drawChart() {
    if (!graphData) return;
    const W = graphChartEl.clientWidth;
    if (!W) return;
    const { n, ks, series, tol, decimals } = graphData;
    const H = 320;
    const m = { l: 62, r: 20, t: 16, b: 46 };
    const iw = W - m.l - m.r;
    const ih = H - m.t - m.b;
    const vars = selectedVar === 'all' ? [...Array(n).keys()] : [selectedVar];
    const log = logScaleEl.checked;

    // ----- y domain -----
    const vals = vars.flatMap((i) => series[i]);
    const maxV = Math.max(...vals, tol);
    let lo, hi, yTicks = [], yOf;
    if (log) {
        const positives = vals.filter((v) => v > 0).concat(tol > 0 ? [tol] : []);
        const minPos = positives.length ? Math.min(...positives) : 1e-6;
        let eLo = Math.floor(Math.log10(minPos));
        let eHi = Math.ceil(Math.log10(maxV));
        if (eHi <= eLo) eHi = eLo + 1;
        lo = Math.pow(10, eLo);
        hi = Math.pow(10, eHi);
        const stepE = Math.max(1, Math.ceil((eHi - eLo) / 7));
        for (let e = eLo; e <= eHi; e += stepE) yTicks.push(Math.pow(10, e));
        yOf = (v) => {
        const c = Math.min(hi, Math.max(lo, v > 0 ? v : lo));
        return m.t + ih - ((Math.log10(c) - eLo) / (eHi - eLo)) * ih;
        };
    } else {
        const step = niceStep(maxV);
        lo = 0;
        hi = Math.ceil(maxV / step) * step || 1;
        for (let v = 0; v <= hi + step * 1e-9; v += step) yTicks.push(v);
        yOf = (v) => m.t + ih - (Math.min(hi, Math.max(lo, v)) / hi) * ih;
    }

    // ----- x domain (iterations) -----
    const K = ks[ks.length - 1];
    const xOf = (k) => m.l + (K === 1 ? iw / 2 : ((k - 1) / (K - 1)) * iw);
    const xStep = Math.max(1, Math.ceil(K / 10));

    const fmtY = (v) => {
        if (log) return v >= 0.001 && v < 10000 ? String(+v.toPrecision(3)) : v.toExponential(0).replace('e-', 'e\u2212');
        return String(+v.toPrecision(6));
    };

    let svg = `<svg class="chart" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Error per iteration">`;

    // grid + y labels
    yTicks.forEach((v) => {
        const y = yOf(v);
        svg += `<line class="grid" x1="${m.l}" y1="${y}" x2="${W - m.r}" y2="${y}"/>`;
        svg += `<text x="${m.l - 8}" y="${y + 4}" text-anchor="end">${fmtY(v)}</text>`;
    });
    // x labels
    ks.forEach((k) => {
        if (k !== 1 && k % xStep !== 0) return;
        const x = xOf(k);
        svg += `<line class="grid" x1="${x}" y1="${m.t}" x2="${x}" y2="${m.t + ih}"/>`;
        svg += `<text x="${x}" y="${m.t + ih + 16}" text-anchor="middle">${k}</text>`;
    });
    // axes + titles
    svg += `<line class="axis" x1="${m.l}" y1="${m.t}" x2="${m.l}" y2="${m.t + ih}"/>`;
    svg += `<line class="axis" x1="${m.l}" y1="${m.t + ih}" x2="${W - m.r}" y2="${m.t + ih}"/>`;
    svg += `<text class="axis-title" x="${m.l + iw / 2}" y="${H - 8}" text-anchor="middle">Iteration (k)</text>`;
    svg += `<text class="axis-title" transform="rotate(-90 14 ${m.t + ih / 2})" x="14" y="${m.t + ih / 2}" text-anchor="middle">Error</text>`;

    // tolerance line
    if (tol >= lo && tol <= hi) {
        const y = yOf(tol);
        svg += `<line class="tol" x1="${m.l}" y1="${y}" x2="${W - m.r}" y2="${y}"/>`;
        svg += `<text x="${m.l + 6}" y="${y - 5}" text-anchor="start">tolerance</text>`;
    }

    // series
    vars.forEach((i) => {
        const color = ERR_COLORS[i % ERR_COLORS.length];
        const pts = ks.map((k, j) => `${xOf(k).toFixed(1)},${yOf(series[i][j]).toFixed(1)}`);
        if (pts.length > 1) svg += `<polyline class="series" style="stroke:${color}" points="${pts.join(' ')}"/>`;
        ks.forEach((k, j) => {
        const tip = `k = ${k}, \u03b5${'\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089'[i] || (i + 1)} = ${series[i][j].toFixed(decimals)}`;
        svg += `<circle class="pt" cx="${xOf(k).toFixed(1)}" cy="${yOf(series[i][j]).toFixed(1)}" r="4" style="fill:${color}"><title>${tip}</title></circle>`;
        });
    });

    svg += '</svg>';
    graphChartEl.innerHTML = svg;

    // legend
    let legend = vars.map((i) =>
        `<span class="legend-item"><span class="swatch" style="background:${ERR_COLORS[i % ERR_COLORS.length]}"></span>&epsilon;<sub>${i + 1}</sub> (change in x<sub>${i + 1}</sub>)</span>`
    ).join('');
    legend += '<span class="legend-item"><span class="swatch dashed"></span>Tolerance</span>';
    graphLegendEl.innerHTML = legend;
    }

    if (window.ResizeObserver) new ResizeObserver(drawChart).observe(graphChartEl);
    else window.addEventListener('resize', drawChart);

    solveBtn.addEventListener('click', solveSystem);
    generateBtn.addEventListener('click', resetOutput);
    sampleBtn.addEventListener('click', resetOutput);
    clearBtn.addEventListener('click', resetOutput);