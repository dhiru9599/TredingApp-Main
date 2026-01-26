'use client';

import { ThemeProvider } from '@/lib/providers/ThemeProvider';
import ReactQueryProvider from '@/lib/providers/ReactQueryProvider';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { persistor, store } from '@/store';
import { Toaster } from 'sonner';
import { ConfigProvider, theme } from 'antd';

export default function AppProviders({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <Provider store={store}>
        <ReactQueryProvider>
          <PersistGate loading={null} persistor={persistor}>
            <ConfigProvider
              theme={{
                algorithm: theme.darkAlgorithm,
                token: {
                  colorPrimary: '#10b981',
                  colorSuccess: '#10b981',
                  colorWarning: '#f59e0b',
                  colorError: '#ef4444',
                  colorInfo: '#3b82f6',
                  borderRadius: 8,
                  colorBgContainer: '#1e293b',
                  colorBgElevated: '#0f172a',
                  colorBorder: '#334155',
                  colorText: '#f1f5f9',
                  colorTextSecondary: '#94a3b8',
                  colorTextTertiary: '#64748b',
                  fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                },
                components: {
                  Modal: {
                    contentBg: '#1e293b',
                    headerBg: '#1e293b',
                  },
                  Card: {
                    colorBgContainer: '#1e293b',
                  },
                  Input: {
                    colorBgContainer: '#0f172a',
                    activeBorderColor: '#10b981',
                    hoverBorderColor: '#10b981',
                  },
                  Button: {
                    primaryShadow: '0 2px 0 rgba(16, 185, 129, 0.1)',
                  },
                },
              }}
            >
              <Toaster richColors position="top-right" />
              {children}
            </ConfigProvider>
          </PersistGate>
        </ReactQueryProvider>
      </Provider>
    </ThemeProvider>
  );
}
