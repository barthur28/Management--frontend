import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider = ({ children }) => {
  const [themeMode, setThemeMode] = useState(localStorage.getItem('themeMode') || 'system');
  const [primaryColor, setPrimaryColor] = useState(localStorage.getItem('primaryColor') || '#006B3F'); // Ghana Green default
  const [accentColor, setAccentColor] = useState(localStorage.getItem('accentColor') || '#FCD116');   // Ghana Gold default

  useEffect(() => {
    const root = document.documentElement;
    // Handle Dark Mode
    if (themeMode === 'dark' || (themeMode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      root.classList.add('dark-theme');
      root.classList.remove('light-theme');
    } else {
      root.classList.add('light-theme');
      root.classList.remove('dark-theme');
    }

    // Apply custom dynamic colors
    root.style.setProperty('--primary-color', primaryColor);
    root.style.setProperty('--accent-color', accentColor);
    root.style.setProperty('--primary-hover', `${primaryColor}ee`);

    localStorage.setItem('themeMode', themeMode);
    localStorage.setItem('primaryColor', primaryColor);
    localStorage.setItem('accentColor', accentColor);

  }, [themeMode, primaryColor, accentColor]);

  return (
    <ThemeContext.Provider value={{ themeMode, setThemeMode, primaryColor, setPrimaryColor, accentColor, setAccentColor }}>
      {children}
    </ThemeContext.Provider>
  );
};
