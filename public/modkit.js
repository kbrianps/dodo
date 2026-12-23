const page = name => `export const name = ${JSON.stringify(name)};
export const about = 'What this mod does, in one sentence.';

export default dodo => {
  dodo.page({
    name,
    render: box => {
      const open = dodo.tasks().filter(task => !task.done);
      box.innerHTML = \`<h2>\${name}</h2><p>\${open.length}</p><button class="btn">OK</button>\`;
      box.querySelector('button').onclick = () => dodo.toast('It works');
    }
  });
};
`;
const card = name => `export const name = ${JSON.stringify(name)};
export const about = 'What this mod does, in one sentence.';

export default dodo => {
  dodo.css('#board .card.my-mark{border-color:var(--brand)}');
  dodo.card(task => !task.done && !task.end && { className: 'my-mark', text: name });
};
`;
const command = name => `export const name = ${JSON.stringify(name)};
export const about = 'What this mod does, in one sentence.';

export default dodo => {
  dodo.command(name, () => {
    const open = dodo.tasks().filter(task => !task.done);
    dodo.toast(\`\${name}: \${open.length}\`);
  });
};
`;
const style = () => `.card {
  border-radius: 2px;
  box-shadow: 4px 4px 0 var(--brand);
}
`;

export const slug = name => name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
export const template = (kind, name) => kind === 'style' ? { 'style.css': style() } : { 'client.js': { page, card, command }[kind](name) };
export const request = (idea, id) => `Create a mod for dodo, a kanban app made with plain JavaScript and no build step.

What it must do: ${idea.trim()}

Rules:
- Write it to mods/${id}/client.js inside the dodo folder. Add server.js only if it needs the server or MCP tools.
- Read the "Mods" section of README.md first. It lists the whole API. Use mods/pomodoro and mods/aging as examples.
- Export name and about, and a default function that receives the dodo object.
- Use the CSS variables of public/app.css (--card, --ink, --soft, --line, --brand) so it follows every theme.
- No dependencies and no external requests.
- The screen reloads by itself when the file is saved. Check that it works with an empty board and with many tasks.
`;
