const SAFETY_TIMEOUT_MS = 3500;

export function buildLocalSafetyPrecaution(ticket = {}) {
  const text = `${ticket.title || ''} ${ticket.description || ''} ${ticket.zone || ''}`.toLowerCase();

  if (
    /leak|water|pipe|tap|sink|toilet|flood|drain|heater|plumb|burst/.test(text)
  ) {
    return 'If water is actively leaking or pooling, shut off the nearest isolation valve and keep electrical sockets or appliances away from wet flooring until a technician arrives.';
  }

  if (
    /spark|shock|outlet|socket|switch|breaker|power|wire|light|voltage|generator|outage/.test(
      text
    )
  ) {
    return 'Do not touch exposed wiring, scorched outlets, or tripped breakers repeatedly; switch off power to the affected circuit if safe and keep the area clear.';
  }

  if (/gas|smell|fume|smoke|burn|fire/.test(text)) {
    return 'Avoid open flames or electrical switches near unusual fumes or smoke, ventilate the area if safe, and alert building management or emergency services immediately.';
  }

  if (/lift|elevator|door|lock|latch|handle|window|balcony|gate|parking/.test(text)) {
    return 'Avoid forcing jammed locks, latches, or access points, and keep children and pets away from any misaligned hardware or moving equipment.';
  }

  return 'Keep the affected area clear, avoid makeshift repairs on fixtures or utilities, and wait for Purple Haze maintenance staff to inspect the issue.';
}

export async function generateTicketSafetyPrecaution(ticket = {}) {
  const localPrecaution = buildLocalSafetyPrecaution(ticket);
  const apiKey = import.meta.env?.VITE_GEMINI_API_KEY;

  if (!apiKey) {
    return localPrecaution;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SAFETY_TIMEOUT_MS);

  try {
    const prompt = [
      'Give one concise, practical resident safety precaution (max 2 sentences) before maintenance arrives.',
      `Zone: ${ticket.zone || 'Apartment / Unit (Private)'}`,
      `Urgency: ${ticket.urgency || 'Medium'}`,
      `Title: ${ticket.title || ''}`,
      `Description: ${ticket.description || ''}`,
    ].join('\n');

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    if (!response.ok) {
      return localPrecaution;
    }

    const data = await response.json();
    const generatedText =
      data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

    return generatedText || localPrecaution;
  } catch {
    return localPrecaution;
  } finally {
    clearTimeout(timer);
  }
}

export function getTicketPrecaution(ticket = {}) {
  if (ticket?.aiAdvice && String(ticket.aiAdvice).trim()) {
    return String(ticket.aiAdvice).trim();
  }
  return buildLocalSafetyPrecaution(ticket);
}