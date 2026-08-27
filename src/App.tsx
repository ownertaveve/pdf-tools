import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from './app/providers/ThemeProvider';
import { Layout } from './components/layout/Layout';
import { AppRouter } from './app/router/AppRouter';

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Layout>
          <AppRouter />
        </Layout>
      </BrowserRouter>
    </ThemeProvider>
  );
};
export default App;
