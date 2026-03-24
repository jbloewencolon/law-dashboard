import { PolicyDataProvider } from './hooks/usePolicyData';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';

function App() {
  return (
    <PolicyDataProvider>
      <Layout>
        <HomePage />
      </Layout>
    </PolicyDataProvider>
  );
}

export default App;
