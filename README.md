# React Spreadsheet Application

This is a generic React-based 10x10 spreadsheet grid similar to Excel. 

## Features
- **10x10 Grid**: Direct string or number entry in cells mapping column A-J and rows 1-10.
- **Formula parsing**: Evaluates formulas prefixed with `=`, such as `=A1+B2-(C1/3)`. 
- **Dependency Management**: Automatically recalculates affected cells when dependents change.
- **Circular Reference Detection**: Emits `#CIRCULAR!` error if cyclic relationships exist (e.g. `A1=B1`, `B1=A1`).
- **Error Handling**: Displays `#ERROR!` for invalid equations or mathematical errors, ensuring the app remains responsive.
- **Bonus Features**: Includes a global Undo/Redo history system.

## Stack
- React 18, Vite, Typecript
- Zustand for lightweight atomic state management allowing rapid topological evaluation.

## Setup Instructions
1. Install dependencies:
   ```bash
   npm install
   ```
2. Run development server:
   ```bash
   npm run dev
   ```
3. The app will be available on `http://localhost:5173`.
