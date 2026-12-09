import React, { memo } from 'react';

export const StatusBadge = memo(function StatusBadge({ status }) {
  const isSolved = status === 'Solved';
  return (
    <span className={`badge ${isSolved ? 'badge-solved' : 'badge-active'}`}>
      {status}
    </span>
  );
});

export default StatusBadge;