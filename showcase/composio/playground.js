'use strict';

(async function () {
  const run = document.querySelector('#run-example');
  const output = document.querySelector('#example-result');
  const message = document.querySelector('#example-status');
  const input = { query: run.dataset.query || 'Webapp Testing' };
  const ready = await window.WebMCPlet?.ready;
  if (!ready?.tools) {
    message.textContent = 'The tools could not load. Reload the page to try again.';
    return;
  }

  const inlineSearch = document.querySelector('#open-search');
  const panel = ready.panel?.shadowRoot;
  const trigger = panel?.querySelector('[part="trigger"]');
  const dialog = panel?.querySelector('dialog');
  if (trigger && dialog) {
    inlineSearch.disabled = false;
    inlineSearch.addEventListener('click', () => {
      dialog.addEventListener('close', () => inlineSearch.focus(), { once: true });
      trigger.click();
    });
  }

  const tools = new Map(ready.tools.map(tool => [tool.name, tool]));
  const state = document.querySelector('#registration');
  state.textContent = ready.registered.length
    ? ready.registered.length + ' tools registered in this browser'
    : 'Local demo available · native WebMCP inactive';

  // Use the released handlers directly so the example also works without native WebMCP.
  run.disabled = false;
  run.addEventListener('click', async () => {
    run.disabled = true;
    output.hidden = true;
    message.textContent = 'Searching the list…';
    try {
      const found = await tools.get('list_find').execute(input);
      if (!found.ok) throw new Error(found.message);
      const item = found.items.find(entry => entry.name === input.query);
      if (!item) throw new Error('This search found no matching entry.');
      const detail = await tools.get('list_get').execute({ id: item.id });
      if (!detail.ok) throw new Error(detail.message);
      const href = window.WebMCPlet.safeUrl(run.dataset.query ? detail.url : detail.fields.instructions);
      if (!href) throw new Error('This entry has no recorded destination.');

      document.querySelector('#result-name').textContent = detail.name;
      document.querySelector('#result-description').textContent = detail.description;
      document.querySelector('#result-link').href = href;
      document.querySelector('#trace').textContent = [
        'list_find(' + JSON.stringify(input) + ')',
        '→ ' + JSON.stringify({ total: found.total, id: item.id }, null, 2),
        '',
        'list_get(' + JSON.stringify({ id: item.id }) + ')',
        '→ ' + JSON.stringify({ name: detail.name, [run.dataset.query ? "url" : "instructions"]: href, source: detail.list.source_url }, null, 2)
      ].join('\n');
      output.hidden = false;
      message.textContent = run.dataset.query ? 'Found the repository.' : 'Found the skill and its instructions.';
    } catch (error) {
      message.textContent = error.message || 'The example could not finish. Try again.';
    } finally {
      run.disabled = false;
    }
  });
})();
