import { describe, expect, it } from "bun:test";
import { tmpdir } from "node:os";
import { Core } from "../core/backlog.ts";
import type { BacklogConfig } from "../types/index.ts";
import { arrangeBoardRows } from "../utils/board-rows.ts";

const STATUSES = ["Backlog", "To Do", "In Progress", "In Review", "Waiting", "Done"];
const ROWS = [
	["To Do", "In Progress", "Done"],
	["Backlog", "In Review", "Waiting"],
];

describe("arrangeBoardRows", () => {
	it("keeps one row without board_rows", () => {
		expect(arrangeBoardRows(STATUSES)).toEqual([STATUSES]);
		expect(arrangeBoardRows(STATUSES, [])).toEqual([STATUSES]);
	});

	it("splits columns into the configured rows and order", () => {
		expect(arrangeBoardRows(STATUSES, ROWS)).toEqual(ROWS);
	});

	it("puts statuses missing from board_rows into an extra last row", () => {
		expect(arrangeBoardRows(STATUSES, [["Done", "To Do"]])).toEqual([
			["Done", "To Do"],
			["Backlog", "In Progress", "In Review", "Waiting"],
		]);
	});

	it("skips unknown and hidden statuses and matches names case-insensitively", () => {
		const visible = ["To Do", "In Progress", "Waiting"];
		expect(
			arrangeBoardRows(visible, [["to do", "Nope", "in progress", "Done"], ["Backlog", "In Review"], ["waiting"]]),
		).toEqual([["To Do", "In Progress"], ["Waiting"]]);
	});
});

describe("board_rows config", () => {
	const fs = new Core(tmpdir()).filesystem;
	const content = `project_name: "P"\nstatuses: ["Backlog", "To Do", "In Progress", "In Review", "Waiting", "Done"]\nboard_rows: [["To Do", "In Progress", "Done"], ["Backlog", "In Review", "Waiting"]]\n`;

	it("parses board_rows", () => {
		expect(fs.parseConfig(content).boardRows).toEqual(ROWS);
	});

	it("ignores an invalid board_rows", () => {
		expect(fs.parseConfig(`project_name: "P"\nboard_rows: [To Do]\n`).boardRows).toBeUndefined();
		expect(fs.parseConfig(`project_name: "P"\nboard_rows: ["To Do"]\n`).boardRows).toBeUndefined();
	});

	it("writes board_rows back unchanged", () => {
		const parsed = fs.parseConfig(content);
		const serialize = (fs as unknown as { serializeConfig(config: BacklogConfig): string }).serializeConfig.bind(fs);
		const written = serialize(parsed);
		expect(written).toContain('board_rows: [["To Do","In Progress","Done"],["Backlog","In Review","Waiting"]]');
		expect(fs.parseConfig(written).boardRows).toEqual(ROWS);
	});
});
