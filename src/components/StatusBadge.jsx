import React, { memo } from 'react';

export const StatusBadge = memo(function StatusBadge({ status }) {
  const normalized = status || 'Pending';
  let variantClass = 'badge-active';

  if (normalized === 'Solved') {
    variantClass = 'badge-solved';
  } else if (normalized === 'Reopened') {
    variantClass = 'badge-urgent';
  }

  return <span className={`badge ${variantClass}`}>{normalized}</span>;
});

export default StatusBadge;