export function formatLoggedDateTime(ticket) {
  const raw =
    ticket?.createdAtIso ||
    ticket?.createdTimestamp?.toDate?.()?.toISOString?.() ||
    ticket?.createdAt;

  if (!raw) return '—';

  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) {
    return String(ticket.createdAt || '—');
  }

  const hasExplicitTime =
    Boolean(ticket?.createdAtIso) ||
    Boolean(ticket?.createdTimestamp?.toDate) ||
    /\d{1,2}:\d{2}/.test(String(raw));

  if (!hasExplicitTime) {
    return date.toLocaleDateString('en-KE', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  return date.toLocaleString('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatTicketCreator(ticket) {
  const author =
    ticket?.submittedBy ||
    ticket?.createdByName ||
    ticket?.residentName ||
    (ticket?.source === 'Visitor' ? 'Anonymous Visitor' : 'Resident');

  const sourceTag =
    ticket?.source === 'Visitor'
      ? 'Visitor'
      : ticket?.unit && ticket.unit !== 'Shared Area'
      ? ticket.unit
      : 'Portal';

  return `${author} (${sourceTag})`;
}