import React, { useState } from 'react';
import * as ScrollArea from '@radix-ui/react-scroll-area';
import { clsx } from 'clsx';

export const DataTable = ({
  headers = [], // [{ key: 'name', label: 'Name', sortable: true, render: (val, row) => ... }]
  data = [],
  onRowClick = null,
  maxHeight = '400px',
  className = ''
}) => {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  const handleSort = (key, sortable) => {
    if (!sortable) return;
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const sortedData = React.useMemo(() => {
    if (!sortConfig.key) return data;
    const sorted = [...data].sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];
      
      if (typeof aVal === 'string') {
        return sortConfig.direction === 'asc' 
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }
      
      return sortConfig.direction === 'asc' ? aVal - bVal : bVal - aVal;
    });
    return sorted;
  }, [data, sortConfig]);

  return (
    <ScrollArea.Root className={clsx("w-full overflow-hidden border border-[var(--color-border)] rounded-[var(--radius-lg)] bg-[var(--color-bg-surface)]", className)}>
      <ScrollArea.Viewport className="w-full" style={{ maxHeight }}>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[var(--color-bg-elevated)] border-b border-[var(--color-border-strong)] sticky top-0 z-10">
              {headers.map((h) => (
                <th
                  key={h.key}
                  onClick={() => handleSort(h.key, h.sortable)}
                  className={clsx(
                    "p-4 text-xs font-mono font-bold text-[var(--color-text-secondary)] uppercase tracking-wider select-none",
                    h.sortable && "cursor-pointer hover:text-[var(--color-text-primary)] transition-colors"
                  )}
                >
                  <div className="flex items-center gap-1">
                    {h.label}
                    {h.sortable && sortConfig.key === h.key && (
                      <span>{sortConfig.direction === 'asc' ? '▲' : '▼'}</span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedData.length === 0 ? (
              <tr>
                <td colSpan={headers.length} className="p-8 text-center text-sm font-mono text-[var(--color-text-muted)]">
                  No records found.
                </td>
              </tr>
            ) : (
              sortedData.map((row, idx) => (
                <tr
                  key={row.id || row.uid || idx}
                  onClick={() => onRowClick && onRowClick(row)}
                  className={clsx(
                    "border-b border-[var(--color-border)] transition-colors text-sm hover:bg-[rgba(255,255,255,0.02)]",
                    onRowClick && "cursor-pointer"
                  )}
                >
                  {headers.map((h) => (
                    <td key={h.key} className="p-4 text-[var(--color-text-primary)] align-middle">
                      {h.render ? h.render(row[h.key], row) : row[h.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </ScrollArea.Viewport>
      <ScrollArea.Scrollbar
        className="flex select-none touch-none p-0.5 bg-[rgba(0,0,0,0.1)] transition-colors duration-150 ease-out hover:bg-[rgba(0,0,0,0.2)] data-[orientation=vertical]:w-2.5 data-[orientation=horizontal]:flex-col data-[orientation=horizontal]:h-2.5"
        orientation="vertical"
      >
        <ScrollArea.Thumb className="flex-1 bg-[var(--color-text-muted)] rounded-[var(--radius-pill)] relative before:content-[''] before:absolute before:top-1/2 before:left-1/2 before:-translate-x-1/2 before:-translate-y-1/2 before:w-full before:h-full before:min-w-[44px] before:min-h-[44px]" />
      </ScrollArea.Scrollbar>
    </ScrollArea.Root>
  );
};

export default DataTable;
