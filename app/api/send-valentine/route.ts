import { NextResponse } from 'next/server';

const FORMSPREE_FORM_ID = 'xlgwjkod';

export async function POST(request: Request) {
	try {
		const body = await request.json();
		const message =
			typeof body?.message === 'string' ? body.message.trim() : '';

		if (!message) {
			return NextResponse.json(
				{ error: 'Message is required' },
				{ status: 400 },
			);
		}

		// If Formspree is configured, send via Formspree (they email the form owner)
		if (FORMSPREE_FORM_ID) {
			const res = await fetch(
				`https://formspree.io/f/${FORMSPREE_FORM_ID}`,
				{
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
						Accept: 'application/json',
					},
					body: JSON.stringify({
						message,
						_subject: "Valentine's message",
						_replyto: body.email || undefined,
					}),
				},
			);

			if (!res.ok) {
				const text = await res.text();
				console.error('Formspree error:', res.status, text);
				return NextResponse.json(
					{ error: 'Failed to send message' },
					{ status: 502 },
				);
			}

			return NextResponse.json({ ok: true });
		}

		// No Formspree: suggest mailto (client will fall back)
		return NextResponse.json(
			{ error: 'Email not configured', fallback: 'mailto' },
			{ status: 503 },
		);
	} catch (e) {
		console.error('send-valentine error:', e);
		return NextResponse.json(
			{ error: 'Something went wrong' },
			{ status: 500 },
		);
	}
}
