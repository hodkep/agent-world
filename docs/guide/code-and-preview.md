# Code and preview

Review what an agent changed, commit and land its branch, and look at its work running.

## Reach the tabs

Select an agent in the office. The tabs above its panel are icons: point at one (or tab to it) to see its name, what it is for and the keys that go to it. In order they are **Chat**, **Terminal**, **Code**, **Agent Memory**, **Library**, **Workflow** (only with Workflows on, see [Workflows](workflows.md)), **Traces** and **Preview**. A dot on **Workflow** means a run is open, **Traces** shows how many messages there are (a broadcast counts once), and a dot on **Preview** means a dev server of that agent is running. Clicking a file name in the chat opens an HTML page or PDF in **Preview**, a code file of the branch in **Code**, and anything else in a tab of its own with **Open with default app**.

## Review a branch

Open **Code**, then **Changes**. The list shows what the agent changed since its branch left the base branch: commits, uncommitted edits and new files. Click a file to see its diff. **↻** refreshes the list.

Above the diff, **Unchanged code** is **Fold** (the default) or **Show**. Folded, only the changes and a few lines around them are drawn, and a row such as "49 hidden lines" stands for the rest: click it, or drag its edge, to open more. **Context** (3, 5 or 10) is how many lines stay around each change. Both choices are kept for every file. Press ⌘⌥U (Ctrl+Alt+U) to switch between **Fold** and **Show**; **F1** in the diff offers **Show all hidden lines**. A new file has nothing to fold.

<img src="../images/code.png" alt="The Code tab: the Changes list with a changed file&#x27;s diff, and Merge into main at the foot" width="720">

Switch the column between:

- **Branch**: everything compared with the base.
- **Uncommitted**: what is not committed yet (**Pending** in a narrow column).
- **History**: the branch's commits.

In **Branch**:

- To change the base, click the branch after **compared with** and pick another. This only changes the comparison and where merges and pull requests go.
- To narrow the list, use the **A**, **M** and **D** chips or **Search changed files…**. **Tree** and **List** change the layout.
- To discard a file's uncommitted changes, click its **✕**. It asks first.

In **Uncommitted**, files are grouped as **Staged**, **Changes** and **New files**, with **Stage all** or **Unstage all** on each group and **+**, **−** and **✕** on each row. In **History**, choose **Since main** or **All**, search by message, author or hash, and click a commit for its files and diffs.

## Commit

To commit everything, type a message in **Message…** and click **Commit all**. The agent's plan file (`.agent-world/plan.md`) is left out. To commit only some files, stage them in **Uncommitted**; the button then reads **Commit N staged**.

## Browse and edit files

**Files** lists the worktree's files. In a folder that is not a git repository the Code tab is just this list, with one line saying there are no changes to show; the folder is read directly, leaving out `.git`, `node_modules`, build folders and caches, up to 5,000 files. Click one to open it in a tab, edit it, and click **Save** (⌘S). Edits go straight into the agent's worktree. A Markdown file has **Preview** and **Source** to read it formatted or as text, and so does an HTML file, which shows as the page the file makes (as last saved, with its own stylesheet and pictures; press Save to see an edit); this is not the **Preview** tab. A PDF opens as a PDF with **Open in Preview**, not as text, and cannot be edited here.

A Word (`.docx`), Excel (`.xlsx`) or PowerPoint (`.pptx`) file opens in a read-only viewer, in the **Code** tab and from a file link in the chat. Word shows the pages as made, with their headers, footers and real page numbers; Excel shows each sheet as a grid with its tabs underneath, with the file's column widths, row heights, merged cells, hidden rows, columns and sheets, fill colours and number formats (the values the file holds, not its formulas, and not its fonts, borders or frozen panes), and the first row stays in view as you scroll; PowerPoint shows the slides in a list with a small preview of each on the left to jump by. A small chip at the bottom says where you are when you scroll, zoom or change slide: **Page 3 / 14**, **Sheet 1 / 3 · 120 × 6** or **Slide 2 / 8**; while cells are selected a second chip stays with their count, sum and average. The viewer has no page layout engine of Word's own, so it makes the pages itself: the file's page size and margins are used, and a run of text longer than a page is split into separate pages block by block, a new page starting before the first paragraph, heading or table row that does not fit, so no line is cut and a heading is never left alone at the foot of a page. A page break can therefore fall a few lines from where Word puts it, for example when a font the file uses is missing here. The chip fades a second after you stop scrolling. One row of icon buttons holds **Find in this file** (also ⌘F or Ctrl+F; Esc closes it), **Zoom out**, the zoom level (a menu with **Fit width** and **Fit page** for Word and slides, and 50% to 300%) and **Zoom in**, **Dark look** (a switch between the file's own colours and the app's dark ones; the file itself never changes), **Present** for slides (one slide fills the screen: ← → or Space to move, Esc to leave; outside it the arrow keys and Page Up and Page Down move between slides), **View as text** for a CSV, and **Open with default app**. A `.csv` or `.tsv` file opens as text to edit, with **View as a table** beside its name to read it as a grid, as last saved. Select words, or drag across cells (click a cell and Shift-click another, or press ⌘A or Ctrl+A for the whole sheet), and **Add selection to message** (or the key shown on it) puts them in your message as a chip: the words with the file's name, the slide for a deck, or the cells as a small table with the sheet's header row and a label such as `budget.xlsx, Budget!B2:D4`. ⌘C copies selected cells as tab-separated text. The viewer is read-only: ask the agent to change the file. A file over 30 MB, an old `.doc`, `.xls` or `.ppt`, and one that is damaged or password-protected, say so and offer **Open with default app**. The file is read in a sandboxed frame with no network, and links and macros in it never run.

## Reveal in Finder

Right-click a path anywhere it is shown and choose **Reveal in Finder**: a file or folder in **Files** or **Changes**, an open file's tab, the **Code** and **Terminal** tabs (the agent's folder), a file link or tool card in the chat, a folder an agent names (it is a link; a click reveals it), the profile card, a skill, a project, an attachment, an account's folder in Settings, and a local file in **Preview**.

## Send code to the agent

Select code in a diff or a file, then click **Ask** and the agent's name, or press ⌘L (Ctrl+L), or ⇧⌘L (Ctrl+Shift+L), the key that does this in every place that offers it. The code goes into that agent's message box as a chip. Chips waiting there show under the editor as **In the message**.

## Land a branch

- **Merge into main** (the base's name replaces `main`) merges the branch into your own checkout after a question. It refuses unless that checkout is on the base branch with nothing uncommitted. On a conflict it aborts and leaves the base unchanged.
- **Push & open PR**, in the **▾** menu **More ways to finish**, pushes to `origin` and opens a pull request. It needs `gh`, the GitHub command line tool.

To land through the plan and review gates, ask the agent to merge: git holds the merge until the gate is met or you **Set aside** what holds it (see [Workflows](workflows.md)). **Merge into main** applies none of the gates and merges as soon as you confirm.

An agent that works directly in your folder has no branch. **Code** then shows a note instead of **Changes** and **Files**.

## Preview

**Preview** shows web pages beside the chat:

- A dev server the agent started. Its page appears on its own when something answers at the address.
- A page file on your computer. HTML pages an agent opens in your browser also show here, unless you turned off **Open pages in the app preview** in Settings.
- A site on the internet.

To open something, type `5287` (for `localhost:5287`), `localhost:3000/app`, `example.com` or a path like `~/design/index.html` in the address bar, or pick from **Running now** and **Recent**. ⌘-click (Ctrl-click) a link in the chat to use your browser instead.

The first time a site on the internet opens, Preview asks **Open here** or **In my browser**. Pages there cannot reach your files or Agent World, use the camera, location or notifications. A site you sign in to stays signed in for thirty days, between runs and for every agent and project at once; **Site data**, in the toolbar's Menu, takes a login back. The installed app stores those logins encrypted, with a key kept in your Keychain.

A file a page downloads is saved in your Downloads folder, without a question. The toolbar's **Menu** button (three lines) shows a count, and its **Downloads** list opens by itself: it shows progress, then **Open** and **Show in folder**. A file that can run code (an app, a script, an installer) only gets **Show in folder**. The list is cleared when the app closes.

If a site's certificate cannot be trusted (it expired, is for another name, or is self-signed), the Preview does not open it. A warning says why, with **Go back** and, smaller, a Continue to (the site's name) (unsafe) button. Continue only for a site you trust and enter nothing private there. The choice is for that site only and lasts until you close Agent World; while it holds, the address bar shows a red **Not secure** mark (just the warning sign when the bar is narrow). An agent that uses the Preview can open a site you continued for, but cannot continue for one itself.

The toolbar has **Back**, **Forward**, **Reload**, **Screen size** (**Desktop**, **Tablet**, **Mobile**), **Select element** (click something on the page to send it to the agent as words and a picture) and **Menu**: **Site data** (the cookies the Preview keeps for each site, with a **Clear** for one site and for all), **Downloads** and **Open in your browser**.

A page opens at 100%, the size it has in a browser, whatever the zoom of the app around it. To zoom the page, pinch on the trackpad (the page zooms like on a phone), or press ⌘+, ⌘− and ⌘0 (Ctrl elsewhere) while the page has the focus: the page zooms in steps and ⌘0 puts it back to 100%, and the rest of the app keeps its size. A page that loads another address starts again at 100%.

A link that would open a new tab opens in the Preview itself; **Back** returns to the page you were on. A video's fullscreen (YouTube's F key or its fullscreen button) fills the screen, and Esc puts the app back as it was.

## Using the Preview as a browser (for agents)

An agent can drive its own Preview page with a browser tool, on the logins the Preview keeps: it opens pages, reads them, clicks, types, takes screenshots. Every action is visible in that agent's Preview tab, inside a frame that names the agent and has a cross that disconnects the tool (it can connect again on its next command). Settings > General has a switch, **Agents can use the Preview as a browser** (on by default); off cuts every tool off at once, for good.

An agent learns about this from the library: a built-in skill, Preview browser, is read whenever a task needs a real browser (logging in, clicking through pages, filling in forms), so you only have to ask: "log in to the portal and read me the total of order 1002". Nothing has to be installed: the agent runs the tool with `npx`.

Each agent is given the address of its own page, under the names both tools read, so the commands need no flags:

```sh
npx -y agent-browser@0.41.2 open https://example.com
npx -y agent-browser@0.41.2 snapshot -i
npx -y agent-browser@0.41.2 click @e2
```

`AGENT_BROWSER_CDP` and `AGENT_BROWSER_SESSION` (one session per agent, so two agents never share the tool's background process) are set for agent-browser. `AW_BROWSER_CDP` is the same address for Playwright: `chromium.connectOverCDP(process.env.AW_BROWSER_CDP)`, or `--cdp-endpoint "$AW_BROWSER_CDP"` for Playwright MCP. The app does not bundle either tool.

To check how a page looks on a phone or a tablet, the agent resizes its page (`set viewport 390 844`, or `set device "iPhone 14"`) and takes a screenshot; the page lays out at that size, and the frame shows the size until the agent closes the browser or sets another. This works while the agent's Preview is not on screen too.

In the chat, a run of browser commands is one card: a timeline with a plain sentence per step ("Opened localhost:5391", "Clicked “Sign in”", "Resized to 390 × 844 · phone"), the commands one click away, and an Open Preview button. The frame's tab says what the agent is doing right now (clicking “Sign in”, scrolling down, resizing to 390 × 844, taking a screenshot). Settings has a switch, **Open the Preview when an agent starts browsing**, off until you turn it on.

What to know:

- One page per agent: its Preview. A tool sees that tab and nothing else, never the app or another agent's page. If the agent has no Preview page yet, `open` makes one. Use `Page.navigate` (`open`) to move it, not a new tab.
- The Preview's rules apply. A page on this computer opens at once. A site on the internet opens only once the person has allowed it: the Preview asks them ("csr-1 wants to open example.com") and the tool waits a few seconds, then is told the site is waiting for the person: the question stays on screen, and once you press **Open here** the site is remembered and the agent's next try opens it at once. If you say no, the tool is told why.
- Cookies: a tool can read and set those of the page being shown, no others. Reading or clearing every site's cookies is refused: the person does that from Site data.
- An agent can upload any file on your computer to the page it is on, as a browser does (it names an exact path, and the frame says the file's name: **UPLOAD FILE**). Dragging files onto the page is not available.
- Not available: new windows, closing the page, permission prompts. Typing goes to the page itself, so it never reaches a terminal.
- The page works best while it is on screen. A page in the background is slowed by the system, and a command that waits for the screen to draw (some of Playwright's clicks) can time out; `agent-browser` does not wait for it.

## Terminal, Agent Memory, Traces, History

- **Terminal** is the agent's own terminal; keys go straight to it. A selection offers **Add selection to message**.
- **Agent Memory** holds the notes every agent in the project shares: agents save them with `remember`, and you can add your own at the top. Notes sit under day headings; pick a name to see one writer's notes, or tick **Hide finished-task log** to leave out the lines the office saves when a task closes. **Forget** removes one. MCP servers and plugins are managed in the terminal (`/mcp`) and in Settings.
- **Traces** lists messages agents sent each other, under day headings, each as a card with a line for the agent it went to and what became of it (delivered, queued while that agent is busy, or dropped). Pick an agent to narrow it to that agent's messages, or **Dropped only** for the ones that did not arrive. Click a message to read all of it.
- **Broadcast.** An agent can tell every other agent of its project at once with one `broadcast_message` call, instead of messaging them one by one. It shows as one card in Traces with a line for each agent, and as a card with a wave mark in the chat of the agent that sent it and of each that got it (the receiving card says who else was told, and that the reply goes to the sender only). Agents answer as they finish, with their ordinary messages. An agent that is asleep is not sent it and is marked **Asleep** with a **Wake** button, since only you can wake it; wake it and the sender can send again. An agent that has had six messages from the sender in ten minutes is marked **Not sent**.
- **History** in the top bar opens **Past conversations** for the open folder. Click one to continue it as a new agent.

Next: [Workflows](workflows.md)
