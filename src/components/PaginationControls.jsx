import React from 'react';

function PaginationControls({
  currentPage,
  totalItems,
  pageSize = 8,
  onPageChange,
  itemLabel = 'items',
}) {
  const totalPages = Math.ceil(totalItems / pageSize);
  if (totalPages <= 1) return null;

  const startIdx = (currentPage - 1) * pageSize + 1;
  const endIdx = Math.min(currentPage * pageSize, totalItems);

  // Build compact page sequence (e.g., 1, 2, 3, 4 ... Last)
  const pages = [];
  if (totalPages <= 5) {
    for (let i = 1; i <= totalPages; i += 1) pages.push(i);
  } else if (currentPage <= 3) {
    pages.push(1, 2, 3, 4, 'ellipsis', totalPages);
  } else if (currentPage >= totalPages - 2) {
    pages.push(1, 'ellipsis', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
  } else {
    pages.push(1, 'ellipsis', currentPage - 1, currentPage, currentPage + 1, 'ellipsis', totalPages);
  }

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '0.75rem',
        marginTop: '1rem',
        paddingTop: '0.85rem',
        borderTop: '1px solid var(--border-subtle)',
      }}
    >
      <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
        Showing <strong style={{ color: 'var(--text-primary)' }}>{startIdx}–{endIdx}</strong> of{' '}
        <strong style={{ color: 'var(--text-primary)' }}>{totalItems}</strong> {itemLabel}
      </span>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
        <button
          type="button"
          className="btn-ghost"
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          style={{
            padding: '0.35rem 0.65rem',
            fontSize: '0.76rem',
            opacity: currentPage === 1 ? 0.45 : 1,
            cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
          }}
        >
          ← Prev
        </button>

        {pages.map((p, idx) =>
          p === 'ellipsis' ? (
            <span
              key={`ellipsis-${idx}`}
              style={{
                padding: '0 0.3rem',
                fontSize: '0.78rem',
                color: 'var(--text-secondary)',
              }}
            >
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              className={currentPage === p ? 'btn-gold' : 'btn-ghost'}
              onClick={() => onPageChange(p)}
              style={{
                padding: '0.35rem 0.68rem',
                fontSize: '0.76rem',
                minWidth: '32px',
              }}
            >
              {p === totalPages && totalPages > 5 ? `Last (${p})` : p}
            </button>
          )
        )}

        <button
          type="button"
          className="btn-ghost"
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          style={{
            padding: '0.35rem 0.65rem',
            fontSize: '0.76rem',
            opacity: currentPage === totalPages ? 0.45 : 1,
            cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
          }}
        >
          Next →
        </button>
      </div>
    </div>
  );
}

export default PaginationControls;