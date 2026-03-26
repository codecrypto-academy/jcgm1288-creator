'use client';
import createCache from '@emotion/cache';
import { useServerInsertedHTML } from 'next/navigation';
import { CacheProvider } from '@emotion/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import useMediaQuery from '@mui/material/useMediaQuery';
import { GlobalStyles, Box } from '@mui/material';
import React, { createContext, useState, useMemo } from 'react';

export const ThemeModeContext = createContext({ toggleColorMode: () => {}, mode: 'light' });

export default function ThemeRegistry({ children }: { children: React.ReactNode }) {
  const prefersDarkMode = useMediaQuery('(prefers-color-scheme: dark)');
  const [mode, setMode] = useState<'light' | 'dark' | 'system'>('system');

  const activeMode = mode === 'system' ? (prefersDarkMode ? 'dark' : 'light') : mode;

  const colorMode = useMemo(
    () => ({
      toggleColorMode: () => {
        setMode((prevMode) => {
          const current = prevMode === 'system' ? (prefersDarkMode ? 'dark' : 'light') : prevMode;
          return current === 'light' ? 'dark' : 'light';
        });
      },
      mode: activeMode,
    }),
    [activeMode, prefersDarkMode],
  );

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: activeMode,
        },
      }),
    [activeMode],
  );
  const [{ cache, flush }] = React.useState(() => {
    const cache = createCache({ key: 'mui' });
    cache.compat = true;
    const prevInsert = cache.insert;
    let inserted: string[] = [];
    cache.insert = (...args) => {
      const serialized = args[1];
      if (cache.inserted[serialized.name] === undefined) {
        inserted.push(serialized.name);
      }
      return prevInsert(...args);
    };
    const flush = () => {
      const prevInserted = inserted;
      inserted = [];
      return prevInserted;
    };
    return { cache, flush };
  });

  useServerInsertedHTML(() => {
    const names = flush();
    if (names.length === 0) {
      return null;
    }
    let styles = '';
    for (const name of names) {
      styles += cache.inserted[name];
    }
    return (
      <style
        key={cache.key}
        data-emotion={`${cache.key} ${names.join(' ')}`}
        dangerouslySetInnerHTML={{
          __html: styles,
        }}
      />
    );
  });

  return (
    <ThemeModeContext.Provider value={colorMode}>
      <CacheProvider value={cache}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <GlobalStyles 
            styles={{ 
              body: { 
                backgroundColor: theme.palette.background.default,
                color: theme.palette.text.primary,
              } 
            }} 
          />
          <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default', color: 'text.primary' }}>
            {children}
          </Box>
        </ThemeProvider>
      </CacheProvider>
    </ThemeModeContext.Provider>
  );
}
