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