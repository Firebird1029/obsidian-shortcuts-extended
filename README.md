# Shortcuts Extended for Obsidian

Adds line-precise selection and list-aware cursor shortcuts to Obsidian,
matching the behavior in Visual Studio Code / Notion:

- **Option+Shift+Up** (`⌥⇧↑`) — select from the cursor to the **start of the current line**
- **Option+Shift+Down** (`⌥⇧↓`) — select from the cursor to the **end of the current line**
- **Option+Up** (`⌥↑`) — on a list line, move the cursor to the **start of the item's text**
  (just after `-`, `1.`, `- [ ]`, etc.); press again to go to the start of the line

By default Obsidian extends the selection to the line *above / below*. This
plugin makes those keys stop at the current line's edges instead. The same
actions are available from the command palette as *Select to start of line* and
*Select to end of line*, and can be rebound under **Settings → Hotkeys**.

"Start of line" is smart about lists: on a list line the first press stops just
after the marker (`- `, `37. `, `- [ ] `), and a second press goes to column 0.
Multiple cursors are supported.

Option+Up only changes behavior on list lines. On other lines, or when the
cursor is already at column 0, Obsidian's default Option+Up runs as usual. It is
also available as the command *Move cursor to start of line (skipping list
markers)*, which has no default hotkey.

## Develop / build

```sh
npm install
npm run build      # produces main.js   (use `npm run dev` to watch + rebuild)
```

## Install into a vault

Symlink (or copy) this folder into your vault's plugins directory, then enable
**Shortcuts Extended** under *Settings → Community plugins*:

```sh
ln -s "/path/to/obsidian-shortcuts-extended" \
      "/path/to/YourVault/.obsidian/plugins/shortcuts-extended"
```

After rebuilding, reload the plugin (toggle it off/on, or reload Obsidian) to
pick up the new `main.js`.
