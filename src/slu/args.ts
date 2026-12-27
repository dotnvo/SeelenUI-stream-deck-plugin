/**
 * Splits text into arguments at whitespace. Single or double quotes keep text together; every other character, including
 * the backslashes of Windows paths, is used as is.
 */
export function splitArgs(text: string): string[] {
	const args: string[] = [];
	let current: string | undefined;
	let quote: string | undefined;

	for (const char of text) {
		if (quote) {
			if (char === quote) {
				quote = undefined;
			} else {
				current += char;
			}
		} else if (char === '"' || char === "'") {
			quote = char;
			current ??= "";
		} else if (/\s/.test(char)) {
			if (current !== undefined) {
				args.push(current);
				current = undefined;
			}
		} else {
			current = (current ?? "") + char;
		}
	}

	if (quote) {
		throw new Error(`Missing closing quote (${quote})`);
	}
	if (current !== undefined) {
		args.push(current);
	}
	return args;
}
