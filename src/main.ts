import { Editor, Plugin } from "obsidian";
import { keymap } from "@codemirror/view";
import { Prec } from "@codemirror/state";

type LineEdge = "start" | "end";

export default class ShortcutsExtendedPlugin extends Plugin {
	onload() {
		// Command-palette entries with default hotkeys. These are discoverable
		// and rebindable in Settings -> Hotkeys.
		this.addCommand({
			id: "select-to-line-start",
			name: "Select to start of line",
			hotkeys: [{ modifiers: ["Alt", "Shift"], key: "ArrowUp" }],
			editorCallback: (editor) => this.selectToLineEdge(editor, "start"),
		});
		this.addCommand({
			id: "select-to-line-end",
			name: "Select to end of line",
			hotkeys: [{ modifiers: ["Alt", "Shift"], key: "ArrowDown" }],
			editorCallback: (editor) => this.selectToLineEdge(editor, "end"),
		});
		// No default hotkey: Option+Up is handled by the editor keymap below so
		// that it can fall through to Obsidian's normal behavior outside lists.
		this.addCommand({
			id: "move-to-line-start",
			name: "Move cursor to start of line (skipping list markers)",
			editorCallback: (editor) => this.moveToLineStart(editor, false),
		});

		// High-priority editor keymap. CodeMirror handles Option+Shift+Up/Down
		// by default (extending the selection to the line above/below); binding
		// these keys at the highest precedence and returning `true` reliably
		// overrides that and stops the selection at the current line's edges.
		//
		// Option+Up is only taken over when a cursor sits on a list line;
		// everywhere else it returns `false` so the default behavior runs.
		this.registerEditorExtension(
			Prec.highest(
				keymap.of([
					{ key: "Alt-Shift-ArrowUp", run: () => this.runOnActiveEditor("start") },
					{ key: "Alt-Shift-ArrowDown", run: () => this.runOnActiveEditor("end") },
					{
						key: "Alt-ArrowUp",
						run: () => {
							const editor = this.app.workspace.activeEditor?.editor;
							return editor ? this.moveToLineStart(editor, true) : false;
						},
					},
				])
			)
		);
	}

	private runOnActiveEditor(edge: LineEdge): boolean {
		const editor = this.app.workspace.activeEditor?.editor;
		if (!editor) return false; // nothing focused -> let the default happen
		this.selectToLineEdge(editor, edge);
		return true; // handled -> suppress the default vertical selection
	}

	// Move the head of every selection to the start or end of its own line,
	// keeping each anchor fixed. Works with multiple cursors.
	//
	// For "start", the head lands at the first character of the line's actual
	// content, i.e. just after any list marker ("- ", "37. ", "- [ ] "), so the
	// marker isn't included in the selection. Pressing again from the content
	// start falls back to column 0, letting the marker be selected if wanted.
	private selectToLineEdge(editor: Editor, edge: LineEdge): void {
		const selections = editor.listSelections().map((sel) => {
			const line = sel.head.line;
			const text = editor.getLine(line);
			const ch = edge === "end" ? text.length : this.lineStartTarget(text, sel.head.ch);
			return { anchor: sel.anchor, head: { line, ch } };
		});
		editor.setSelections(selections);
	}

	// Move every cursor (collapsing any selection) to the start of its line's
	// content, just after the list marker; pressing again from there goes to
	// column 0. Works with multiple cursors.
	//
	// With `onlyInLists`, nothing happens (returns false) unless at least one
	// cursor is on a list line and not already at column 0, so plain lines and
	// repeated presses at column 0 keep Obsidian's default Option+Up behavior.
	private moveToLineStart(editor: Editor, onlyInLists: boolean): boolean {
		const selections = editor.listSelections();
		if (onlyInLists) {
			const onListLine = selections.some(
				(sel) => sel.head.ch > 0 && this.lineContentStart(editor.getLine(sel.head.line)) > 0
			);
			if (!onListLine) return false;
		}
		editor.setSelections(
			selections.map((sel) => {
				const line = sel.head.line;
				const head = { line, ch: this.lineStartTarget(editor.getLine(line), sel.head.ch) };
				return { anchor: head, head };
			})
		);
		return true;
	}

	// "Smart" line start for a cursor at column `ch`: the start of the line's
	// content if the cursor is past it, otherwise column 0.
	private lineStartTarget(text: string, ch: number): number {
		const contentStart = this.lineContentStart(text);
		return ch > contentStart ? contentStart : 0;
	}

	// Column where the line's text begins, i.e. just past any leading
	// indentation and list marker. Recognizes bullets ("- ", "* ", "+ "),
	// numbered lists ("37. ", "1) ") and checklists ("- [ ] ", "- [x] ").
	// Returns 0 when the line has no such marker.
	private lineContentStart(text: string): number {
		const marker = /^\s*(?:[-*+](?:\s+\[[ xX]\])?|\d+[.)])\s+/.exec(text);
		return marker ? marker[0].length : 0;
	}
}
