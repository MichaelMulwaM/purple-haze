import React, { memo } from 'react';

export const UrgencyBadge = memo(function UrgencyBadge({ urgency }) {
  let variantClass = 'badge-low';
  if (urgency === 'Urgent') variantClass = 'badge-urgent';
  if (urgency === 'Medium') variantClass = 'badge-medium';

  return <span className={`badge ${variantClass}`}>{urgency}</span>;
});

export default UrgencyBadge;