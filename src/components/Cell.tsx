import React, { useState, useEffect, useRef } from 'react';
import { useSpreadsheetStore } from '../store/spreadsheetStore';

interface CellProps {
  id: string;
}

export const Cell: React.FC<CellProps> = ({ id }) => {
  const { grid, activeCell, setCellValue, setActiveCell } = useSpreadsheetStore();
  const cell = grid[id];
  const isActive = activeCell === id;
  const [editValue, setEditValue] = useState(cell.value);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isActive) {
      setEditValue(cell.value);
      inputRef.current?.focus();
    }
  }, [isActive, cell.value]);

  const handleBlur = () => {
    if (editValue !== cell.value) {
      setCellValue(id, editValue);
    }
    setActiveCell(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      inputRef.current?.blur();
      const col = id.charAt(0);
      const row = parseInt(id.substring(1));
      if (row < 10) {
         setTimeout(() => setActiveCell(`${col}${row + 1}`), 0);
      }
    }
    if (e.key === 'Escape') {
      setEditValue(cell.value);
      setActiveCell(null);
    }
  };

  const hasError = cell.error !== null;
  const displayValue = isActive ? editValue : (cell.computed || '');
  
  let className = "cell";
  if (isActive) className += " is-active";
  if (hasError) className += " has-error";

  return (
    <div className={className} onMouseDown={() => setActiveCell(id)}>
      {isActive ? (
        <input
          ref={inputRef}
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
        />
      ) : (
        <div className="cell-content" title={displayValue}>
          {displayValue}
        </div>
      )}
    </div>
  );
};
