import { createTheme } from '@mui/material'

export const C = {
  bg: '#04141C',
  card: '#0B2530',
  cardHi: '#0F2F3D',
  border: 'rgba(34,211,238,0.16)',
  text: '#E6F6F8',
  muted: '#8FB3BB',
  teal: '#14B8A6',
  cyan: '#22D3EE',
  lime: '#A3E635',
  amber: '#FBBF24',
  pink: '#F472B6',
  danger: '#FB7185',
}

export const GRAD = 'linear-gradient(135deg, #14B8A6 0%, #22D3EE 100%)'
export const HERO_GRAD = 'linear-gradient(135deg, #06303B 0%, #0B6E78 50%, #14B8A6 100%)'

export const SUBJECT_COLORS = [C.cyan, C.lime, C.amber, C.pink, '#60A5FA', '#C084FC']

export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: C.teal },
    secondary: { main: C.cyan },
    success: { main: C.lime },
    warning: { main: C.amber },
    error: { main: C.danger },
    background: { default: C.bg, paper: C.card },
    text: { primary: C.text, secondary: C.muted },
  },
  shape: { borderRadius: 16 },
  typography: {
    fontFamily: '"Plus Jakarta Sans", system-ui, -apple-system, "Segoe UI", sans-serif',
    h5: { fontWeight: 800 },
    h6: { fontWeight: 800 },
    button: { textTransform: 'none', fontWeight: 700 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          background: `radial-gradient(1000px 520px at 85% -10%, rgba(20,184,166,0.22), transparent 60%), radial-gradient(800px 480px at -10% 8%, rgba(34,211,238,0.12), transparent 60%), ${C.bg}`,
          backgroundAttachment: 'fixed',
          minHeight: '100vh',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 999 },
        contained: {
          background: GRAD,
          color: '#03181F',
          fontWeight: 800,
          boxShadow: '0 8px 24px rgba(34,211,238,0.35)',
          '&:hover': { background: 'linear-gradient(135deg, #0FA596 0%, #1CC0DD 100%)' },
          '&.Mui-disabled': {
            background: 'rgba(255,255,255,0.08)',
            color: 'rgba(255,255,255,0.3)',
            boxShadow: 'none',
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: { borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.04)' },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundImage: 'none',
          backgroundColor: C.card,
          border: `1px solid ${C.border}`,
          borderRadius: 28,
        },
      },
    },
  },
})