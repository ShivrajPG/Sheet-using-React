import { create } from 'zustand';
import { computeGrid, MAX_COLS, MAX_ROWS, indexToColumn } from '../utils/formula';
import type { GridData } from '../utils/formula';

interface SpreadsheetState {
  grid: GridData;
  activeCell: string | null;
  history: GridData[];
  historyIndex: number;
  setCellValue: (id: string, value: string) => void;
  setActiveCell: (id: string | null) => void;
  undo: () => void;
  redo: () => void;
}

const initializeGrid = (): GridData => {
  const grid: GridData = {};
  for (let r = 1; r <= MAX_ROWS; r++) {
    for (let c = 0; c < MAX_COLS; c++) {
      const id = `${indexToColumn(c)}${r}`;
      grid[id] = { id, value: '', computed: '', error: null };
    }
  }
  return grid;
};

const initialGrid = initializeGrid();

export const useSpreadsheetStore = create<SpreadsheetState>((set) => ({
  grid: initialGrid,
  activeCell: null,
  history: [initialGrid],
  historyIndex: 0,
  
  setCellValue: (id: string, value: string) => {
    set((state) => {
      const newGrid = {
        ...state.grid,
        [id]: { ...state.grid[id], value }
      };
      
      // Compute dependencies
      const computedGrid = computeGrid(newGrid);
      
      // Update history
      const newHistory = state.history.slice(0, state.historyIndex + 1);
      newHistory.push(computedGrid);
      
      return { 
        grid: computedGrid, 
        history: newHistory,
        historyIndex: newHistory.length - 1
      };
    });
  },

  setActiveCell: (id: string | null) => {
    set({ activeCell: id });
  },

  undo: () => {
    set((state) => {
      if (state.historyIndex > 0) {
        const newIndex = state.historyIndex - 1;
        return {
          grid: state.history[newIndex],
          historyIndex: newIndex
        };
      }
      return state;
    });
  },

  redo: () => {
    set((state) => {
      if (state.historyIndex < state.history.length - 1) {
        const newIndex = state.historyIndex + 1;
        return {
          grid: state.history[newIndex],
          historyIndex: newIndex
        };
      }
      return state;
    });
  }
}));
