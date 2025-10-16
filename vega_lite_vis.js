
(async function () {
  const specs = {
    map: './fifa_map.vg.json',
    line: './line_chart.vg.json',
    scatter: './scatterplot.vg.json'
  };

  const containers = {
    map: document.getElementById('vis-map'),
    line: document.getElementById('vis-line'),
    scatter: document.getElementById('vis-scatter'),
  };

  async function loadSpec(path) {
    const rsp = await fetch(path, {cache: "no-store"});
    if (!rsp.ok) throw new Error(`Failed loading ${path}: ${rsp.status} ${rsp.statusText}`);
    return rsp.json();
  }

  // Embed each spec; vegaEmbed returns a promise
  async function embedAll() {
    try {
      const [mapSpec, lineSpec, scatterSpec] = await Promise.all([
        loadSpec(specs.map),
        loadSpec(specs.line),
        loadSpec(specs.scatter)
      ]);

      // Optional: tweak default embed options
      const embedOpts = { renderer: 'canvas', actions: {source: true, compiled: false, export: true} };

      // Map: if the spec is a Vega-Lite top-level spec (object), embed directly
      vegaEmbed(containers.map, mapSpec, embedOpts).catch(err => {
        console.error('Map embed error', err);
        containers.map.innerHTML = `<div style="color:#f88">Failed to render map: ${err.message}</div>`;
      });

      // Line chart
      vegaEmbed(containers.line, lineSpec, embedOpts).catch(err => {
        console.error('Line embed error', err);
        containers.line.innerHTML = `<div style="color:#f88">Failed to render line chart: ${err.message}</div>`;
      });

      // Scatter
      vegaEmbed(containers.scatter, scatterSpec, embedOpts).catch(err => {
        console.error('Scatter embed error', err);
        containers.scatter.innerHTML = `<div style="color:#f88">Failed to render scatterplot: ${err.message}</div>`;
      });

    } catch (err) {
      console.error('Spec load error', err);
      Object.values(containers).forEach(c => {
        if (c) c.innerHTML = `<div style="color:#f88">Error loading spec: ${err.message}</div>`;
      });
    }
  }

  // Simple view toggle logic
  function setupToggles() {
    const btns = document.querySelectorAll('button.view-btn');
    btns.forEach(b => b.addEventListener('click', () => {
      btns.forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      const target = b.dataset.target;
      const cards = document.querySelectorAll('.vis-card');
      cards.forEach(card => {
        if (target === 'all') {
          card.style.display = '';
        } else {
          card.style.display = (card.dataset.name === target) ? '' : 'none';
        }
      });
      // keep focus on top of page when toggling
      window.scrollTo({top:0, behavior:'smooth'});
    }));
  }

  // initialize
  document.addEventListener('DOMContentLoaded', () => {
    setupToggles();
    embedAll();
  });

})();
