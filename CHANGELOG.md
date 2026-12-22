# Changelog

All notable changes to Agent World are listed here. The format follows [Keep a Changelog](https://keepachangelog.com), and the project follows [Semantic Versioning](https://semver.org) once it is past 1.0.

## [Unreleased]

## [0.18.0] - 2026-12-22

![Agent World 0.18.0: downloads in the Preview, smarter workflows](https://raw.githubusercontent.com/hodkep/agent-world/v0.18.0/docs/images/releases/0.18.0/poster.png)

### Added

- Preview: files a page downloads are saved to your Downloads folder, and a Menu button in the toolbar opens them or shows them in their folder.
- Workflows: an agent chooses whether a task needs a workflow and which one, and can record a task with none.

### Changed

- Usage: the Share tab's "this app" share is worked out from what the app spent, so its numbers are much lower and closer to real.

### Fixed

- Chat: questions from an agent and the folder-trust prompt can be answered in the chat again with Claude Code 2.1.355.
- Agents: one agent running pkill on the browser tool no longer ends every agent, and Usage no longer counts a session's whole cost again each time an agent wakes.
- Agents: opening the profile card of an agent with a long conversation no longer freezes the app.
- Workflows: a project whose Standard workflow was deleted starts tasks on its remaining workflow.
- Chat: Remote control in the chat menu works in every grid pane, and the subagents panel can be dragged wider when the chat is wide.

## [0.17.0] - 2026-11-24

![Agent World 0.17.0: upload in the Preview, and a fuller Office viewer](https://raw.githubusercontent.com/hodkep/agent-world/v0.17.0/docs/images/releases/0.17.0/poster.png)

### Added

- Preview: agents driving the Preview can upload files to a page, and the frame shows the file's name.
- Files: the Office viewer shows Word files as separate, numbered pages, keeps Excel's column widths, merged cells and fill colours, adds a zoom menu with fit-to-width and fit-to-page, copies cells, and can present a deck full screen.

### Fixed

- Files: very large or unusual spreadsheets open quickly in the viewer instead of freezing it.
- Code: the Code tab keeps a file's formatted Preview and your last tab when you switch projects, and the Source/Preview button sits at the right.
- Usage: the Share tab's hover card no longer gets cut off at the window edge, and the app's own background checks count as its use of an account.

## [0.16.0] - 2026-11-19

![Agent World 0.16.0: read Word, Excel and PowerPoint in the app](https://raw.githubusercontent.com/hodkep/agent-world/v0.16.0/docs/images/releases/0.16.0/poster.png)

### Added

- Files: Word, Excel, PowerPoint and CSV files open in a read-only viewer, with find, zoom, a dark look, and a way to add a selection to your message.

### Changed

- Docs: the README and the website lead with workflows, the playbook, the skills, MCP and tools manager and the Preview; the website's chat panel restyles the whole page in three looks with Keep and Undo, and the site opens much faster on slow networks.

## [0.15.1] - 2026-11-18

### Fixed

- Agents: Claude Code no longer asks "Adding a new directory" at every start; the attachments and library folders reach it through its settings file.

## [0.15.0] - 2026-11-18

![Agent World 0.15.0: safer Preview pages, and agents that end runs](https://raw.githubusercontent.com/hodkep/agent-world/v0.15.0/docs/images/releases/0.15.0/poster.png)

### Added

- Preview: a page whose certificate fails shows a warning with Continue anyway, and a page opened that way is marked Not secure; the choice lasts until the app closes.
- Workflows: an agent can end its own run; a run is dropped when nothing changed and ended when the person asked for it.

### Changed

- Docs: the README, the install notes and the site link the Linux downloads on the mirror, and the user guide mentions the Linux beta.

### Fixed

- Preview: a page opens at 100%, not at the app's 120%, and Cmd+0 puts it back to 100%.
- Preview: links meant for a new tab open in the pane, and a page can go fullscreen.
- Agents: the app answers Claude Code's "Adding a new directory" question for the agent's own folders.

## [0.14.0] - 2026-11-14

![Agent World 0.14.0: Agent World comes to Linux, in beta](https://raw.githubusercontent.com/hodkep/agent-world/v0.14.0/docs/images/releases/0.14.0/poster.png)

### Added

- Linux (beta): an AppImage and a deb for x64 computers (Ubuntu 24.04 and similar), with the app's own `git` inside. macOS is the tested platform; the Linux build is a beta, so expect rough edges and tell us what you find. Install notes are in INSTALL.md.
- Linux: the app tells you when a newer version exists and opens its page; it does not install updates over itself.
- Settings: every look you keep is a numbered version, listed in Settings > Looks, to compare and to switch back to.
- Todos: a small model decides which messages become tasks, and which task a follow-up belongs to; every task can carry labels, subtasks sit under the right parent, and Tidy sorts the board.

### Changed

- Playbook and tools: calmer Skills, MCP servers and Tools screens.
- Workflows: a workflow can be renamed, the Standard workflow can be deleted, and the builder agents are hidden from the list.
- Security: the open dependency alerts are cleared, and the dependencies are brought up to date.

### Fixed

- Chat: a click anywhere inside a diagram box picks it, not only on the painted strokes of a hand-drawn shape.
- Chat: a folded plan gate keeps its buttons whole in a small window.
- Workflows: an open run keeps its run bar once every step is met, until the run ends, and a new request then starts a run of its own instead of joining the finished one.

## [0.13.3] - 2026-11-12

### Changed

- Performance: the app asks Claude and agy whether they are ready, and for their limits, at most every 15 minutes (it asked agy twice a minute), and a refresh, the Setup "Check again" or an ask that finds no program ready asks again at once, so the app starts far fewer background programs and uses less energy.

## [0.13.2] - 2026-11-11

![Agent World 0.13.2: one row per server, fewer background probes](https://raw.githubusercontent.com/hodkep/agent-world/v0.13.2/docs/images/releases/0.13.2/poster.png)

### Added

- Library: an MCP server set up the same in several places is one row, with its places in a Places tab.
- Library: "Take it out of" removes an MCP server or a skill from one place, all projects or everywhere.

### Changed

- Performance: plan limits are asked of the programs at most every 15 minutes, never for a login whose agents reported lately, without starting MCP servers, and not while the window is hidden, so the app wakes far fewer background programs and uses less energy.

### Fixed

- Errors show as pop-up messages instead of a strip beside the toolbar.

## [0.13.0] - 2026-11-11

![Agent World 0.13.0: MCP servers and tools, in one place](https://raw.githubusercontent.com/hodkep/agent-world/v0.13.0/docs/images/releases/0.13.0/poster.png)

### Added

- Library: Playbook and tools gets MCP servers and Tools tabs listing the MCP servers and tools of Claude Code and agy, so you can see whether each server connects and what it offers, turn servers off, add or change entries, and tell each tool Allow, Ask or Deny, with their usage beside the skills'.
- Office: a librarian joins the office; click her to open Playbook and tools and watch her bring agents their books, shelve new skills, dust unused ones and point out a failing MCP tool.
- Chat: a step you mark done by hand shows as a small two-row card, the step you marked and the step that starts, instead of a block of text.

### Changed

- Library: errors show as pop-up messages on top of the window instead of lines that stay, and the playbook's "agents need a restart" notice is a small button in the tab bar.
- Performance: the stall log (`perf.log`) is off unless `AW_PERF` is set, so the app no longer wakes itself about 120 times a second and uses less energy.

### Fixed

- Library: deleting a skill that your skills folder links to now works.
- Chat: cards that ask you something no longer have their top edge hidden behind items in the chat.

## [0.12.0] - 2026-11-09

![Agent World 0.12.0: a browser for agents, and a new look for the office](https://raw.githubusercontent.com/hodkep/agent-world/v0.12.0/docs/images/releases/0.12.0/poster.png)

### Added

- Preview: agents can use their own Preview page as a browser (agent-browser or Playwright) on one shared session that keeps its logins between runs, with cookies held 30 days and stored encrypted.
- Preview: a Site data button next to the address bar lists the sites that hold cookies and clears one site or all.
- Chat: an agent's browser work shows as a timeline card with an Open Preview button, and the Preview frame says what the agent is doing.
- Settings: switches for the agent browser (on by default) and for opening the Preview when an agent starts browsing.
- Safety: a site not yet allowed asks you first in the Preview, and uploads, closing the page and clearing all cookies are refused. Known gap: a page that sends itself to a new site is not yet asked per site.
- Chat: replies and tool calls look new: commands come as terminal slips you can run, tables and code are framed, notes stand apart, and MCP calls show their result (a table, a list) with the server's own colour.
- Office: a git courier takes a parcel out through a hatch in the wall on a green scooter when an agent commits, pushes or opens a pull request, and the two lounge cabinets show how many agents are running commands.
- Office: at carrom the supervisor now watches the office boy from across the room and throws his can, and the boy says sorry, salutes and takes the can to the bin.
- Website: a Demo page tours the app on real screens.

### Changed

- Usage: the Storage tab's map is now a treemap sized by workspace and no longer overlaps the list when there are many workspaces.

### Fixed

- Usage: the Share tab no longer counts a lump in an account's allowance as other people's use when the app's own spend sat in the stretch next to it.
- Chat: reopening a workflow step or asking to skip steps now shows under Workflow, not under Other.

## [0.12.0-beta.1] - 2026-11-07

![Agent World 0.12.0-beta.1: agents get a browser of their own](https://raw.githubusercontent.com/hodkep/agent-world/v0.12.0-beta.1/docs/images/releases/0.12.0-beta.1/poster.png)

### Added

- Preview: agents can use their own Preview page as a browser (agent-browser or Playwright) on one shared session that keeps its logins between runs, with cookies held 30 days and stored encrypted.
- Preview: a Site data button next to the address bar lists the sites that hold cookies and clears one site or all.
- Chat: an agent's browser work shows as a timeline card with an Open Preview button, and the Preview frame says what the agent is doing.
- Settings: switches for the agent browser (on by default) and for opening the Preview when an agent starts browsing.
- Safety: a site not yet allowed asks you first in the Preview, and uploads, closing the page and clearing all cookies are refused. Known gap: a page that sends itself to a new site is not yet asked per site.

## [0.11.5] - 2026-11-07

### Added

- Usage has a new Storage tab: it shows what each project takes on disk, where its agents work, and what could be cleared, without deleting anything.

### Changed

- Workflows: agents see each step's instructions and attached skills on every turn, not only when a task begins.
- Workflows: skipping several steps in a row tells the agent once, and a finished or ended workflow no longer interrupts it; the chat still shows a card for what you skipped.
- Updated Electron to 45.2.2, React and React DOM to 19.3.1, Vite to 8.3.5, Mermaid to 12.3.0 and Vitest to 5.1.0.

## [0.11.4] - 2026-11-05

### Added

- Header: press Cmd+Option+F (Ctrl+Alt+F elsewhere) to hide or show the top bars from anywhere; with the office open, the agent's name line slides down with the other bars in full screen.
- Library: the Skills window groups skills by who made them, imports and removes skills in bulk, and asks for confirmations in a bubble over the button.
- Usage: a Share tab shows, day by day, how much of each account's allowance this app used.

### Fixed

- Preview: the app's Cmd+Option shortcuts, Cmd+K and Cmd+/ work after clicking into a page in Preview, instead of the page swallowing them.
- Agents: an agent restarted when the app launches starts with its project's GitHub account, instead of sometimes falling back to the machine's other login.

## [0.11.3] - 2026-11-05

### Added

- Header: a full screen button at the right end of the top bar hides the top bars to give the page the whole window; point at the top edge to slide them back in, and press it again to keep them.

### Changed

- The small Expand button at the end of the agent's tabs is gone.

## [0.11.2] - 2026-11-04

### Added

- Agents: press Cmd+Option+S (Ctrl+Alt+S elsewhere) to put the agent you are talking to to sleep, or to wake it.
- The app notes in perf.log, in its data folder, anything that freezes it for a tenth of a second or more, so a slow moment can be traced.

### Changed

- Speed: the skills list, workflow cards and chats no longer freeze the app for seconds, and idle checks run less often.
- Chat: chats open faster; the app no longer reads every conversation at startup, shows the newest messages first, and loads earlier ones as you scroll up.
- Chat: a reply no longer fades in word by word; the 0.11.0 reveal is removed and may come back later.

### Fixed

- Agents: an agent that is composing in its terminal is no longer shown as idle in the chat, the header and the office.
- Library: Restart agents on the stale-playbook note waits for an agent to finish its turn, instead of being refused once and leaving the note.
- Chat: copying part of a reply gives the words as shown, with no blank line between words, and a pick inside a code block gives just the text, with no backticks and with its line breaks.

## [0.11.0] - 2026-11-04

![Agent World 0.11.0: every skill on one screen, runs that cannot get stuck, and an agent you can put to sleep](https://raw.githubusercontent.com/hodkep/agent-world/v0.11.0/docs/images/releases/0.11.0/poster.png)

### Added

- Library: one Skills screen lists every skill on the machine, with its logo, size and use, installs new ones from a GitHub repository, and removes a skill from the library or deletes it for good; skills stay where they are, and an agent's session links to each one instead of copying it.
- Library: Playbook and tools: add a skill once and every Claude account in the app can use it, link it into Claude's or Antigravity's own folders in one click, and see which skills are used and which only cost tokens.
- Agents: Put to sleep in the agent menu; idle sleep counts real work and typing, and ignores a terminal that only redraws.
- Chat: a reply that arrives while the chat is open fades in word by word; one you scroll back to does not replay.
- Chat: a Take back button for messages waiting in Claude's queue, and a note with a one-click repair when an Antigravity agent cannot reach the office's tools.
- Settings: the most lists an agent may create is a setting under Features, with no limit by default.

### Changed

- Workflows: runs no longer get stuck: agents commit only at the Commit step and are reminded which step they are on, the run bar's current step offers Mark done, Run and End run, and a step that asks for your approval without ever stopping is flagged in the editor.
- Site: the project site is redone, the office drawn in code by a crew of pixel engineers as you scroll, and the docs pages in the same look.
- Release: the poster has a new look, a tall version beside stacked rows with a pixel drawing for each feature.

### Fixed

- Workflows: the import panel opens inside the window, and the skill picker in a step's docked settings no longer opens partly out of sight.
- Chat: answering an agent's questions no longer breaks the window when it asks a new, shorter set while the old one is open.

## [0.10.0] - 2026-11-02

![Agent World 0.10.0: tell every agent at once, finish steps yourself, and switch workflows off per workspace](https://raw.githubusercontent.com/hodkep/agent-world/v0.10.0/docs/images/releases/0.10.0/poster.png)

### Added

- Agents: an agent can send one message to every other agent of its project with `broadcast_message`; the message shows as a card in the sender's and each recipient's chat and in Traces, with who got it, who was busy and who was asleep.
- Workflows: a step can be marked as one you finish yourself, with the words of its buttons, set in the workflow builder; the agent gives you the setup and you answer once, on one card.
- Workflows: workflows can be switched off for one workspace, all at once or one by one, from the Workflows window, and every toggle switch now slides.

### Changed

- Website: the project's website is agent-world.in, and the download links name dl.agent-world.in, in the README, the install pages and the site.

### Fixed

- Chat: the agents and project grid panel no longer runs off the right edge of the window; it slides left to stay in view.
- Office: an agent that has finished its work stays idle instead of showing "waiting for you" a minute later.

## [0.9.4] - 2026-11-01

### Added

- Remote control: with it on, the agent lists the words to type for each pending decision (a request to skip steps and a refused step now have them too), a step you started can be marked done from a card or by typing `done CODE`, and Ask again after a refused step is a readable button.

### Changed

- Energy: the clocks stop ticking while the window is in the background, and the office stops drawing while the Grid view covers it.

### Fixed

- Updates: Check now in Settings > Updates still finds a new version when GitHub's rate limit is spent, by asking the download mirror, and says so.

## [0.9.3] - 2026-11-01

### Added

- Office: with the office hidden, the agent list shows the word for what an agent asks or that it finished, with a tick that marks it read, and a hovered row opens at full width.
- Docs: the `ai-coding-workflow` skill under `docs/skills`, a one-page routine that gives any AI coding agent a plan, approval, test-first, verify and review path in a repository.

### Fixed

- Chat: the agent's name above a reply is plain again; the Agent Memory writer chip had made it a yellow square.
- Panel: the tab of an opened file always shows the file's name.

## [0.9.2] - 2026-11-01

![Agent World 0.9.2: a livelier agent list, Agent Memory in place of Tools, and a terminal pane beside the chat](https://raw.githubusercontent.com/hodkep/agent-world/v0.9.2/docs/images/releases/0.9.2/poster.png)

### Added

- Agents: the agent list shows each agent's own character with a speech bubble for what it is doing, the allowance left on its account on a board, and a width you can drag.
- Panel: the tab strip is bevelled stickers that name the open tab, and every tab when there is room.
- Panel: the Tools tab becomes Agent Memory with notes only, grouped by day and filtered by who wrote them, and the More menu's Tools tile is now Memory; the Library's list of what it did scrolls in its own box; Traces groups by day with an agent picker and a dropped-only filter.
- Office: with the office hidden, the question, permission, plan and step cards, the find bar, the status row and the suggestions keep to the centred column.
- Terminal: with the office hidden the terminal opens in a pane beside the chat, from Run or from a Terminal button in the agent list, and its edge can be dragged.
- Chat: messages waiting in Claude's queue show in the chat, with a button that takes the queue back.

### Changed

- Tools: MCP servers and plugins no longer have a screen of their own; they are in the terminal's `/mcp` and in Settings.

### Fixed

- Chat: an agent in a command that runs past a minute is still shown working.
- Performance: the login shell's path is read once and refreshed in the background, since starting a shell on every sign-in check froze the app for seconds; `AW_PERF=1` records stalls and long tasks in `perf.log`.

## [0.9.1] - 2026-10-31

![Agent World 0.9.1: a hidden-office layout with a foldable agent list, a Draw button on pictures, and Runs and Insights in plain numbers](https://raw.githubusercontent.com/hodkep/agent-world/v0.9.1/docs/images/releases/0.9.1/poster.png)

### Added

- Office: with the office hidden, the panel keeps each tab's surfaces with the chat centred, the agent list folds and opens on hover, the profile card docks above the chat, and Mod+Alt+O shows or hides the office.
- Chat: a picture opened large has a Draw button, and E opens the drawing tools on a picture or a diagram.
- Workflows: Runs shows numbers and two plain charts, Insights shows what keeps going wrong in each workflow, and the run panel is the story with its steps as a strip.
- Workflows: step settings dock beside the builder flow, a tall flow keeps a readable size, the save buttons say what they do, and cards that fold, the workflow list and the Workflow tab use the width they have.

## [0.9.0] - 2026-10-31

![Agent World 0.9.0: icon tabs, grouped menus, a Hide office button, and workflows that can skip what does not apply](https://raw.githubusercontent.com/hodkep/agent-world/v0.9.0/docs/images/releases/0.9.0/poster.png)

### Added

- Panel: the view tabs are icons, and a card over each says its name, what it is for and the key that goes to it.
- Menus: the More actions menu has its tiles in one row and its rows in Hand over, Manage and Session, each with a line on what it does, and Remove agent apart; the conversation menu is in groups, with the key beside Search.
- Office: a Hide office button stops the picture and gives the chat the whole window, with a strip to bring the office back and to open an agent.
- Workflows: a refused step asks what next, steps can be skippable, an agent can ask once to skip steps and reopen steps, a refused step can be asked again, a stuck run can be ended, and a run that needs no workflow can be dropped.
- Workflows: a run tells its story, with the work added to it and the git, test, build and lint commands that failed and why; added work is drawn as a branch of the flow, and run details sit in tabs beside the flow.
- Workflows: a workflow's flow is a tall pane beside its details, New workflow is one menu, Edit is a button on the selected workflow, and the builder docks the chat and floats step settings.
- Workflows: the week in an agent's Workflow tab is a strip of pips with the runs that need a look listed under it.
- Workflows: cards that ask fold to one line, and approval cards take an optional comment for the agent.

### Changed

- Dependencies: Electron 45.1.0, electron-builder 26.18.0, electron-updater 6.8.11, marked 18.1.2 and the MCP SDK 1.32.2.
- Performance: agent events and stats are applied together every 150 ms, so the app is redrawn once for the lot, and a chat that is not showing no longer redraws itself every second.

### Fixed

- Terminal: the saved output is replayed once the terminal is fitted to its box, so a terminal opened from hidden no longer shows jumbled text until the panel is resized.
- Workflows: old snapshot commits no longer join a run or count as work to push, a refused step asks nothing once its run is over, and a git commit given no name or email is reported as an identity failure.

## [0.8.0] - 2026-10-30

![Agent World 0.8.0: make the app yours with themes, layouts, icons and live widgets](https://raw.githubusercontent.com/hodkep/agent-world/v0.8.0/docs/images/releases/0.8.0/poster.png)

### Added

- Look: an agent can change how the app looks, its colours, type, spacing and the layout of its chat, with layout rules and CSS, which you keep or undo, compare against the system look, or go back to.
- Look: layout rules can fold, move or hide the rows of the chat and give them an icon of your choice; the Keep and Undo bar can be dragged anywhere in the window, remembered, and moved with the arrow keys.
- Widgets: an agent can add small sandboxed widgets to the chat that draw numbers they are given, and cannot reach the app or the network.
- Widgets: a widget can show data loaded from any public https address, such as a price or the weather, as text only and after you allow it, or fill the chat panel behind the text.
- Widgets: figures made from the agent's own telemetry, such as cache hit rate, time to first word or failed tool calls.
- Chat: the agent's calls that change the look are a group of their own, Appearance, and the agent is told when you press Undo, Keep or restore.
- Workflows: a step's skill is added with the Playbook's picker, with search, groups by where the skill came from and descriptions, in place of the plain dropdown.
- Workflows: a warning in the Workflows window and the agent's Workflow tab names the running agents that started before Workflows was switched on or before the project's workflow file changed, with a **Restart** button.
- Workflows: a step that asks you asks once, before it starts, with **Run** and **Not now**. The agent runs its own tests and reviews in a step and reports each one in order; an optional step it leaves out shows as skipped, with the reason, and is never passed over without saying so.
- Workflows: **Not now** skips an optional step, and stops the workflow at a required one: that step shows red, the steps after it stay held, and the agent is told to wait.
- Workflows: the Runs tab opens each run in a panel beside the ledger, with the same flow chart as the Workflow tab, the steps with their skip or refusal reasons and the items added to the run, and shows steps followed as a grid of one square per step per run.
- Workflows: **Import…** in the Workflows window lists the other workspaces with the workflows each keeps, and copies one into this project or for everything. An import never replaces a file or the built-in Standard.
- Workflows: with remote control on, `approve <code>` on a step that asks before it starts is your Run, and `changes <code>: reason` is Not now.
- Chat: what you press on a workflow card shows as a one-line receipt on your side, with the sentence the agent got folded under it.
- Chat: Cmd+↓ (Ctrl+↓) jumps to the latest message wherever you clicked outside a text box.
- Agents: an agent that has been idle for 30 minutes with nothing running is put to sleep to free its memory, and its **Wake** button starts it again. One in an open workflow run is not put to sleep.

### Changed

- Workflows: the **Plan gate** and **Merge gate** switches are gone from Settings. Whether a step waits for you is set on the step itself (**Needs my approval** in the workflow builder); a plan or pull request step with no gate set still waits for you. If you had turned a switch off, set that step's gate to auto.

### Fixed

- Workflows: a push counts only once the remote has it, so the next step does not start while it runs; an approved push is told to the agent even when its commits were not read yet, and again from a **Tell the agent to push** button on the step.
- Look: CSS in a look may not use `image-set()`, `image()`, `cross-fade()`, `element()` or `src()`, which can load an address given as plain text, and comment marks inside strings no longer hide a `url()` from the checks.

## [0.7.5] - 2026-10-30

![Agent World 0.7.5: updates download from a mirror first, and Homebrew installs need tap, trust, install](https://raw.githubusercontent.com/hodkep/agent-world/v0.7.5/docs/images/releases/0.7.5/poster.png)

### Added

- Updates: the update is downloaded from the project's mirror first and from GitHub when the mirror does not answer, is too slow, or sends a file that does not match the release's checksum; the panel says which one it came from. A copy gains this after it has updated once from GitHub.

### Changed

- Homebrew: installing is now `brew tap`, `brew trust`, then `brew install`, because Homebrew 6 and later will not load a third-party tap until it is trusted.

## [0.7.4] - 2026-10-29

### Fixed

- Chat: the Copy and Run buttons on a code block now stay in its corner while a long command scrolls sideways.

## [0.7.3] - 2026-10-29

### Added

- GitHub identity: each project can act as its own GitHub login with its own commit name and email, set under Settings and shown beside the project name.

### Changed

- Agents: a finished agent's green mark can be cleared with a tick on its tile, or all at once with the two ticks in the agents panel header, without opening the agent.
- Updates: a copy installed with Homebrew can now download and install updates from the app; Homebrew's own record of the version may lag afterwards.

### Fixed

- Workflows: a run in the Runs tab with many todos shows five of them and a +N more link instead of a tall column.

## [0.7.2] - 2026-10-29

### Added

- Preview: pinch the trackpad, or press Cmd+ / Cmd- / Cmd+0, to zoom the page.

### Fixed

- Security: the Claude status line no longer puts the agent token on curl's command line, where other users of the computer could see it; it reads it from a private file.
- Hire: you can pick the account first added on this computer as an agent's account, even after renaming it.
- Grid: going to Overview and back to Conversations keeps the agents you had side by side.
- Code: the repositories of a folder show their full names, two in the row and the rest in the menu.
- Questions: Enter on the Check your answers page sends the answers, also after you typed your own answer.
- Todos: the Notes box of a task scrolls when it is long and looks like the boxes below it.

## [0.7.1] - 2026-10-28

### Fixed

- Updates: Settings > Updates lets you download the latest stable or the newest beta whatever version you have, says when it is older, and warns that going older may not read newer settings.

## [0.7.0] - 2026-10-28

![Agent World 0.7.0: several repositories in the Code tab, file icons by type, and Task, Sub and Ask buttons in Notes](https://raw.githubusercontent.com/hodkep/agent-world/v0.7.0/docs/images/releases/0.7.0/poster.png)

### Added

- Code: a folder that holds several git repositories shows each in the Code tab, with its own changes and history, and the projects list says how many repos it holds.
- Code: files and folders have an icon by their type in the Files tree, the open tabs and the Changes lists.
- Notes: a line shows Task, Sub and Ask buttons when you point at it, instead of three dots with a menu.

## [0.6.4] - 2026-10-28

### Added

- Updates: on a beta, Settings > Updates offers the way back to the latest stable as Back to stable, with a note that settings made in the beta may not be read by the stable version.

![Settings, Updates, on a beta, with Back to stable 0.6.3 and its warning](https://raw.githubusercontent.com/hodkep/agent-world/v0.6.4/docs/images/releases/0.6.4/back-to-stable.png)

### Fixed

- Todos: a follow-up request (a push, a pull request, a fix to a review) is told which task the agent was on, so it goes under it as a subtask, and an agent can nest a task as it marks it done.

## [0.6.3] - 2026-10-28

### Added

- Updates: Settings > Updates has a Stable row and a Beta row, each with its own Check and Download, so you choose whether to try a beta; installing a beta replaces the stable app you have.

![Settings, Updates, with the Stable row up to date and a beta ready to download](https://raw.githubusercontent.com/hodkep/agent-world/v0.6.3/docs/images/releases/0.6.3/beta-row.png)

### Fixed

- Chat: git graphs, mindmaps, timelines, Gantt charts and quadrant charts in a reply are drawn in readable colours on the dark theme.

![A git graph in a chat reply, drawn in readable colours](https://raw.githubusercontent.com/hodkep/agent-world/v0.6.3/docs/images/releases/0.6.3/git-graph.png)

- Todos: a task's Where it came from folds a long message on whole blocks, opens to all of it, scrolls a wide table sideways, and keeps 4000 characters.
- Todos: asking an agent to push, rebase or pull, even with details, no longer creates a to-do.

## [0.6.2] - 2026-10-28

### Added

- Accounts: the row for This computer, your own login, can be renamed like the others.

![Settings, Accounts, with the own login renamed to Laptop](https://raw.githubusercontent.com/hodkep/agent-world/v0.6.2/docs/images/releases/0.6.2/rename-own-login.png)

### Fixed

- Todos: opening a subtask on the Todos board brings its task's card into view with the subtask's line in gold.
- Chat: while an agent works, its group of steps says Thinking… between steps instead of going quiet.
- Terminal: the Terminal tab no longer opens with its text wrapped wrongly until the panel is resized.

## [0.6.1] - 2026-10-28

### Added

- Todos: the task you open on the Todos board is marked in its list, with its title in gold, and scrolled into view, out of a folded Done section or a quiet tile.
- Chat: your answer to a form shows as a card in the form's own words (the question, what you picked), with what the agent got folded under it, instead of raw JSON.
- Chat: a subtask's line in the office's todo row, and its `todo#N` chip in a reply, read `todo#2 › todo#3`, and a click on the first number opens the task it is part of.
- Release: the What's new dialog and the update popover show the pictures in a release's notes.

![The Todos board with the open task's card marked beside its panel](https://raw.githubusercontent.com/hodkep/agent-world/v0.6.1/docs/images/releases/0.6.1/open-card.png)

![A form in the chat and your answer under it as a card in words](https://raw.githubusercontent.com/hodkep/agent-world/v0.6.1/docs/images/releases/0.6.1/form-answer.png)

### Fixed

- Office: an agent that finishes while you are on another agent shows the green mark and a Finished tag on its tile.
- Office: agents that are waiting for you after finishing play carrom, fetch drinks and nap in the office, as idle ones do.

![The agents panel with a Finished tag on the tile of an agent that finished while you were on another](https://raw.githubusercontent.com/hodkep/agent-world/v0.6.1/docs/images/releases/0.6.1/finished-tile.png)

## [0.6.0] - 2026-10-27

### Added

- Notes: a Notes window stays above every other window (Option+Shift+Command+N), with live-preview Markdown notes and checklists, separate notes per project, and lines that become tasks and subtasks or are asked of an agent.
- Todos: a task can have subtasks, shown as a checklist on its card; tasks take labels you add, rename, recolour and remove; a task opens in a tidier tabbed view.
- Usage: a Tokens tab shows exactly where tokens went, with what the cache served, and the Weekly Rewind shows the week's rise or fall in tokens like cost.
- Office: the agent list marks which agents finished or need you, and the agent number counts them.
- Chat: `/btw` (a side question that does not interrupt the agent) shows in the command list for Claude agents, and its card answers in place.

### Changed

- Agents are asked to mark a task done once its change is pushed or tested, not when the code is first written.

### Fixed

- Chat: text copied from the chat pastes as clean markdown, with tables and lists kept.

## [0.5.1] - 2026-10-26

### Fixed

- Chat: text copied from the chat pastes cleanly into other apps, without the dark background and fonts.

## [0.5.0] - 2026-10-26

### Added

- Chat: agents draw diagrams and ask with forms in the chat on their own; click a diagram to open it large, zoom, pick boxes, notes or messages to ask about, and draw on it.
- Chat: the message box shows markdown as you type it, with the markers hidden except on the line the caret is in.
- Chat: **Restart agent** in the agent's "..." menu asks first, then starts the program again on the same conversation.
- Workflows: a workflow is drawn as a flow diagram, every step takes instructions, and a check, an audit or a pull request can wait for **Run**.
- Library: agents read the app's own guide from the Library when asked how to do something in the app.
- Shortcuts: Cmd+Alt+1 to 9 jump to the tabs of the side panel.
- Accounts: a signed-out login of this computer can be signed in from Settings > Accounts.

### Fixed

- Terminals: switching project shows only that project's terminals, and coming back finds them as you left them.
- Workflows: the agent behind the builder stays inside the builder, out of the agents list and the office.

## [0.4.0] - 2026-10-25

### Added

- Grid: a pane can show the agent's terminal instead of its chat, with a `>_` button in the pane header; each project remembers the choice for each pane.
- Chat: the list of commands an agent left running shows how long each has been running, with its program as a title, its process id, and a **Stop** that turns red.

### Changed

- Workflows: the pull request step waits for your approval, with buttons, before anything is pushed or the agent is asked to open it, and the workflow bar says what it is waiting for.
- Settings: the **Update address** setting is gone; the app looks for updates only at this project's releases on GitHub.

### Fixed

- Projects: a project whose folder is gone can be removed from the projects menu; its cross asks first, naming the agents that worked in it.
- Accounts: Claude Code counts as ready when one of your accounts is signed in, even if this computer's own login is not, and a dot on Settings and Accounts shows while a login needs signing in.

## [0.3.1] - 2026-10-25

### Changed

- Switching: pressing a tile of the switch bar switches to that agent or project.
- Office: the office is calmer, the office boy plays carrom until the supervisor comes, and the cat sits at the end of a desk.
- Office: a sign in words during a fire drill or a power cut, role labels on hover, lights at night and splashes in the rain.
- The app now runs on Electron 45, and its dependencies are updated.

### Fixed

- Chat: a code block's **Copy** writes the text as it was written, not its coloured form with the lines joined.
- Office: the weather moves on in real minutes however seldom the window is drawn, and rain is a short spell.
- Terminals: the drawer belongs to each project and stays closed in one that never opened it.
- Terminals: in a small window the drawer stops where the chat panel begins instead of running under it.

## [0.3.0] - 2026-10-22

### Added

- Remote control: a typed reply from a phone can answer an agent's plan, step, audit and held-push gates, but only when it comes from the agent's own program (off by default; agy's questions and file prompts show in the chat).
- Chat: ⌘⌥↓ (Ctrl+Alt+↓) jumps to the latest message, also from the message box.
- Switching: hold Ctrl+Tab or ⇧⌘[ ] to see a bar of agents or projects; each press steps on, letting go switches, Esc stays.
- Office: staff walk about, idle agents drink and play carrom, and the room follows the hour and the weather (**Office life** in Settings turns it off).

### Fixed

- Settings: **Switch all agents here** restarts three agents at a time and shows progress with **Stop after these**, so many agents no longer freeze the app.
- Chat: the Ask box over selected words stays inside the conversation, in the side panel and in a grid pane.
- Usage: asking for limits while a poll runs waits for it, so Usage is not empty.
- Shortcuts: the second column's first heading keeps its gap above it.
- Tests: four specs that failed at random are steady.

## [0.2.7] - 2026-10-21

### Added

- Workflows: while an agent's work is being audited, its chat shows a card saying so, with the number of commits and the seconds so far, and Set aside; it turns into the findings, or, for an audit that found nothing, into one line that goes away after a few seconds. Before, nothing showed until the audit had findings.

### Fixed

- Preview: the page of an agent that is asleep is kept too, so it stays loaded, as you left it, when you go to another tab or another project and back. Before, only an awake agent's page was kept, and an agent that has been idle starts asleep, so the page was usually lost.
- Tests: the fake chat agent keeps a message that is read together with the one before it, which dropped the second of two sent at once and made a chat spec fail at random.

## [0.2.6] - 2026-10-21

### Changed

- Office: the **Projects** panel (the project button) and the **Agents** panel (the agent number) list what was active last first. An agent is active when a turn starts or ends or when you send it a message; opening it does not count. The order is kept after a restart and does not move while a panel is open, and the number keys follow it, so 1 is the most recent.

### Fixed

- Preview: a page that has been opened stays loaded when you switch to another project and come back, as you left it, without reloading. At most three pages are kept loaded, counted across projects.
- Notifications: clicking the notice of an agent in another project opens that project with the agent selected, instead of showing the open project's agent list.
- Code: an agent working in a folder that is not a git repository now has its files listed in the Code tab, to open, edit and save, with no Changes tab (there is nothing to compare). Before it said there were no files to list. The folder is read directly, leaving out `.git`, `node_modules`, build folders and caches, up to 5,000 files, and `@` in the message box offers them too.
- Code: opening or saving a file in the Code tab no longer follows a link inside the folder that leads out of it (or leads nowhere): the file is refused, as a path that escapes the folder always was.
- Workflows: a pull request waits for the audit on every branch an agent pushes, not only its own: a branch at the audited commit goes through under any name, a branch with other commits is held, and a commit on any other branch of the agent's worktree is refused. The agent is told to open the pull request once the audit has passed.
- Workflows: starting a new task before the pull request of the last one is raised no longer re-gates the old work against the new task's plan. The audit, its findings and the push hold follow the run that owns the commits on the branch, not the agent's latest run.

## [0.2.5] - 2026-10-21

### Added

- Code: an **.html file** gets the same **Preview** / **Source** button a Markdown file has. Preview shows the file as the page it makes, as last saved, so its own stylesheet and pictures load; scripts run in a sandboxed frame that cannot reach the app, and Save refreshes it.
- Code: a **.pdf file** opened from the file tree shows as a PDF instead of unreadable text. It is never opened in the editor, so it cannot be overwritten, and **Open in Preview** sends it to the Preview tab.
- Right-click **Reveal in Finder**, for files and folders, wherever a path is shown: Files and Changes in the Code tab, open-file tabs, the Code and Terminal tabs (the agent's folder), file links and tool cards in the chat, the profile card, skills, projects, attachments, an account's folder, and a local file in Preview. A folder an agent names in chat is now a link too; a click reveals it.

### Fixed

- Grid: each project keeps its own view (office canvas or grid) and its own grid layout, also after you quit. Before, the choice was one setting for the whole app, so leaving one project on the canvas and putting another in grid mode brought the first back as a grid. A terminal cell whose shell ended with the earlier run opens a new shell.
- Office: a plan, approval, audit or push that waits for you in another project now counts in that project's tile in the project menu and in the red dot on the project button, as a permission does. Before, only the project you were in counted its workflow waits.
- Office: the small tag in the Workflow tab and the project lists is 10px, the documented micro size.

## [0.2.4] - 2026-10-21

### Changed

- Workflows: when a merge fails for a reason that is no conflict, such as no git identity, **Land** says what git said instead of "Merge conflict in some files".
- Chat: **⇧⌘L** (Ctrl+Shift+L) on words selected in a reply opens the same Ask box as the **Ask** button, instead of quoting them into the message at once.
- Development: the end-to-end specs of a pull request run on macOS 14, split over two Macs, where jobs start in seconds; the required check `test (macos-latest)` now fails when a job before it was abandoned (a job that never got a Mac), instead of passing. Vite is updated from 8.3.1 to 8.3.3.

### Fixed

- Chat: a message typed while its agent is still starting waits for the agent's input box instead of being lost, which left the chat on "Sending…" with the agent idle.
- Chat: scrolling up from the end of the conversation leaves it at once, so a row that changes size no longer pulls the view back and makes it flicker.
- Tests: specs that failed at random under load wait for what an agent makes (up to 45 seconds), the workflow builder spec waits for the agent's launch to be in the log, the fake chat agent reports that it has started, and three races inside the specs are closed.

## [0.2.3] - 2026-10-20

### Added

- Workflows: the **NOT LANDABLE** card has a **Move onto main** button. It moves the branch's own commits onto the base, keeping a backup branch; if a commit does not apply it stops and puts everything back, and **Undo** returns to the branch as it was.
- Workflows: the audit card shows one row per cause, with every file it covers, each answered by **Seen, fine**; an out-of-scope row also has **Add to plan**, which keeps it in scope for later audits of the run.
- Workflows: the builder's draft has a **Preview** under its steps: for each step what it will ask of you and where you stop, from the step kinds, so it follows your edits.
- Workflows: a request the agent announces while its run is open is an item of that run, not another run, so one job is one track, one audit and one pull request. The Workflow tab lists the items.
- Workflows: **Remove** on the built-in Standard (and **Restore Standard**) in the Workflows tab. A project with no workflow asks nothing of its agents: no task is recorded, nothing is held, no reminder is added and no run starts from a commit, the same as with workflows off.
- Chat: ⇧⌘L (Ctrl+Shift+L) adds the selected words, file text, terminal output or code to your message to the agent, wherever the Ask button shows. It does nothing without a selection.
- Grid: clicking an agent's name in a pane opens its profile card over that pane, with the same settings as everywhere else. Esc, a click elsewhere or the name again puts it away.
- Settings: an account is renamed by clicking its name in Settings > Accounts (Enter saves, Esc cancels). Only the label changes: the folder, the sign-in and the agents on it stay.
- Settings: **Switch all agents here** is always available and lets you choose which agents move, by project.

### Changed

- Workflows: the built-in **Standard** workflow ends in a new **Pull request** step instead of **Land**. Git's `pre-push` holds the push of the agent's branch until the plan is approved and the findings are seen (**Set aside** lifts it), and a push that goes through ends the run, so a run no longer waits for a merge the app never sees. A push that skips the hold with `--no-verify` is recorded as pushed anyway. Workflows you wrote keep their **Land** step.
- Updates: an installed app now looks for a newer version every three hours while it is open, not every six.
- Updates: a copy installed with Homebrew is no longer offered the in-app download. The update chip shows `brew upgrade --cask hodkep/tap/agent-world` with a Copy button, so Homebrew's own record of the version stays true.
- Development: on a pull request the quick checks (commit messages, typecheck, unit tests) run first on Linux, the end-to-end specs are split over four Macs, and a change to documents alone, or a draft pull request, skips the end-to-end run, behind the same required check.

### Fixed

- Two projects can each have an agent with the same name. A name only has to be free inside its project, and an agent writing to another by name reaches the one in its own project first.
- The Crew, History and Hire dialogs, and Subagents, are drawn outside the side panel, so they show in grid mode too, where the panel is hidden.
- Workflows: an agent kept showing AUDIT (or another wait) beside its name because of an older run whose findings nobody had answered, with nothing in the chat to answer them. Only an agent's latest run can wait for you now.
- Workflows: a push that goes through now really ends a run that ends in a pull request, as the agent is told; its own `task_done` afterwards is no error. **Set aside** followed by a push is recorded as pushed anyway, naming the review.
- Workflows: a held push lists the findings to answer, and the run story and the Workflow tab say what was added to the plan and how a push went through.
- Settings: after **Switch all agents here** the roster, the profile cards and the allowances showed the old accounts until the app was reloaded; they now follow as each agent is moved.
- A hook script that exits before its payload is written is no longer reported as an error (a test failed on Linux's faster exit).

## [0.2.2] - 2026-10-20

### Added

- Settings: **Switch all agents here** is always available and lets you choose the agents: they are listed by project with boxes, every agent not on the account is ticked to begin with, and one already on it can be ticked to restart on it.
### Changed

- Workflows: nothing sticks above the message box any more. The Finish band, which was always open whenever an agent had commits ahead of its base, and the Merge held band under the run track are replaced by one card at the end of the conversation: the audit's findings still to look at, a failed audit, or what holds the merge. It never shows while the agent works and never opens by itself. **All seen, fine** answers the findings at once; **Set aside** lifts what holds the merge and records the audit as not followed (the track, the Runs ledger and a line in the chat with **Undo**). The squash and "remove the agent after" options of the old band are gone from the chat; **Merge into main** and **Push & open PR** in the Code tab remain.

### Fixed

- Code: the line numbers of the old side in the Changes diff are shown in full, up to four digits; the right-most digit was hidden under the editor (lines 10 to 39 read as 1, 2, 3).
- Chat: a line break inside a list item or a paragraph of a reply shows as a line break, as in the Claude Code terminal (a line under a numbered item no longer joins the item's line); a blank line still starts a paragraph.
- Library: **Reached for** judges a rule on the prompts that looked related to it, not on every time the rulebook reminder named it (an agent is told to say nothing about a rule that does not apply, so most reminders could only end in silence). Each row shows how often it was reminded, the related prompts, how often it was read (any time later in that session, not only within 3 turns) and said no, and a verdict: most said no (make the "when" narrower), passed over in silence when it applies (make it firm or a step), fair, working, or too few to judge. Only whether a prompt looked related is kept, never the prompt.

## [0.2.1] - 2026-10-19

### Added

- Code: the diff on the Changes tab folds the unchanged code by default, with a row such as "49 hidden lines" for each stretch. **Unchanged code: Show | Fold** and **Context: 3 / 5 / 10** sit above the diff and are kept; ⌘⌥U (Ctrl+Alt+U) switches them, and **F1** has **Show all hidden lines**. Selecting code in a folded diff asks the agent about the real line numbers.
- Updates: Settings > Updates shows the version installed, with **What's new** (the notes of that version, from the changelog that now comes with the app) and **Check now**; the popover under the update chip shows what is new in the version offered (the release's own text, cleaned and with links that open in the browser) before **Download**; the first start after an update says so once with **See what's new** (remembered the moment it is shown; the first start and a downgrade say nothing). Every link in release notes shows the host it really goes to, and only https links work.
- Code: for an agent working in the folder itself the commits list shows every commit of the folder, a page at a time, with a line where the agent started and a search done by git.

### Changed

- Workflows: the agent's words in the plan gate, in a step's brief and in the Land band's plan block are read as in the chat: Markdown shows, an address is a link, and the path of a real file is a link that opens it (a page in the Preview).

### Fixed

- **Check now** is greyed, with the reason, from the moment an update download starts until the app restarts, and the app does not look again meanwhile, so it cannot start the same download over.
- A branch that shares no history with its base (after the base was rewritten) is no longer counted commit by commit with a green "No conflicts": Land says it does not come from the base's history, shows no count, and cannot be pressed.

## [0.2.0] - 2026-10-19

### Added

- Homebrew: `brew install --cask hodkep/tap/agent-world` installs the app, and the tap follows each release by itself. The cask removes macOS's quarantine mark from the app, so there is no Open Anyway step; that skips macOS's first-launch check for this app only.
- Chat: a question the agent asks has a **Cancel question** button, in the chat and in the pop-up, that declines it as Esc does in the terminal. A plan has a **Reject plan** button that does the same. If the program does not take the Esc, the card says so and **Answer in terminal** is still there.
- Chat: a line of the office's todo calls has a `todo#N` chip that opens the task on the Todos board, two clicks from the row instead of four. A task that is no longer on the board shows as removed.
- Workflows: the audit starts by itself, once per round, when the agent's steps before it have passed (it is one model call, so a run that commits again is not audited again by itself; **Run the audit now** does it), and it and Land are decided in a band in the agent's chat. **Finish this branch** and the Finish window are gone, and **Run the audit now** is there if it has not started.
- Workflows: whatever waits for you (a plan, check commands, an approval, audit findings, Land) shows as a pill beside the agent (PLAN, APPROVE, CHECK?, AUDIT, LAND), in the agent switcher and "others waiting", counts on the Workflows button, and the agent raises a hand in the office, as for a permission.

### Changed

- License: from this release the project is under the [Apache License 2.0](LICENSE) instead of MIT. It adds an explicit patent grant and says plainly that the license gives no right to the name or logo, which [TRADEMARK.md](TRADEMARK.md) now covers. Versions up to 0.1.2 were published under MIT and stay under it.

### Fixed

- Preview: a Preview that has been opened stays loaded when you go to another tab, so its page is not loaded again until the app is reloaded. The last three opened are kept, and one is let go when its agent sleeps.
- Workflows: a run the app starts from a commit (the agent never called `task_begin`) is grouped **Not announced**, not **Landed clean**; it belongs to the todo the agent is on, and a different todo starts a new run. An agent that sets a task to doing with `todo_update` now claims it, and each turn with no task open reminds the agent to call `task_begin`.
- Claude Code that is signed in and set up was shown as **Needs sign-in** (and signing in again changed nothing) on a Mac where `~/.claude/.claude.json` exists without the first-run flag. The flag is now looked for in every file Claude Code keeps, and any one saying the first questions were answered is enough. Its usage tanks on the lawn, which are drawn for ready programs only, came back with it.
- The Workflows window and its count list only the open project's runs.
- Every look the app takes at a repository (status, history, diffs) goes through the chosen git without git's optional locks, so a commit or add made at the same moment cannot fail with an `index.lock`.
- An agent that works in your folder directly is no longer refused a name because an old `aw/<name>` branch exists (it makes no branch), and its Code tab lists what is uncommitted in the folder, with staging, commit and discard, and the commits made since it was hired, instead of saying there is nothing to show.

## [0.1.2] - 2026-10-18

### Added

- Updates: a Mac build without a Developer ID can download a newer version and install it from inside the app. The chip in the top bar opens a popover with **Download**, a progress bar, the checks it passed, and **Install and restart**; Settings > Updates shows the same. The file comes only from this project's GitHub release and is kept only if its size and sha512 match the published ones; the new app is checked (identity, version, signature) before it replaces the old one, which is put back if anything fails. Where the app cannot replace itself it says why and keeps the download.

## [0.1.1] - 2026-10-18

### Added

- Workflows: the builder's draft can be edited in place. Names, briefs, skills, a check's command, its tries and gate, and the steps themselves can be changed, moved, removed and added, with **Undo edits**, and saving waits until the checker is satisfied.
- Workflows: **Edit with the builder** starts a fresh chat with a saved workflow as the draft. Every save through the builder is written down, shown as **History** under the workflow, and readable by the builder with the new read-only tool `workflow_history`.
- Workflows: a run belongs to the todo its agent is on. The Runs ledger shows the task, the task says how its run stands and opens it, finishing the run finishes the task, and the builder's own chats are no longer tracked as requests.
- Workflows: a plan with no open questions says the agent asked none, and a note for the agent can be sent with the approval.
- Guide: pages and pictures for the builder's draft and for a task with its run.

### Fixed

- Workflows: an agent is told once that a check waits for your approval, not on every step report, until you answer or the workflow file changes.
- Workflows: a follow-up round reads the workflow file again and takes a changed copy, so an edited file's commands are asked about again.
- Workflows: agents are told a workflow's description covers a task only when it covers all of it, so copy changes are not read to cover new code.
- Chat: a long conversation no longer loses its end on a slow machine, and a jump to one of your messages settles where it should. Alt+Up from the end of a conversation goes to your last message.
- Release: the installers are named `Agent-World-<version>-<arch>`, with hyphens, so the file on GitHub, the one a build makes and the ones the docs name are the same.

### Security

- `dompurify`, `katex`, `lodash-es` and `source-map-js` are held to their patched versions, including the copies that monaco, mermaid and vite bring in.
- The CI workflow's token can only read the repository.

## [0.1.0] - 2026-10-16

The first public release.

### Added

- A pixel-art IT office where each project is a floor and each agent is a character with its own git worktree and a real, interactive Claude Code or Antigravity (`agy`) session that the app owns. What an agent is doing (thinking, running, waiting for you, asleep) shows at a glance.
- For each agent: a chat built from the saved conversation (tool cards, pictures, queued messages, rewind, `/btw` side questions, history search), the real terminal, a code and diff view, a Tools tab, and a Preview tab for the dev servers and pages an agent starts: local servers, local html files and sites on the internet, which it asks about once.
- Permission requests, plans, questions and folder trust from the agents are answered in the office or the chat.
- Hiring agents from roles, groups, clones, hand-offs for review, and subagents shown as interns.
- A shared library of skills, instructions and prompts, and a playbook that says when an agent should reach for each of them. The rulebook is given to the agent, which decides what applies; what it read and passed over is shown.
- Workflows, with checks, an audit and a run track, a todo board the agents and you share, and usage limits shown as the power plant.
- Installers for macOS (Apple silicon and Intel), and update checks against the project's GitHub releases (or an address set in Settings).

### Notes

- The macOS build is signed ad hoc, so the first launch needs approval: see [INSTALL.md](INSTALL.md).
- Not affiliated with Anthropic or Google: see [NOTICE.md](NOTICE.md).

[Unreleased]: ../../compare/v0.6.0...HEAD
[0.6.0]: ../../compare/v0.5.1...v0.6.0
[0.5.1]: ../../compare/v0.5.0...v0.5.1
[0.5.0]: ../../compare/v0.4.0...v0.5.0
[0.4.0]: ../../compare/v0.3.1...v0.4.0
[0.3.1]: ../../compare/v0.3.0...v0.3.1
[0.3.0]: ../../compare/v0.2.7...v0.3.0
[0.2.7]: ../../compare/v0.2.6...v0.2.7
[0.2.6]: ../../compare/v0.2.5...v0.2.6
[0.2.5]: ../../compare/v0.2.4...v0.2.5
[0.2.4]: ../../compare/v0.2.3...v0.2.4
[0.2.3]: ../../compare/v0.2.2...v0.2.3
[0.2.2]: ../../compare/v0.2.1...v0.2.2
[0.2.1]: ../../compare/v0.2.0...v0.2.1
[0.2.0]: ../../compare/v0.1.2...v0.2.0
[0.1.2]: ../../compare/v0.1.1...v0.1.2
[0.1.1]: ../../compare/v0.1.0...v0.1.1
[0.1.0]: ../../releases/tag/v0.1.0
