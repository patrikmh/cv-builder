import { useEffect } from 'react';
import { AppLayout } from './components/layout/AppLayout';
import { useCVStore } from './store/cv-store';

function App() {
  const previewMode = useCVStore((s) => s.previewMode);

  useEffect(() => {
    if (previewMode) {
      document.body.classList.add('preview-mode');
    } else {
      document.body.classList.remove('preview-mode');
    }
  }, [previewMode]);

  return <AppLayout />;
}

export default App;
