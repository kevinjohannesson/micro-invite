<script>
	import { enhance } from '$app/forms';

	let { form } = $props();

	// Suggested dates — edit these freely. Keep them identical to the
	// VALID_DATES list in +page.server.js so submissions are accepted.
	const dates = ['Zaterdag 27 juni', 'Zondag 5 juli', 'Zaterdag 18 juli', 'Een andere dag'];

	let selected = $state('');
	let submitting = $state(false);

	const otherChosen = $derived(selected === 'Een andere dag');

	// Background microbes: type + position/size/timing for variety.
	const microbes = [
		{ type: 'tardigrade', top: 12, left: 8, size: 120, dur: 19, delay: 0 },
		{ type: 'virus', top: 68, left: 14, size: 70, dur: 23, delay: 3 },
		{ type: 'paramecium', top: 22, left: 78, size: 130, dur: 26, delay: 1.5 },
		{ type: 'bacterium', top: 74, left: 82, size: 90, dur: 21, delay: 4 },
		{ type: 'virus', top: 44, left: 46, size: 50, dur: 28, delay: 2 },
		{ type: 'paramecium', top: 88, left: 40, size: 80, dur: 24, delay: 5 }
	];
</script>

<div class="stage">
	<!-- drifting background microbes -->
	<div class="microbes" aria-hidden="true">
		{#each microbes as m, i}
			<div
				class="drifter"
				style="top:{m.top}%; left:{m.left}%; --size:{m.size}px; --dur:{m.dur}s; --delay:{m.delay}s;"
			>
				{#if m.type === 'tardigrade'}
					<svg viewBox="0 0 100 70" class="microbe">
						<g fill="#7fe3c4">
							{#each [22, 34, 46, 58, 70] as x}
								<rect x={x} y="46" width="7" height="18" rx="3.5" fill="#5bc7a6" />
							{/each}
							<ellipse cx="52" cy="40" rx="40" ry="24" />
							<circle cx="86" cy="32" r="14" fill="#7fe3c4" />
							<circle cx="90" cy="29" r="2.6" fill="#05312a" />
							<circle cx="34" cy="34" r="3" fill="#bff6e6" opacity="0.6" />
						</g>
					</svg>
				{:else if m.type === 'virus'}
					<svg viewBox="0 0 100 100" class="microbe">
						<g stroke="#f0a6d8" stroke-width="5">
							{#each Array(12) as _, k}
								<line
									x1="50"
									y1="50"
									x2={50 + 44 * Math.cos((k * Math.PI) / 6)}
									y2={50 + 44 * Math.sin((k * Math.PI) / 6)}
								/>
								<circle
									cx={50 + 44 * Math.cos((k * Math.PI) / 6)}
									cy={50 + 44 * Math.sin((k * Math.PI) / 6)}
									r="5"
									fill="#f0a6d8"
									stroke="none"
								/>
							{/each}
						</g>
						<circle cx="50" cy="50" r="24" fill="#e873c0" />
						<circle cx="50" cy="50" r="11" fill="#ffd6f1" opacity="0.7" />
					</svg>
				{:else if m.type === 'paramecium'}
					<svg viewBox="0 0 140 80" class="microbe">
						<g stroke="#8fbaff" stroke-width="3" stroke-linecap="round">
							{#each Array(22) as _, k}
								<line
									x1={14 + k * 5.4}
									y1={k % 2 ? 14 : 66}
									x2={14 + k * 5.4}
									y2={k % 2 ? 6 : 74}
								/>
							{/each}
						</g>
						<ellipse cx="70" cy="40" rx="58" ry="26" fill="#5d8df0" />
						<ellipse cx="70" cy="40" rx="44" ry="16" fill="#86abf5" opacity="0.6" />
						<circle cx="62" cy="40" r="8" fill="#27407a" />
					</svg>
				{:else}
					<svg viewBox="0 0 140 60" class="microbe">
						<rect x="10" y="18" width="120" height="26" rx="13" fill="#f3c86b" />
						<rect x="22" y="24" width="60" height="9" rx="4.5" fill="#fbe3a8" opacity="0.7" />
						{#each [40, 75, 108] as cx}
							<circle {cx} cy="31" r="4" fill="#a9802a" />
						{/each}
					</svg>
				{/if}
			</div>
		{/each}
	</div>

	<main class="card">
		{#if form?.success}
			<div class="success">
				<div class="celebrate">🦠✨🎉</div>
				<h1>Te gek, Papa!</h1>
				<p>
					Je keuze is doorgegeven: <strong>{form.date}</strong>{#if form.note}
						<br /><span class="note-echo">"{form.note}"</span>{/if}
				</p>
				<p class="sub">Ik regel de kaartjes. Tot snel bij de kleinste dieren ter wereld! 🔬</p>
				<a class="link" href="https://www.artis.nl/nl/artis-micropia" target="_blank" rel="noreferrer">
					Bekijk Micropia →
				</a>
			</div>
		{:else}
			<p class="eyebrow">Een uitnodiging 🔬</p>
			<h1>Lieve Papa,<br />ga je mee naar <span class="accent">Micropia</span>?</h1>
			<p class="lead">
				De kleinste dieren ter wereld — bacteriën, virussen en zelfs een waterbeertje —
				wachten op ons in Artis. Het enige museum van microben ter wereld. Zullen we samen
				gaan kijken?
			</p>

			<form method="POST" use:enhance={() => {
				submitting = true;
				return async ({ update }) => {
					await update();
					submitting = false;
				};
			}}>
				<p class="prompt">Wanneer komt het jou uit?</p>
				<div class="dates">
					{#each dates as d}
						<button
							type="button"
							class="date"
							class:active={selected === d}
							onclick={() => (selected = d)}
						>
							{d}
						</button>
					{/each}
				</div>

				<input type="hidden" name="date" value={selected} />

				<label class="note">
					<span>{otherChosen ? 'Welke dag had je in gedachten?' : 'Iets erbij zeggen? (optioneel)'}</span>
					<textarea
						name="note"
						rows="2"
						placeholder={otherChosen
							? 'Bijv. "een doordeweekse ochtend werkt het best"'
							: 'Bijv. "leuk! laten we daarna ergens koffie doen"'}
					></textarea>
				</label>

				{#if form?.error}
					<p class="error">{form.error}</p>
				{/if}

				<button class="submit" type="submit" disabled={!selected || submitting}>
					{submitting ? 'Versturen…' : 'Ja, ik ga mee! 🎟️'}
				</button>
			</form>
		{/if}
	</main>
</div>

<style>
	:global(html, body) {
		margin: 0;
		background: #05080f;
	}

	.stage {
		position: relative;
		min-height: 100dvh;
		overflow: hidden;
		display: grid;
		place-items: center;
		padding: 1.5rem;
		box-sizing: border-box;
		font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
		color: #eaf2ff;
		background:
			radial-gradient(120% 90% at 50% -10%, #15294d 0%, #0a1326 45%, #05080f 100%);
	}

	/* background microbes */
	.microbes {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
	.drifter {
		position: absolute;
		width: var(--size);
		opacity: 0.28;
		filter: blur(0.3px) drop-shadow(0 0 18px rgba(120, 200, 255, 0.25));
		animation: float var(--dur) ease-in-out var(--delay) infinite;
	}
	.microbe {
		width: 100%;
		height: auto;
		display: block;
	}
	@keyframes float {
		0%, 100% { transform: translate(0, 0) rotate(-4deg); }
		33% { transform: translate(18px, -26px) rotate(6deg); }
		66% { transform: translate(-14px, 16px) rotate(-2deg); }
	}

	/* card */
	.card {
		position: relative;
		z-index: 1;
		max-width: 540px;
		width: 100%;
		background: rgba(11, 20, 40, 0.72);
		backdrop-filter: blur(14px);
		border: 1px solid rgba(127, 227, 196, 0.18);
		border-radius: 24px;
		padding: 2.4rem 2.2rem;
		box-shadow: 0 30px 80px rgba(0, 0, 0, 0.55);
	}

	.eyebrow {
		margin: 0 0 0.6rem;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		font-size: 0.72rem;
		color: #7fe3c4;
	}
	h1 {
		margin: 0 0 1rem;
		font-size: clamp(1.8rem, 5vw, 2.5rem);
		line-height: 1.12;
		font-weight: 800;
	}
	.accent {
		color: #7fe3c4;
	}
	.lead {
		margin: 0 0 1.6rem;
		color: #b9c7e0;
		line-height: 1.6;
	}

	.prompt {
		margin: 0 0 0.7rem;
		font-weight: 600;
	}
	.dates {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.6rem;
	}
	.date {
		padding: 0.85rem 0.6rem;
		border-radius: 14px;
		border: 1px solid rgba(143, 186, 255, 0.25);
		background: rgba(93, 141, 240, 0.08);
		color: #eaf2ff;
		font-size: 0.95rem;
		font-weight: 600;
		cursor: pointer;
		transition: transform 0.12s ease, background 0.15s ease, border-color 0.15s ease;
	}
	.date:hover {
		background: rgba(93, 141, 240, 0.2);
		transform: translateY(-2px);
	}
	.date.active {
		background: linear-gradient(135deg, #7fe3c4, #5bc7a6);
		border-color: #7fe3c4;
		color: #05312a;
		box-shadow: 0 8px 24px rgba(127, 227, 196, 0.3);
	}

	.note {
		display: block;
		margin: 1.2rem 0 0.4rem;
	}
	.note span {
		display: block;
		margin-bottom: 0.4rem;
		font-size: 0.85rem;
		color: #b9c7e0;
	}
	textarea {
		width: 100%;
		box-sizing: border-box;
		resize: vertical;
		padding: 0.7rem 0.8rem;
		border-radius: 12px;
		border: 1px solid rgba(143, 186, 255, 0.22);
		background: rgba(5, 8, 15, 0.5);
		color: #eaf2ff;
		font-family: inherit;
		font-size: 0.95rem;
	}
	textarea:focus {
		outline: none;
		border-color: #7fe3c4;
	}

	.error {
		margin: 0.8rem 0 0;
		color: #ff9aa8;
		font-size: 0.9rem;
	}

	.submit {
		width: 100%;
		margin-top: 1.4rem;
		padding: 1rem;
		border: none;
		border-radius: 14px;
		font-size: 1.05rem;
		font-weight: 700;
		cursor: pointer;
		color: #05312a;
		background: linear-gradient(135deg, #7fe3c4, #5bc7a6);
		box-shadow: 0 12px 30px rgba(127, 227, 196, 0.28);
		transition: transform 0.12s ease, opacity 0.15s ease;
	}
	.submit:hover:not(:disabled) {
		transform: translateY(-2px);
	}
	.submit:disabled {
		opacity: 0.45;
		cursor: not-allowed;
	}

	/* success */
	.success {
		text-align: center;
	}
	.celebrate {
		font-size: 3rem;
		animation: pop 0.6s ease;
	}
	@keyframes pop {
		0% { transform: scale(0.4); opacity: 0; }
		60% { transform: scale(1.2); }
		100% { transform: scale(1); opacity: 1; }
	}
	.success h1 {
		margin-top: 0.6rem;
	}
	.note-echo {
		color: #b9c7e0;
		font-style: italic;
	}
	.sub {
		color: #b9c7e0;
		line-height: 1.6;
	}
	.link {
		display: inline-block;
		margin-top: 0.6rem;
		color: #7fe3c4;
		font-weight: 600;
		text-decoration: none;
	}
	.link:hover {
		text-decoration: underline;
	}

	@media (max-width: 460px) {
		.dates {
			grid-template-columns: 1fr;
		}
		.card {
			padding: 1.8rem 1.4rem;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.drifter {
			animation: none;
		}
	}
</style>
