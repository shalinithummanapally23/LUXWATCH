import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);
const THEME_KEY = 'luxwatch_theme';

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'her' ? 'her' : 'him';
  });

  useEffect(() => {
    localStorage.setItem(THEME_KEY, theme);
    if (theme === 'her') {
      document.body.classList.remove('dark-luxury-theme');
      document.body.classList.add('rose-elegance-theme');
    } else {
      document.body.classList.remove('rose-elegance-theme');
      document.body.classList.add('dark-luxury-theme');
    }
  }, [theme]);

  const setTheme = (next) => setThemeState(next === 'her' ? 'her' : 'him');
  const toggleTheme = () => setThemeState((prev) => (prev === 'him' ? 'her' : 'him'));

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
