import { Grid } from './components/Grid';
import './index.css';

function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>React Spreadsheet</h1>
      </header>
      <main className="app-main">
        <Grid />
      </main>
    </div>
  );
}

export default App;
