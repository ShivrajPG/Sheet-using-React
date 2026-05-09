import React from 'react';
import { Cell } from './Cell';
import { indexToColumn, MAX_COLS, MAX_ROWS } from '../utils/formula';
import { useSpreadsheetStore } from '../store/spreadsheetStore';

export const Grid: React.FC = () => {
  const { undo, redo, historyIndex, history } = useSpreadsheetStore();
  
  const columns = Array.from({ length: MAX_COLS }, (_, i) => indexToColumn(i));
  const rows = Array.from({ length: MAX_ROWS }, (_, i) => i + 1);

  return (
    <div className="spreadsheet-container">
      <div className="toolbar">
        <button 
          onClick={undo} 
          disabled={historyIndex === 0}
          className="btn"
        >
          Undo
        </button>
        <button 
          onClick={redo} 
          disabled={historyIndex === history.length - 1}
          className="btn"
        >
          Redo
        </button>
      </div>
      
      <div className="grid-container">
        {/* Top-left corner */}
        <div className="header-cell corner"></div>

        {/* Column Headers */}
        {columns.map(col => (
          <div key={col} className="header-cell column-header">
            {col}
          </div>
        ))}

        {/* Rows */}
        {rows.map(row => (
          <React.Fragment key={row}>
            {/* Row Header */}
            <div className="header-cell row-header">{row}</div>
            
            {/* Cells */}
            {columns.map(col => {
              const id = `${col}${row}`;
              return <Cell key={id} id={id} />;
            })}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};
