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
        updateSystemGraph(n, A, b, result, decimals);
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
        resetSystemGraph();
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

      // ---------------------------------------------------------------
      // System graph: every equation is a line; they cross at the solution
      // ---------------------------------------------------------------
      const sysStatusEl = document.getElementById('sysStatus');
      const sysBodyEl = document.getElementById('sysBody');
      const sysAxesEl = document.getElementById('sysAxes');
      const sysChartEl = document.getElementById('sysChart');
      const sysLegendEl = document.getElementById('sysLegend');
      const sysNoteEl = document.getElementById('sysNote');
      const axisXEl = document.getElementById('axisX');
      const axisYEl = document.getElementById('axisY');
      const showPathEl = document.getElementById('showPath');
      let sysData = null;

      const num = (v) => String(+v.toFixed(4)).replace('-', '\u2212');
      const xName = (i) => 'x' + (i < 9 ? '\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089'[i] : i + 1);

      // Exact solution by Gaussian elimination (partial pivoting); null if singular
      function solveExact(A, b) {
        const n = b.length;
        const M = A.map((r, i) => [...r, b[i]]);
        const scale = Math.max(1, ...A.flat().map(Math.abs));
        for (let c = 0; c < n; c++) {
          let p = c;
          for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
          if (Math.abs(M[p][c]) < 1e-12 * scale) return null;
          [M[c], M[p]] = [M[p], M[c]];
          for (let r = c + 1; r < n; r++) {
            const f = M[r][c] / M[c][c];
            for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
          }
        }
        const x = new Array(n);
        for (let i = n - 1; i >= 0; i--) {
          let t = M[i][n];
          for (let j = i + 1; j < n; j++) t -= M[i][j] * x[j];
          x[i] = t / M[i][i];
        }
        return x;
      }

      function eqText(A, b, i) {
        let t = '';
        A[i].forEach((v, j) => {
          if (v === 0) return;
          const mag = Math.abs(v) === 1 ? '' : num(Math.abs(v));
          t += (t === '' ? (v < 0 ? '\u2212' : '') : (v < 0 ? ' \u2212 ' : ' + ')) + mag + `x<sub>${j + 1}</sub>`;
        });
        return (t || '0') + ' = ' + num(b[i]);
      }

      function resetSystemGraph() {
        sysData = null;
        sysBodyEl.classList.add('is-hidden');
        sysStatusEl.classList.remove('is-hidden');
        sysStatusEl.innerHTML = 'The system graph appears here after you press <strong>Solve System</strong>.';
      }

      function updateSystemGraph(n, A, b, result, decimals) {
        const exact = solveExact(A, b);
        const last = result.solution;
        const base = exact || (last.every(Number.isFinite) ? last : new Array(n).fill(0));
        const path = result.rows.map((r) => r.x).filter((x) => x.every(Number.isFinite));
        sysData = { n, A, b, exact, base, path, decimals };

        if (axisXEl.options.length !== n) {
          let opts = '';
          for (let i = 0; i < n; i++) opts += `<option value="${i}">x${i + 1}</option>`;
          axisXEl.innerHTML = opts;
          axisYEl.innerHTML = opts;
          axisXEl.value = '0';
          axisYEl.value = '1';
        }
        sysAxesEl.classList.toggle('is-hidden', n === 2);

        sysStatusEl.classList.add('is-hidden');
        sysBodyEl.classList.remove('is-hidden');
        drawSystem();
      }

      function onAxisChange(e) {
        if (!sysData) return;
        if (axisXEl.value === axisYEl.value) {
          const other = e.target === axisXEl ? axisYEl : axisXEl;
          other.value = String((parseInt(e.target.value, 10) + 1) % sysData.n);
        }
        drawSystem();
      }
      axisXEl.addEventListener('change', onAxisChange);
      axisYEl.addEventListener('change', onAxisChange);
      showPathEl.addEventListener('change', drawSystem);

      function drawSystem() {
        if (!sysData) return;
        const W = sysChartEl.clientWidth;
        if (!W) return;
        const { n, A, b, exact, base, path, decimals } = sysData;

        const a = Math.min(n - 1, Math.max(0, parseInt(axisXEl.value, 10) || 0));
        let c = parseInt(axisYEl.value, 10);
        c = isNaN(c) ? 1 : Math.min(n - 1, Math.max(0, c));
        if (c === a) c = (a + 1) % n;

        // One line per equation in the (x_a, x_c) plane; the other variables stay at their solution values
        const lines = A.map((row, i) => {
          let rhs = b[i];
          for (let j = 0; j < n; j++) if (j !== a && j !== c) rhs -= row[j] * base[j];
          return { i, p: row[a], q: row[c], rhs };
        });

        // ----- view window, centred on the intersection, equal scale on both axes -----
        const sx = base[a], sy = base[c];
        const pts = path.map((x) => [x[a], x[c]]);
        const r0 = pts.length ? Math.hypot(pts[0][0] - sx, pts[0][1] - sy) : 0;
        let R = r0 > 1e-9 ? r0 : 0;
        pts.slice(1, 6).forEach(([px, py]) => {
          const d = Math.hypot(px - sx, py - sy);
          if (d <= 3 * (r0 || 1)) R = Math.max(R, d);
        });
        if (R < 1e-9) R = 1;
        const half = R * 1.25;

        const H = 380;
        const m = { l: 50, r: 20, t: 16, b: 44 };
        const iw = W - m.l - m.r;
        const ih = H - m.t - m.b;
        if (iw <= 0) return;
        const scale = Math.min(iw, ih) / (2 * half);
        const hx = iw / (2 * scale), hy = ih / (2 * scale);
        const xmin = sx - hx, xmax = sx + hx, ymin = sy - hy, ymax = sy + hy;
        const cl = (v) => Math.max(-1e6, Math.min(1e6, v));
        const X = (v) => cl(m.l + (v - xmin) * scale);
        const Y = (v) => cl(m.t + ih - (v - ymin) * scale);
        const tick = (v) => String(+v.toPrecision(6));

        let svg = `<svg class="chart" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Graph of the equations in the system">`;
        svg += `<defs><clipPath id="sysClip"><rect x="${m.l}" y="${m.t}" width="${iw}" height="${ih}"/></clipPath></defs>`;

        // grid + tick labels
        const stepX = niceStep(xmax - xmin, 6), stepY = niceStep(ymax - ymin, 6);
        for (let k = Math.ceil(xmin / stepX); k <= Math.floor(xmax / stepX); k++) {
          const x = X(k * stepX);
          svg += `<line class="grid" x1="${x}" y1="${m.t}" x2="${x}" y2="${m.t + ih}"/>`;
          svg += `<text x="${x}" y="${m.t + ih + 16}" text-anchor="middle">${tick(k * stepX)}</text>`;
        }
        for (let k = Math.ceil(ymin / stepY); k <= Math.floor(ymax / stepY); k++) {
          const y = Y(k * stepY);
          svg += `<line class="grid" x1="${m.l}" y1="${y}" x2="${m.l + iw}" y2="${y}"/>`;
          svg += `<text x="${m.l - 8}" y="${y + 4}" text-anchor="end">${tick(k * stepY)}</text>`;
        }

        svg += '<g clip-path="url(#sysClip)">';
        // zero axes
        if (xmin <= 0 && xmax >= 0) svg += `<line class="axis" x1="${X(0)}" y1="${m.t}" x2="${X(0)}" y2="${m.t + ih}"/>`;
        if (ymin <= 0 && ymax >= 0) svg += `<line class="axis" x1="${m.l}" y1="${Y(0)}" x2="${m.l + iw}" y2="${Y(0)}"/>`;

        // equation lines
        const skipped = [];
        lines.forEach((ln) => {
          const { p, q, rhs, i } = ln;
          let seg = null;
          if (Math.abs(q) >= Math.abs(p) && Math.abs(q) > 1e-12) {
            seg = [[xmin, (rhs - p * xmin) / q], [xmax, (rhs - p * xmax) / q]];
          } else if (Math.abs(p) > 1e-12) {
            seg = [[(rhs - q * ymin) / p, ymin], [(rhs - q * ymax) / p, ymax]];
          }
          if (!seg) { skipped.push(i + 1); return; }
          const color = ERR_COLORS[i % ERR_COLORS.length];
          svg += `<line class="eq-line" style="stroke:${color}" x1="${X(seg[0][0])}" y1="${Y(seg[0][1])}" x2="${X(seg[1][0])}" y2="${Y(seg[1][1])}"><title>Equation ${i + 1}</title></line>`;
        });

        // Jacobi iteration path
        if (showPathEl.checked && pts.length > 1) {
          svg += `<polyline class="path-line" points="${pts.map(([px, py]) => `${X(px).toFixed(1)},${Y(py).toFixed(1)}`).join(' ')}"/>`;
          pts.forEach(([px, py], k) => {
            svg += `<circle class="path-pt" cx="${X(px).toFixed(1)}" cy="${Y(py).toFixed(1)}" r="3"><title>k = ${k}: ${xName(a)} = ${px.toFixed(decimals)}, ${xName(c)} = ${py.toFixed(decimals)}</title></circle>`;
          });
        }

        // intersection point
        if (exact) {
          svg += `<circle class="meet-ring" cx="${X(sx)}" cy="${Y(sy)}" r="11"/>`;
          svg += `<circle class="meet-dot" cx="${X(sx)}" cy="${Y(sy)}" r="5"><title>Intersection: ${xName(a)} = ${sx.toFixed(decimals)}, ${xName(c)} = ${sy.toFixed(decimals)}</title></circle>`;
        }
        svg += '</g>';

        if (exact) {
          const right = X(sx) > m.l + iw * 0.65;
          svg += `<text class="meet-label" x="${X(sx) + (right ? -14 : 14)}" y="${Y(sy) - 14}" text-anchor="${right ? 'end' : 'start'}">(${sx.toFixed(Math.min(decimals, 4))}, ${sy.toFixed(Math.min(decimals, 4))})</text>`;
        }

        // frame + axis titles
        svg += `<rect class="axis" fill="none" x="${m.l}" y="${m.t}" width="${iw}" height="${ih}"/>`;
        svg += `<text class="axis-title" x="${m.l + iw / 2}" y="${H - 8}" text-anchor="middle">${xName(a)}</text>`;
        svg += `<text class="axis-title" transform="rotate(-90 14 ${m.t + ih / 2})" x="14" y="${m.t + ih / 2}" text-anchor="middle">${xName(c)}</text>`;
        svg += '</svg>';
        sysChartEl.innerHTML = svg;

        // legend
        let legend = lines.map((ln) =>
          `<span class="legend-item"><span class="swatch" style="background:${ERR_COLORS[ln.i % ERR_COLORS.length]}"></span>${eqText(A, b, ln.i)}</span>`
        ).join('');
        if (exact) legend += '<span class="legend-item"><span class="swatch dot" style="background:var(--accent)"></span>Intersection (solution)</span>';
        if (showPathEl.checked && pts.length > 1) legend += `<span class="legend-item"><span class="swatch dashed"></span>Jacobi iterations (k = 0 to ${pts.length - 1})</span>`;
        sysLegendEl.innerHTML = legend;

        // note
        let note = '';
        if (!exact) {
          note = 'This system has no single solution (the equations are dependent or inconsistent), so the lines do not all meet at one point.';
        } else if (n === 2) {
          note = `The lines meet at <strong>x<sub>1</sub> = ${sx.toFixed(decimals)}</strong>, <strong>x<sub>2</sub> = ${sy.toFixed(decimals)}</strong>, the solution of the system.`;
        } else {
          const held = base.map((v, j) => [j, v]).filter(([j]) => j !== a && j !== c)
            .map(([j, v]) => `x<sub>${j + 1}</sub> = ${v.toFixed(Math.min(decimals, 4))}`).join(', ');
          note = `This is a 2D slice of the ${n}-variable system: the other variables are held at their solution values (${held}). Each equation becomes a line, and all of them cross at the solution. Pick different axes above to see other slices.`;
        }
        if (skipped.length) note += ` Equation${skipped.length > 1 ? 's' : ''} ${skipped.join(', ')} do${skipped.length > 1 ? '' : 'es'} not involve either axis variable, so ${skipped.length > 1 ? 'they are' : 'it is'} not drawn.`;
        sysNoteEl.innerHTML = note;
      }

      if (window.ResizeObserver) new ResizeObserver(drawSystem).observe(sysChartEl);
      else window.addEventListener('resize', drawSystem);

      solveBtn.addEventListener('click', solveSystem);
      generateBtn.addEventListener('click', resetOutput);
      sampleBtn.addEventListener('click', resetOutput);
      clearBtn.addEventListener('click', resetOutput);