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

	// Move the head of every selection to the start (column 0) or end of its
	// own line, keeping each anchor fixed. Works with multiple cursors.
	private selectToLineEdge(editor: Editor, edge: LineEdge): void {
		const selections = editor.listSelections().map((sel) => {
			const line = sel.head.line;
			const ch = edge === "start" ? 0 : editor.getLine(line).length;
			return { anchor: sel.anchor, head: { line, ch } };
		});
		editor.setSelections(selections);
	}
}
