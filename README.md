<p align="center"><img src="docs/logo.svg" width="380" alt="dodo"></p>

<p align="center"><b>A little dodo that eats your tasks.</b><br>A simple kanban for you, your team and the AI agents that work with you.</p>

<p align="center">English | <a href="README.pt-BR.md">Português</a></p>

<p align="center"><a href="https://dodo.kbrianps.com/app/"><b>Open it in your browser</b></a>, no account needed</p>

<p align="center"><img src="site/shots/en/dodo.webp" width="900" alt="A dodo board in the Dodo theme"></p>

- **Free, and it always will be.** The whole of dodo, with no paid plan and no trial. The code is open under the GPL 3.
- **Simple.** Press `N`, type, press Enter. Dates, tags, subtasks, checklists, files and comments are there when you want them.
- **Works with AI agents.** Assign a task to Claude Code, Codex, OpenCode, Kimi or Gemini CLI. The agent accepts it, writes down what it did and asks for your review.
- **Yours to change.** A mod is a folder with one JavaScript file. Drop it on the Mods page and it works.
- **Serious or silly.** Four styles, themes from dark to carnival, and a dodo you can dress up. The Serious style has no mascot at all.
- **Small.** One Bun process, one SQLite file, no dependencies and no build step.

| Home | Task |
| --- | --- |
| ![Home page](site/shots/en/home.webp) | ![Task window](site/shots/en/task.webp) |
| **Mods** | **Profile creator** |
| ![Mods page](site/shots/en/mods.webp) | ![Profile creator](site/shots/en/avatar.webp) |

## Status

Works today for one person, on a computer or phone, with live updates across screens. Not built yet: accounts, invites and AI answers in the chat. The people on the sample board are examples.

## In the browser or on a computer

| | [In the browser](https://dodo.kbrianps.com/app/) | On your computer or server |
| --- | --- | --- |
| Install | Nothing | [Bun](https://bun.sh) |
| Data | Only in that browser (IndexedDB) | `data/` folder |
| Boards, tasks, attachments, themes, help | Yes | Yes |
| The three mods that come with dodo | Yes | Yes |
| Install with its own icon, open without internet | Yes | No |
| Your own mods | No | Yes |
| AI agents over MCP | No | Yes |

In the browser, nothing is sent to a server. Clearing the data of the site erases everything, so download a copy now and then in Settings, Your data. The same place restores it, on this or another browser. Several tabs stay in step. The Home page reminds you when a copy is due. `site/sw.js` keeps the app files for offline use, and a new version is applied only when you accept it.

## Run

You need [Bun](https://bun.sh) 1.4 or newer.

```sh
git clone https://github.com/kbrianps/dodo
cd dodo
bun server.js
```

Open http://localhost:3636. Use `bun --watch server.js` while developing and `bun test tests` to run the tests.

| Variable | Default | Meaning |
| --- | --- | --- |
| `DODO_PORT` | `3636` | Port |
| `DODO_HOST` | `127.0.0.1` | Address to listen on |
| `DODO_PASSWORD` | empty | Password for every page. Required when `DODO_HOST` is not this computer |
| `DODO_DATA` | `data/` | Folder with the database and the attachments |
| `DODO_LANG` | `en` | Language of the sample boards: `en` or `pt` |
| `DODO_MODS` | empty | `off` starts dodo without any mod |

To open it on your phone, run `DODO_HOST=0.0.0.0 DODO_PASSWORD=your-password bun server.js` and open this computer's address on the phone. The browser asks for the password; any user name works. The connection is not encrypted, so use a private network such as Tailscale.

### Backup

Stop dodo and copy the `data/` folder. To start over, move that folder away.

## Browser extension

The `extension/` folder adds dodo to the toolbar of Chrome, Edge, Brave and other Chromium browsers. Click it, or press `Alt+Shift+D`, and create a task without leaving the page. It can send:

- the title, the address and the text you selected
- a screenshot of the part of the page you can see
- the PDF or the image itself, when that is what is open, up to 10 MB
- an image you copied, with `Ctrl+V`

Choose where to save: dodo.kbrianps.com, which keeps everything in this browser, or the dodo that runs on your computer or server. Set the address of your own dodo in the extension options. Right-click a text, a link or an image to start from it.

It is not in the stores yet:

1. Download this repository and open `chrome://extensions`.
2. Turn on Developer mode, choose Load unpacked and pick the `extension/` folder.

The extension reads only the page where you use it and talks only to the dodo you choose. `public/bridge.js` is the door it uses, and it answers only the extensions listed in `public/callers.js`.

Any page can open the new task form with a link: `/app/#add?title=Buy+milk&notes=Two+bottles`. Nothing is saved until you confirm.

## Use

The Help page inside dodo explains everything for people who have never used a kanban, with ready boards for studying, sales, content, home and more.

| Action | How |
| --- | --- |
| Add a task | `N` or New task. A closed draft is kept until the page is reloaded |
| Add several tasks | Create and continue, or Shift + Enter in the title |
| Filter tasks | `F` or Filter |
| Move a task | Drag with a mouse, right-click it, or open it and pick a column |
| Finish a task | Click its circle |
| Open the menu | Right-click a card or the board. On a phone, press and hold a card |
| Mention someone | `@` in a comment or note |
| Open the help | `?` |
| Close or cancel | Esc |

**Pages.** Home, Today and Overdue gather tasks from every board, yours or everyone's.

**Boards.** Each has its own columns, and the last one always means finished. Each chooses its task fields: hide built-in ones, which keeps their data, or create text, number, date, options and yes/no fields. Removing a field you created erases its values. Sprints and projects are modules, off by default. Closing a sprint moves its open tasks to the next one.

**Filters.** They search text and narrow by assignee, sprint, project, tag, due date and your own fields, on the board and on the list. Options in one group add up; groups narrow each other.

**Language.** English by default, Portuguese in Settings or on the first screen of the welcome.

**Style, theme and size.** Kept per browser. The Serious style removes the dodo, the voice, the feathers and the word play, and cuts movement to short colour changes. The browser tab keeps a letter d, because the whole word cannot be read at that size. Reduced motion on your system is respected.

**Holidays.** The dodo dresses up for New Year, Lunar New Year, Carnival, Valentine's Day, Easter, the Brazilian June Festival, Halloween and Christmas. The colours follow the date only in the Automatic theme, and any of them can be picked at any time. Settings turns it off. Dates live in `public/start.js`, drawings and lines in `public/holidays.js`.

**Profile picture.** Pick a ready dodo, build one from breeds, beaks, eyes, hats, glasses, clothes, costumes and backgrounds, or upload a photo.

**Voice.** The dodo coos like a pigeon, its closest living relatives. Nobody knows what the real one sounded like. The sound is synthesised in the browser and can be turned off.

**Notifications.** They work on Linux, Windows and macOS through the browser, off by default: mentions, comments on your tasks, review requests and one daily summary. dodo must be open in a tab, even in the background, on localhost or https.

**Offline.** Changes stay in the open page and are sent when the connection returns. Closing the page before that loses them, and the browser warns you.

## AI agents

1. Open Settings, AI agents, and choose an agent.
2. Pick the boards it can use and create its key.
3. Paste the command or configuration shown into the agent.
4. Assign the agent to a task and ask it to check dodo for work.

An agent accepts a task, documents it with comments, moves it, hands it over to another agent and asks for review. A person approves it or sends it back. Rules:

- Only one agent holds a task. The hold ends after 30 minutes without activity on it.
- An agent must accept a task before changing it, and never marks it as done by itself.
- An agent sees only the boards its key allows. Disconnecting revokes the key at once. Keys are stored as hashes.
- dodo does not start agents. Something has to run them.

The MCP server is at `/mcp`, over streamable HTTP, with the key as a bearer token.

## Actions: one list for the screen, the API and MCP

Every change goes through an action in `actions.js`. Adding one there makes it available in the API and MCP. A test fails if an action is neither an MCP tool nor explicitly kept for people. Kept for people: approving, sending back, deleting, duplicating, creating boards, changing columns, fields and modules, and managing agents and profiles, and conversations with the dodo.

| Request | Meaning |
| --- | --- |
| `GET /api/actions` | Every action, with its input schema |
| `POST /api/run` | A list of `{ "action", "input" }`. Returns `results` and `changes` |
| `GET /api/state` | Everything the screen needs |
| `GET /api/events` | Server-sent events: `hello` with the state, then `change` |
| `POST /api/files?task=&name=` | Upload an attachment, up to 10 MB |
| `POST /api/mods` | Install a mod: `{ "id", "files" }`, with the text of each file |

```sh
curl localhost:3636/api/run -H 'content-type: application/json' \
  -d '[{"action":"create_task","input":{"board":"eu","title":"Buy coffee"}}]'
```

## Mods

Open **Mods** in the sidebar.

- **Create one.** Give it a name and choose a page, a mark on the cards, a command or just looks. dodo writes a working example to `mods/<name>/`. Edit it and the screen reloads when you save.
- **Ask an AI.** Describe the idea, copy the request and paste it into an agent open in the dodo folder.
- **Install one.** Drop its folder on the page, or copy it into `mods/`. A mod dropped on the page starts turned off.

Mods have full access. Only install code you trust. A mod that throws is turned off with a notice and the board keeps working. If one breaks the start, run `DODO_MODS=off bun server.js`.

| File | Runs |
| --- | --- |
| `client.js` | In the browser |
| `style.css` | In the browser. A mod can be only this |
| `server.js` | On the server. Copy it by hand and restart dodo |
| `public/` | Files served at `/mods/<id>/public/` |

These come with dodo, all off at first:

- `pomodoro`: a page with focus blocks and breaks, linked to your tasks. The time left shows in the sidebar.
- `aging`: cards turn yellow when a task has not changed for 7, 14 and 30 days.
- `dodoet`: the dodo starts the conversation. It mentions late tasks, reviews and stuck work, at most once every 20 minutes and once a day per subject. It follows fixed rules; no AI is involved.

### A small one

`mods/hello/client.js`:

```js
export const name = 'Hello';
export const about = 'Marks tasks with no date and counts what is done.';
export const pt = { 'Hello': 'Olá', 'No date': 'Sem data' };

export default dodo => {
  dodo.card(task => !task.end && { text: dodo.t('No date') });
  dodo.command('Score', async () => dodo.toast(`Done: ${(await dodo.run('hello_score')).done}`));
};
```

`mods/hello/server.js`:

```js
export default dodo => {
  dodo.on('done', () => dodo.data.set('done', (dodo.data.get('done') || 0) + 1));
  dodo.action('score', 'How many tasks were completed.', { type: 'object', properties: {} }, () => ({ done: dodo.data.get('done') || 0 }), { read: true });
};
```

The action is named `hello_score` and is also an MCP tool. Pass `{ human: true }` to keep an action away from agents. `export const off = true` makes a mod start off.

### In the browser

| | Use |
| --- | --- |
| `page({ id, name, icon, render })` | Add a page to the sidebar. `render(element)` draws it and may return a cleanup function. `icon` is a 24 by 24 outline SVG. Returns `{ badge(text) }` |
| `card(fn)` | `fn(task)` may return `{ className, text }` to mark a card |
| `command(name, fn)` | Add an item to the profile menu |
| `say(text, buttons)` | The dodo speaks beside the chat button. `buttons` is a list of `{ label, run }`. Returns false when the person is busy typing or in a window |
| `notify(title, body)` | System notification when the person is elsewhere, a notice otherwise |
| `toast(text)` | Show a notice |
| `tasks()`, `boards()` | Read what is on screen |
| `open(id)`, `go(page)`, `create()`, `refresh()` | Open a task, go to a page, open a new task, draw the board again |
| `run(action, input)` | Run an action |
| `on(event, fn)` | `done` with `title`, `all`, `x`, `y`, and `sneeze` with `x`, `y` |
| `local.get(key, other)`, `local.set(key, value)` | Keep data in this browser |
| `css(text)`, `theme({ id, name, swatch, quiet, colors })` | Add styles or a theme, styled with `[data-paint=<id>]` |
| `words({ done, undone, all })` | Change the words used in notices |
| `t(text, values)`, `lang` | Translate with your `pt` dictionary, and the current language |
| `api`, `calm`, `look`, `colors` | API version, whether animations are off, current style, theme colours |

### On the server

| | Use |
| --- | --- |
| `on(event, fn)` | `created`, `moved`, `done`, `deleted`, and `task` for any change |
| `action(name, description, input, fn, options)` | Add an action to the API and MCP |
| `run(action, input)` | Run any action as the person |
| `route(path, fn)` | Answer requests at `/mods/<id>/api/<path>` |
| `data.get(key)`, `data.set(key, value)` | Keep data in the database |

## Data model

SQLite in `data/dodo.sqlite`, attachments in `data/files/`.

- Board: `id`, `name`, `team`, `columns` (names in order), `tags` (`id`, `name`, `color`), `off` (hidden built-in fields), `fields` (`id`, `name`, `type`, `options`, `card`), `modules`, `projects` (`id`, `name`, `color`, `end`, `done`), `sprints` (`id`, `name`, `start`, `end`, `done`)
- Task: `id`, `board`, `column` (position), `title`, `notes`, `parent`, `assignees`, `agentState` (`waiting`, `working`, `review` or empty), `tags`, `project`, `sprint`, `values` (by field id), `start`, `end`, `checklist`, `files`, `comments`, `order`, `updatedAt`
- Conversation: `id`, `person`, `title` (from its first message), `messages` (`id`, `author`, `text`, `at`)
- Every save gets a higher `rev`, so a screen ignores changes older than what it shows.
- Deleted tasks stay in the database, marked as gone, so undo can bring them back.

## Decisions

- Plain HTML, CSS and JavaScript modules, no build step, no dependencies.
- One Bun process with SQLite. The same program runs locally or in the cloud.
- The browser version runs the same `actions.js` and `engine.js`, with IndexedDB in place of SQLite. A restored copy goes through the same checks as any action.
- The screen changes first and then sends only the fields that changed. What you changed after sending always wins over the answer.
- Requests from other sites and unknown host names are refused.
- The focus outline shows only while someone uses the keyboard, so nothing looks selected with a mouse or touch.
- Text is written in English in the code. `public/pt.js` has the Portuguese, keyed by the English sentence.

## Files

- `server.js`: HTTP, live updates and startup
- `actions.js`: every action and its rules, for the server and the browser
- `engine.js`: runs actions and reports what changed
- `browser.js`: storage inside the browser, with copy and restore
- `mcp.js`: MCP protocol
- `mods.js`: loads, installs and watches mods
- `db.js`, `seed.js`, `seed.pt.js`: storage and the sample boards
- `public/`: `start.js` loading screen, `app.js` screen, `sync.js` synchronisation, `welcome.js` first visit, `avatar.js` profile creator, `help.en.js` and `help.pt.js` help, `modkit.js` mod templates, `i18n.js` and `pt.js` languages, `voice.js` the coo, `feathers.js` celebrations, `holidays.js` holidays, `gossip.js` jokes about the browser, made on the spot and never sent, `app.css` styles
- `mods/`: installed mods
- `tests/`: server, agent, security and mod tests
- `site/`: landing page. `site/build.sh OUTPUT` copies it and the browser version to a folder, ready for any static host. `site/card.html` draws the link preview, which changes with the hour, the weekday and the holidays in Brasília time. GitHub Actions photographs it three times a day with `site/card.sh`, and `site/card.png` is the spare copy

## Contributing

Issues and pull requests are welcome. Keep it small: no dependencies, no build step, no comments in the code. Run `bun test tests`, open what you changed in a browser and add the Portuguese for any new text. An idea that not everyone needs is probably a mod.

## Credits

The look is inspired by the joy of Duolingo. dodo is not affiliated with it. The costumes in the profile creator are parodies.

Agent icons come from [@lobehub/icons-static-svg](https://github.com/lobehub/lobe-icons) 1.107.0, MIT licensed. The brands belong to their owners.

## Licence

[GPL-3.0](LICENSE)
