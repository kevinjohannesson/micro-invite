import { env } from '$env/dynamic/private';
import { fail } from '@sveltejs/kit';

// Keep this list in sync with the buttons rendered in +page.svelte.
// (Server-side allow-list so only real choices can be submitted.)
const VALID_DATES = [
	'Zaterdag 27 juni',
	'Zondag 5 juli',
	'Zaterdag 18 juli',
	'Een andere dag'
];

export const actions = {
	default: async ({ request, fetch }) => {
		const data = await request.formData();
		const date = String(data.get('date') ?? '').trim();
		const note = String(data.get('note') ?? '').trim();

		if (!VALID_DATES.includes(date)) {
			return fail(400, { error: 'Kies eerst een dag.' });
		}

		const topic = env.NTFY_TOPIC;
		if (!topic) {
			// Misconfiguration — don't pretend it worked.
			console.error('NTFY_TOPIC is not set');
			return fail(500, { error: 'Er ging iets mis. Probeer het later nog eens.' });
		}

		// NOTE: HTTP header values must be Latin-1 (bytes 0-255), so no emoji in
		// headers like Title/Tags. Emoji live in the body (UTF-8), and ntfy turns
		// the ASCII Tags shortcodes (e.g. "microbe") into emoji icons on the title.
		const body =
			date === 'Een andere dag'
				? `\u{1F99B} Papa wil graag een andere dag${note ? `: ${note}` : ' (geen voorkeur opgegeven)'}`
				: `\u{1F99B} Papa wil naar Micropia op ${date}${note ? ` — ${note}` : ''}`;

		try {
			const res = await fetch(`https://ntfy.sh/${encodeURIComponent(topic)}`, {
				method: 'POST',
				headers: {
					Title: 'Micropia uitnodiging',
					Tags: 'microbe,tada',
					Priority: 'high'
				},
				body
			});
			if (!res.ok) throw new Error(`ntfy responded ${res.status}`);
		} catch (err) {
			console.error('ntfy notify failed', err);
			return fail(502, { error: 'De boodschap kwam niet aan. Probeer het nog eens.' });
		}

		return { success: true, date, note };
	}
};
