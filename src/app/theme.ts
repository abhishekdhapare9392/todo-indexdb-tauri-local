'use client';

import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    background: {
      default: '#ffffff',
      paper: '#ffffff',
    },
    text: {
      primary: '#333333',
      secondary: '#333333',
    },
    primary: {
      main: '#009688',
      light: '#009688',
      dark: '#455A64',
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          '&:hover': {
            backgroundColor: '#455A64',
          },
        },
      },
    },
    MuiLink: {
      styleOverrides: {
        root: {
          color: '#009688',
          '&:hover': {
            color: '#455A64',
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          color: '#009688',
          '&:hover': {
            backgroundColor: '#455A64',
            color: '#ffffff',
          },
        },
      },
    },
  },
});

export default theme;

