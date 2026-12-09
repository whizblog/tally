import { read, save, download } from './device.js';
const reports = [...document.querySelectorAll('[data-report]')],
  period = document.getElementById('report-period'),
  cumulative = document.getElementById('cumulative-report');
function update() {
  const panel = reports.find((p) => p.dataset.report === period.value);
  if (!panel) return;
  const series = JSON.parse(panel.dataset.series),
    values = cumulative.checked
      ? series.map((_, i) => series.slice(0, i + 1).reduce((s, n) => s + n, 0))
      : series,
    max = Math.max(...values, 1);
  [...panel.querySelectorAll('svg g')].forEach((g, i) => {
    const h = (values[i] / max) * 165;
    g.querySelector('rect').setAttribute('y', 205 - h);
    g.querySelector('rect').setAttribute('height', h);
    const t = g.querySelector('text');
    t.setAttribute('y', 195 - h);
    t.textContent = values[i];
  });
  const older = reports.find(
    (p) => Number(p.dataset.year) === Number(panel.dataset.year) - 1,
  );
  const current = JSON.parse(panel.dataset.metrics).find(
      (m) => m.label === 'Objects repaired',
    )?.value,
    prior = older
      ? JSON.parse(older.dataset.metrics).find(
          (m) => m.label === 'Objects repaired',
        )?.value
      : null;
  document.getElementById('report-comparison').textContent = prior
    ? 'Objects repaired: ' +
      (((current - prior) / prior) * 100).toFixed(1) +
      '% vs ' +
      older.dataset.year
    : 'No previous-year comparison';
  panel
    .querySelector('svg')
    .setAttribute(
      'aria-label',
      (cumulative.checked ? 'Cumulative' : 'Monthly') +
        ' objects repaired in ' +
        panel.dataset.year +
        '. Exact monthly values are in the data table.',
    );
}
period.addEventListener('change', update);
cumulative.addEventListener('change', update);
document.getElementById('export-report').addEventListener('click', () => {
  const p = reports.find((p) => p.dataset.report === period.value),
    series = JSON.parse(p.dataset.series);
  download(
    'impact-' + p.dataset.year + '.csv',
    'Year,Month,Objects repaired\r\n' +
      series
        .map((n, i) => p.dataset.year + ',' + (i + 1) + ',' + n)
        .join('\r\n'),
    'text/csv',
  );
});
update();
