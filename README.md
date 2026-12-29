# Hermthropic

A calm, Claude-inspired look and layout for Hermes Desktop.

Unofficial. Not affiliated with, endorsed by or sponsored by Anthropic or Nous Research. It contains no Anthropic fonts, icons or code.

![New chat](docs/new-chat-dark.png)

| Project page | Chat, light mode |
| --- | --- |
| ![Project page](docs/project-dark.png) | ![Chat in light mode](docs/chat-light.png) |

## What you get

- A flat, neutral palette for light and dark mode, with serif replies and titles.
- A short sidebar. Anything it doesn't list, including pages from other plugins, folds under **More**.
- A **Projects** page, and a page for each project with its own message box, chats, instructions and files. Ctrl-click opens a project in its own tab.
- **Notes**: a notepad for each project. It sits on the project's page, and the title bar button (or Ctrl+Shift+E) keeps it open beside that project's chats. Chats outside a project share a general one. It saves as you type.
- A greeting on new chats. Add your name in Settings > Plugins > Hermthropic.

## Install

```bash
hermes plugins install nevermore131315/hermthropic --enable
```

Then switch it on in Hermes Desktop under **Capabilities > Plugins**. It selects its own theme the first time it runs. To go back, switch it off there.

**Use the classic layout for the full look.** In Hermes' redesigned layout you get the palette and the Projects page only.

**In the browser, or with Hermes on another computer:** both work (the browser was tested in Chrome on Linux). Your file manager can't reach those folders, so **Open** on a project lists its files instead, and clicking one downloads it.

Needs Hermes 1.0.3 or newer. Built and tested on Linux with Hermes 1.1.0; macOS and Windows are untested.

## What it touches

- It restyles Hermes' own sidebar, tabs, message box and chat with CSS that targets the app's internal markup. A Hermes update can break parts of the look.
- It handles clicks on its own Search and More rows, and on the project name it adds to a chat's tab.
- On a project page, **Instructions** reads and writes that project's instruction file (such as `AGENTS.md`), and **Attach**, **Add folder** and **Files** use Hermes' file picker and folder opener. In the browser, or when Hermes runs on another computer, the plugin shows its own folder window, which can also make a new folder, and reads and saves through your Hermes server.
- **Notes** are plain text files on the computer Hermes runs on: `~/.hermes/notepad-<project id>.md` for each project, and `~/.hermes/notepad.md` for chats outside a project. The plugin never adds them to a chat, but an agent that can read your files can open those files. Text that hasn't been saved yet is kept in the plugin's own storage until it has.
- It creates, edits and archives Hermes projects, and starts chats in them, only when you ask it to.
- Pins, sort order and your name stay in the plugin's own storage. It talks only to your Hermes server.

## Works well with

[Emoji Shortcodes](https://github.com/nevermore131315/emoji-shortcodes), for `:skull:` in the message box.

## Development

The plugin is one file, `desktop/plugin.js`. After changing anything in `fonts/`, run `node tools/embed-fonts.mjs`.

## Licence

MIT. The bundled font and icons have their own licences, listed in [THIRD_PARTY.md](THIRD_PARTY.md).
