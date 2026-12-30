"use client";

import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { Suspense, type JSX } from "react";
import { Toaster } from "react-hot-toast";
import NProgress from "@components/nprogress";
import PageDataPreloader from "@components/PageDataPreloader";
import DownloadingPill from "@components/DownloadingPill";

// Design tokens matching the site's Tailwind palette
const BEIGE = "#bda699";
const BEIGE_INACTIVE = "#AFAA9F";
const BEIGE_ACTIVE = "#E6E2CF";
const GREY_DARK = "#0C0C0C";
const GREY_LIGHTER = "#1D1D1D";
const GREY_FOREGROUND = "#2D2D2D";
const FONT_LABOR =
  'var(--font-noto-sans), -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif';

const BORDER = "1px solid rgba(189, 166, 153, 0.2)";
const BORDER_HOVER = "1px solid rgba(189, 166, 153, 0.5)";
const TRANSITION = "color 150ms, border-color 150ms, background-color 150ms";
const FOCUS_OUTLINE = `2px solid ${BEIGE_ACTIVE}`;

const muiTheme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: BEIGE },
    background: { default: GREY_DARK, paper: GREY_DARK },
    text: { primary: BEIGE, secondary: BEIGE_INACTIVE },
    divider: "rgba(189, 166, 153, 0.2)",
  },
  typography: {
    fontFamily: FONT_LABOR,
    fontSize: 14,
    button: { textTransform: "none", fontFamily: FONT_LABOR },
  },
  shape: { borderRadius: 0 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { fontFamily: FONT_LABOR },
      },
    },

    // ---- Buttons ----
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          fontFamily: FONT_LABOR,
          fontSize: "0.875rem",
          textTransform: "none",
          padding: "8px 16px",
          color: BEIGE_INACTIVE,
          border: BORDER,
          backgroundColor: GREY_DARK,
          transition: TRANSITION,
          boxShadow: "none",
          "&:hover": {
            border: BORDER_HOVER,
            color: BEIGE,
            backgroundColor: GREY_DARK,
            boxShadow: "none",
          },
          "&:focus-visible": {
            outline: FOCUS_OUTLINE,
            outlineOffset: "2px",
          },
        },
        contained: {
          backgroundColor: GREY_DARK,
          color: BEIGE_INACTIVE,
          border: BORDER,
          boxShadow: "none",
          "&:hover": {
            backgroundColor: GREY_DARK,
            border: BORDER_HOVER,
            color: BEIGE,
            boxShadow: "none",
          },
        },
        outlined: {
          border: BORDER,
          color: BEIGE_INACTIVE,
          "&:hover": { border: BORDER_HOVER, color: BEIGE, backgroundColor: "transparent" },
        },
        text: {
          color: BEIGE_INACTIVE,
          border: "1px solid transparent",
          "&:hover": { color: BEIGE, backgroundColor: "rgba(189, 166, 153, 0.08)" },
        },
      },
    },

    // ---- Select / TextField / Autocomplete inputs ----
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          fontFamily: FONT_LABOR,
          fontSize: "0.875rem",
          color: BEIGE_INACTIVE,
          backgroundColor: GREY_DARK,
          transition: TRANSITION,
          "& .MuiOutlinedInput-notchedOutline": {
            border: BORDER,
            transition: TRANSITION,
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            border: BORDER_HOVER,
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            border: `1px solid ${BEIGE}`,
            borderWidth: "1px",
          },
          "&:hover": { color: BEIGE },
          "&.Mui-focused": { color: BEIGE },
        },
        input: {
          padding: "8px 12px",
          fontFamily: FONT_LABOR,
          fontSize: "0.875rem",
          color: BEIGE,
          "&::placeholder": { color: BEIGE_INACTIVE, opacity: 0.6 },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          fontFamily: FONT_LABOR,
          fontSize: "0.875rem",
          color: BEIGE_INACTIVE,
          "&.Mui-focused": { color: BEIGE },
          "&.MuiInputLabel-shrink": { color: BEIGE_INACTIVE },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        root: { borderRadius: 0, fontFamily: FONT_LABOR },
        icon: { color: BEIGE_INACTIVE },
        select: {
          padding: "8px 12px",
          fontSize: "0.875rem",
          fontFamily: FONT_LABOR,
          "&:focus": { backgroundColor: "transparent" },
        },
      },
    },
    MuiInputBase: {
      styleOverrides: {
        root: { fontFamily: FONT_LABOR, fontSize: "0.875rem" },
        input: { fontFamily: FONT_LABOR },
      },
    },
    MuiFormControl: {
      styleOverrides: {
        root: { fontFamily: FONT_LABOR },
      },
    },

    // ---- Dropdown menus ----
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundColor: GREY_DARK,
          backgroundImage: "none",
          border: BORDER,
          borderRadius: 0,
          color: BEIGE,
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          backgroundColor: GREY_DARK,
          border: BORDER,
          borderRadius: 0,
          marginTop: "4px",
        },
        list: { padding: "4px", backgroundColor: GREY_DARK },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          fontFamily: FONT_LABOR,
          fontSize: "0.875rem",
          color: BEIGE_INACTIVE,
          borderRadius: 0,
          padding: "8px 12px",
          transition: TRANSITION,
          "&:hover": {
            backgroundColor: "rgba(189, 166, 153, 0.08)",
            color: BEIGE,
          },
          "&.Mui-selected": {
            backgroundColor: "rgba(189, 166, 153, 0.15)",
            color: BEIGE_ACTIVE,
            "&:hover": {
              backgroundColor: "rgba(189, 166, 153, 0.2)",
            },
          },
        },
      },
    },
    MuiListItemText: {
      styleOverrides: {
        primary: {
          fontFamily: FONT_LABOR,
          fontSize: "0.875rem",
          color: "inherit",
        },
      },
    },
    MuiPopover: {
      styleOverrides: {
        paper: {
          backgroundColor: GREY_DARK,
          border: BORDER,
          borderRadius: 0,
          backgroundImage: "none",
        },
      },
    },

    // ---- Checkbox ----
    MuiCheckbox: {
      styleOverrides: {
        root: {
          color: BEIGE_INACTIVE,
          borderRadius: 0,
          padding: "4px",
          transition: TRANSITION,
          "&:hover": { color: BEIGE, backgroundColor: "transparent" },
          "&.Mui-checked": { color: BEIGE_ACTIVE },
          "&.Mui-focusVisible": {
            outline: FOCUS_OUTLINE,
            outlineOffset: "2px",
          },
        },
      },
    },
    MuiFormControlLabel: {
      styleOverrides: {
        root: { fontFamily: FONT_LABOR, color: BEIGE_INACTIVE, marginLeft: 0 },
        label: {
          fontFamily: FONT_LABOR,
          fontSize: "0.875rem",
          color: BEIGE_INACTIVE,
        },
      },
    },

    // ---- Switch ----
    MuiSwitch: {
      styleOverrides: {
        root: { padding: "8px" },
        switchBase: {
          color: BEIGE_INACTIVE,
          "&.Mui-checked": { color: BEIGE_ACTIVE },
          "&.Mui-checked + .MuiSwitch-track": {
            backgroundColor: "rgba(189, 166, 153, 0.4)",
            opacity: 1,
          },
        },
        track: {
          backgroundColor: GREY_FOREGROUND,
          border: BORDER,
          borderRadius: 0,
          opacity: 1,
        },
        thumb: { borderRadius: 0, width: 16, height: 16 },
      },
    },

    // ---- Chip ----
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          fontFamily: FONT_LABOR,
          fontSize: "0.75rem",
          backgroundColor: GREY_DARK,
          border: BORDER,
          color: BEIGE_INACTIVE,
          transition: TRANSITION,
        },
        label: { color: "inherit", fontFamily: FONT_LABOR },
        outlined: { border: BORDER, backgroundColor: "transparent" },
      },
    },

    // ---- Tooltip ----
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: GREY_DARK,
          border: BORDER,
          borderRadius: 0,
          color: BEIGE,
          fontFamily: FONT_LABOR,
          fontSize: "0.75rem",
          padding: "8px 12px",
          boxShadow: "none",
        },
        arrow: { color: GREY_DARK },
      },
    },

    // ---- Modal / Dialog / Backdrop ----
    MuiBackdrop: {
      styleOverrides: {
        root: { backgroundColor: "rgba(4, 4, 4, 0.8)" },
      },
    },
    MuiModal: {
      styleOverrides: {
        root: { fontFamily: FONT_LABOR },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundColor: GREY_DARK,
          border: BORDER,
          borderRadius: 0,
          backgroundImage: "none",
          color: BEIGE,
        },
      },
    },

    // ---- Autocomplete ----
    MuiAutocomplete: {
      styleOverrides: {
        paper: {
          backgroundColor: GREY_DARK,
          border: BORDER,
          borderRadius: 0,
          backgroundImage: "none",
        },
        listbox: {
          padding: "4px",
          "& .MuiAutocomplete-option": {
            fontFamily: FONT_LABOR,
            fontSize: "0.875rem",
            color: BEIGE_INACTIVE,
            borderRadius: 0,
            padding: "8px 12px",
            "&[aria-selected=\"true\"]": {
              backgroundColor: "rgba(189, 166, 153, 0.15)",
              color: BEIGE_ACTIVE,
            },
            "&.Mui-focused": {
              backgroundColor: "rgba(189, 166, 153, 0.08)",
              color: BEIGE,
            },
          },
        },
        tag: { borderRadius: 0 },
        clearIndicator: { color: BEIGE_INACTIVE, "&:hover": { color: BEIGE } },
        popupIndicator: { color: BEIGE_INACTIVE, "&:hover": { color: BEIGE } },
      },
    },

    // ---- Misc ----
    MuiSvgIcon: {
      styleOverrides: {
        root: { color: "inherit" },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: { borderColor: "rgba(189, 166, 153, 0.2)" },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: { backgroundColor: GREY_FOREGROUND, borderRadius: 0 },
        bar: { backgroundColor: BEIGE, borderRadius: 0 },
      },
    },
    MuiCircularProgress: {
      styleOverrides: {
        root: { color: BEIGE },
      },
    },
  },
});

export default function Providers({
  children,
}: Readonly<{ children: React.ReactNode }>): JSX.Element {
  return (
    <AppRouterCacheProvider>
      <ThemeProvider theme={muiTheme}>
        <CssBaseline />
        <Toaster />
        <PageDataPreloader />
        <DownloadingPill />
        {children}
        <Suspense fallback={null}>
          <NProgress />
        </Suspense>
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
