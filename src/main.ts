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

		// High-priority editor keymap. CodeMirror handles Option+Shift+Up/Down
		// by default (extending the selection to the line above/below); binding
		// these keys at the highest precedence and returning `true` reliably
		// overrides that and stops the selection at the current line's edges.
		this.registerEditorExtension(
			Prec.highest(
				keymap.of([
					{ key: "Alt-Shift-ArrowUp", run: () => this.runOnActiveEditor("start") },
					{ key: "Alt-Shift-ArrowDown", run: () => this.runOnActiveEditor("end") },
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
			let ch: number;
			if (edge === "end") {
				ch = text.length;
			} else {
				const contentStart = this.lineContentStart(text);
				ch = sel.head.ch > contentStart ? contentStart : 0;
			}
			return { anchor: sel.anchor, head: { line, ch } };
		});
		editor.setSelections(selections);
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
