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
