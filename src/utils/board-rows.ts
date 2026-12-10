import { parse as parseYaml } from "yaml";

/**
 * Validate and normalize a parsed `board_rows` value into trimmed, non-empty rows.
 * Returns `null` when the value is not a 2D array of strings.
 */
export function normalizeBoardRows(value: unknown): string[][] | null {
	if (
		!Array.isArray(value) ||
		!value.every((row) => Array.isArray(row) && row.every((name) => typeof name === "string"))
	) {
		return null;
	}
	return (value as string[][])
		.map((row) => row.map((name) => name.trim()).filter(Boolean))
		.filter((row) => row.length > 0);
}

/**
 * Parse a `boardRows` CLI value (`JSON` or inline `YAML` 2D array).
 * Returns `undefined` when empty (`""` or `"[]"`) to clear, or `null` when invalid.
 */
export function parseBoardRowsInput(raw: string): string[][] | undefined | null {
	const trimmed = raw.trim();
	if (!trimmed) return undefined;
	let parsed: unknown;
	try {
		parsed = parseYaml(trimmed);
	} catch {
		return null;
	}
	if (Array.isArray(parsed) && parsed.length === 0) return undefined;
	const rows = normalizeBoardRows(parsed);
	if (!rows || rows.length === 0) return null;
	return rows;
}

/**
 * Split board status columns into rows according to the `board_rows` config.
 *
 * - Without `boardRows` every status stays in one row (the default board).
 * - Each configured row keeps the statuses it names, in its own order (names match case-insensitively).
 * - Names that are not among `statuses` (unknown, or hidden empty columns) are skipped.
 * - Statuses that no row names go into one extra row at the end, so no column is lost.
 */
export function arrangeBoardRows(statuses: string[], boardRows?: string[][]): string[][] {
	if (!boardRows || boardRows.length === 0) return [statuses];
	const remaining = [...statuses];
	const key = (value: string) => value.trim().toLowerCase();
	const rows: string[][] = [];
	for (const row of boardRows) {
		const placed: string[] = [];
		for (const name of row) {
			const index = remaining.findIndex((status) => key(status) === key(name));
			if (index >= 0) placed.push(...remaining.splice(index, 1));
		}
		if (placed.length > 0) rows.push(placed);
	}
	if (remaining.length > 0) rows.push(remaining);
	return rows.length > 0 ? rows : [statuses];
}
