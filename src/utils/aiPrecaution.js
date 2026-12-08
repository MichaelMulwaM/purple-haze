const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

function buildLocalSafetyPrecaution({ title = '', description = '', zone = '' }) {
  const text = `${title} ${description} ${zone}`.toLowerCase();