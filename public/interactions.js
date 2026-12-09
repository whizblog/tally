const input = document.getElementById('report-period');
if (input) {
  const panels = [...document.querySelectorAll('[data-report]')];
  function update() {
    for (const p of panels) p.hidden = p.dataset.report !== input.value;
  }
  input.addEventListener('change', update);
  update();
}
