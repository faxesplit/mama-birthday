import { CustomCursor } from './components/CustomCursor';
import { ScenarioVersion } from './components/ScenarioVersion';

export default function App() {
  return (
    <>
      <CustomCursor />
      <main className="app-shell">
        <ScenarioVersion />
      </main>
    </>
  );
}
