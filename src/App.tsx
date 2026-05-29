
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { GanttBoard } from './components/GanttBoard';
import { AppProvider } from './context/AppContext';

function App() {
  return (
    <AppProvider>
      <div className="flex h-screen w-full bg-monday-bg overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <TopBar />
          <GanttBoard />
        </div>
      </div>
    </AppProvider>
  );
}

export default App;
