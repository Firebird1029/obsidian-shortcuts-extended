# Shortcuts Extended for Obsidian

Adds two line-precise selection shortcuts to Obsidian, matching the behavior in
Visual Studio Code / Notion:

- **Option+Shift+Up** (`⌥⇧↑`) — select from the cursor to the **start of the current line**
- **Option+Shift+Down** (`⌥⇧↓`) — select from the cursor to the **end of the current line**

By default Obsidian extends the selection to the line *above / below*. This
plugin makes those keys stop at the current line's edges instead. The same
actions are available from the command palette as *Select to start of line* and
*Select to end of line*, and can be rebound under **Settings → Hotkeys**.

"Start of line" means column 0 (it selects through any indentation and list
markers like `-`). Multiple cursors are supported.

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
