import { createTheme, type Theme } from '@mui/material/styles';

export type ThemeName = 'original' | 'noir' | 'classic';

interface ThemeColours {
  label: string;
  primary: string;
  secondary: string;
  /** Page background, nav bar and title overlay colour. */
  background: string;
  /** Contrasting accent used for icons on the nav bar. */
  accent: string;
}

export const themeColours: Record<ThemeName, ThemeColours> = {
  original: {
    label: 'Original',
    primary: '#FF7A45',
    secondary: '#2f1077',
    background: '#120131',
    accent: '#FF7A45',
  },
  noir: {
    label: 'Noir',
    primary: '#1c1c1c',
    secondary: '#4a4a4a',
    background: '#000000',
    accent: '#bdbdbd',
  },
  classic: {
    label: 'Classic',
    primary: '#1f2a5c',
    secondary: '#141c40',
    background: '#0a0f26',
    accent: '#9fb3e0',
  },
};

export const themeNames = Object.keys(themeColours) as ThemeName[];

declare module '@mui/material/styles' {
  interface Palette {
    nav: { background: string; accent: string };
  }
  interface PaletteOptions {
    nav?: { background: string; accent: string };
  }
}

const headingFont = '"Bebas Neue", "Comic Sans MS", sans-serif';

export const createAppTheme = (name: ThemeName): Theme => {
  const c = themeColours[name];

  return createTheme({
    palette: {
      primary: { main: c.primary },
      secondary: { main: c.secondary },
      background: { default: c.background },
      nav: { background: c.background, accent: c.accent },
    },

    shape: {
      borderRadius: 16,
    },

    typography: {
      h1: { fontWeight: 700, fontFamily: headingFont },
      h2: { fontWeight: 700, fontFamily: headingFont },
      h3: { fontWeight: 700, fontFamily: headingFont },
      h4: { fontWeight: 700, fontFamily: headingFont },
      button: { textTransform: 'none', fontWeight: 600 },
    },

    components: {
      // MUI's scroll lock pads <body> by the scrollbar width when a menu opens,
      // but html (not body) is the scroller here, so the page visibly shifts.
      MuiMenu: {
        defaultProps: {
          disableScrollLock: true,
        },
      },

      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 20,
            backgroundColor: c.secondary,
            color: '#fff',
            padding: '10px 20px',
            boxShadow: '4px 4px 0px #000',
            border: '2px solid #000',
            transition: 'all 0.1s ease',

            '&:hover': {
              boxShadow: '2px 2px 0px #000',
              transform: 'translate(2px,2px)',
            },
          },
        },
      },

      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 20,
            border: '2px solid black',
            boxShadow: '6px 6px 0px black',
          },
        },
      },

      MuiPaper: {
        styleOverrides: {
          root: {
            borderRadius: 20,
          },
        },
      },
    },
  });
};
