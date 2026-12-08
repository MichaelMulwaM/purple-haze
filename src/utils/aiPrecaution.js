const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

function buildLocalSafetyPrecaution({ title = '', description = '', zone = '' }) {
  const text = `${title} ${description} ${zone}`.toLowerCase();

  // High-risk systems: electricity, lifts/elevators, gas, structural/flooding
  if (
    /lift|elevator|spark|shock|wire|wiring|breaker|fuse|voltage|electrical|power out|gas|smoke|fire|flood|crack|ceiling collapse|structural/.test(
      text
    )
  ) {
    return (
      'Caution: Do not touch switches, wiring, lift doors, or stand near hazardous areas—keep a safe distance and avoid any DIY fix. ' +
      'Your ticket is logged and a Caretaker Admin will follow up with you shortly.'
    );
  }

  // Water / plumbing leaks
  if (/plumb|water|leak|pipe|sink|tap|toilet|drain|heater|shower/.test(text)) {
    return (
      'Precaution: If safe and accessible, turn off the local shut-off valve clockwise and place a towel or bucket to catch drips without forcing any pipe. ' +
      'A Caretaker Admin has received your report and will follow up to handle the repair.'
    );
  }

  // Locks, doors, windows, appliances, or general items
  return (
    'Precaution: Keep the area clear and avoid forcing stuck locks, latches, or fittings that could break further. ' +
    'Please wait for our Caretaker Admin, who will review your ticket and follow up directly.'
  );
}

export async function generateTicketSafetyPrecaution({
  title = '',
  description = '',
  zone = '',
  urgency = 'Medium',
}) {
  const fallback = buildLocalSafetyPrecaution({ title, description, zone });
  const apiKey = import.meta.env?.VITE_GEMINI_API_KEY;

  if (!apiKey) {
    return fallback;
  }

  const prompt = [
    'You are a concise residential maintenance safety assistant for Purple Haze apartments in Kileleshwa, Nairobi.',
    'Write 2 short sentences (max 45 words total) of safe, doable precautions for the resident.',
    'Rules:',
    '1. Only suggest safe, simple containment or precaution steps—never complex repairs.',
    '2. If the issue involves electricity, lifts/elevators, gas, fire, or major hazards, strictly warn the resident not to touch or attempt any fix and wait for authorized help.',
    '3. Always state that a Caretaker Admin will follow up—do not claim the issue is solved.',
    `Zone: ${zone || 'Apartment'} | Urgency: ${urgency} | Issue: ${title} | Details: ${description}`,
  ].join('\n');

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4500);

    const response = await fetch(`${GEMINI_ENDPOINT}?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 110,
        },
      }),
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      return fallback;
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return text || fallback;
  } catch {
    return fallback;
  }
}

export function getTicketPrecaution(ticket) {
  if (ticket?.aiAdvice && typeof ticket.aiAdvice === 'string') {
    return ticket.aiAdvice;
  }
  return buildLocalSafetyPrecaution({
    title: ticket?.title || '',
    description: ticket?.description || '',
    zone: ticket?.zone || '',
  });
}