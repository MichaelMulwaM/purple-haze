function parseTicketDate(ticket) {
  if (!ticket) return null;

  if (typeof ticket.createdTimestamp?.toDate === 'function') {
    return ticket.createdTimestamp.toDate();
  }
  if (typeof ticket.createdTimestamp?.seconds === 'number') {
    return new Date(ticket.createdTimestamp.seconds * 1000);
  }
  if (ticket.createdAtIso) {
    const parsed = new Date(ticket.createdAtIso);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  if (ticket.createdAt && ticket.createdAt !== 'Just now') {
    const parsed = new Date(ticket.createdAt);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return null;
}

export function formatTicketTimestamp(ticket) {
  const date = parseTicketDate(ticket);

  if (!date) {
    return ticket?.createdAt && ticket.createdAt !== 'Just now'
      ? ticket.createdAt
      : 'Today';
  }

  const now = new Date();
  const isSameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  const timePart = date.toLocaleTimeString('en-KE', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  if (isSameDay) {
    return `Today, ${timePart}`;
  }

  const datePart = date.toLocaleDateString('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return `${datePart}, ${timePart}`;
}