export const CELL_REGEX = /\b[A-J](10|[1-9])\b/g;
export const MAX_ROWS = 10;
export const MAX_COLS = 10;

export const indexToColumn = (idx: number) => String.fromCharCode(65 + idx);

export interface CellData {
  id: string;
  value: string;
  computed: string;
  error: string | null;
}

export type GridData = Record<string, CellData>;

export const getDependencies = (value: string): string[] => {
  if (!value.startsWith('=')) return [];
  const matches = value.toUpperCase().match(CELL_REGEX);
  return matches ? Array.from(new Set(matches)) : [];
};

export const evaluateExpression = (expr: string, getCellValue: (id: string) => string): { computed: string, error: string | null } => {
  let toEval = expr.toUpperCase();
  const deps = getDependencies(expr);
  
  for (const dep of deps) {
    let val = getCellValue(dep);
    if (val === '' || val === null) val = '0';
    if (isNaN(Number(val))) {
      // If it's an error string, propagate it
      return { computed: val, error: val };
    }
    toEval = toEval.replace(new RegExp(`\\b${dep}\\b`, 'g'), val);
  }

  // Sanitize to prevent arbitrary code execution
  if (!/^[0-9\+\-\*\/\.\(\)\s]+$/.test(toEval)) {
    return { computed: '#ERROR!', error: '#ERROR!' };
  }

  try {
    const result = new Function(`return ${toEval}`)();
    if (!Number.isFinite(result)) {
      return { computed: '#ERROR!', error: '#ERROR!' };
    }
    return { computed: String(result), error: null };
  } catch (e) {
    return { computed: '#ERROR!', error: '#ERROR!' };
  }
};

// Topological sort and cycle detection to evaluate grid
export const computeGrid = (grid: GridData): GridData => {
  const newGrid = { ...grid };
  const graph: Record<string, string[]> = {};
  
  // Build graph
  for (const id in grid) {
    graph[id] = getDependencies(grid[id].value);
  }

  const visited = new Set<string>();
  const visiting = new Set<string>();
  const order: string[] = [];
  const circular = new Set<string>();

  const dfs = (node: string) => {
    if (circular.has(node)) return;
    if (visiting.has(node)) {
      // Cycle detected
      const cycleNodes = Array.from(visiting);
      const cycleStartIdx = cycleNodes.indexOf(node);
      for (let i = cycleStartIdx; i < cycleNodes.length; i++) {
        circular.add(cycleNodes[i]);
      }
      circular.add(node);
      return;
    }
    if (visited.has(node)) return;

    visiting.add(node);
    const deps = graph[node] || [];
    for (const dep of deps) {
      // Only process valid grid references
      if (grid[dep]) {
        dfs(dep);
      }
    }
    visiting.delete(node);
    visited.add(node);
    order.push(node);
  };

  // Run DFS
  for (const id in grid) {
    if (!visited.has(id)) {
      dfs(id);
    }
  }

  const getCellValue = (id: string) => {
    const cell = newGrid[id];
    if (!cell) return '0';
    if (cell.error) return cell.error;
    return cell.computed || '0';
  };

  // Evaluate in topological order
  for (const id of order) {
    const cell = grid[id];
    if (circular.has(id)) {
      newGrid[id] = { ...cell, computed: '#CIRCULAR!', error: '#CIRCULAR!' };
      continue;
    }

    if (!cell.value.startsWith('=')) {
      // Plain value
      const val = cell.value;
      if (!isNaN(Number(val)) && val.trim() !== '') {
        newGrid[id] = { ...cell, computed: String(Number(val)), error: null };
      } else {
        newGrid[id] = { ...cell, computed: val, error: null };
      }
    } else {
      // Formula
      const expr = cell.value.substring(1); // remove =
      const { computed, error } = evaluateExpression(expr, getCellValue);
      newGrid[id] = { ...cell, computed, error };
    }
  }

  // Any remaining unvisited nodes with cycles
  for (const id in grid) {
    if (circular.has(id) && !order.includes(id)) {
      newGrid[id] = { ...grid[id], computed: '#CIRCULAR!', error: '#CIRCULAR!' };
    }
  }

  return newGrid;
};
