"use client";

import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { Suspense, type JSX } from "react";
import { Toaster } from "react-hot-toast";
import NProgress from "@components/nprogress";

const muiTheme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#bda699",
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
        {children}
        <Suspense fallback={null}>
          <NProgress />
        </Suspense>
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
