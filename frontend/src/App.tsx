import { QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";
import { AuthProvider } from "./auth/AuthContext";
import { GuestOnly, HomeRedirect, RequireRole } from "./auth/guards";
import { ROLES } from "./auth/roles";
import { AppShell } from "./layout/AppShell";
import { NAV } from "./layout/navigation";
import { queryClient } from "./lib/queryClient";
import { LoginPage } from "./pages/LoginPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { PlaceholderPage } from "./pages/PlaceholderPage";
import { RegisterPage } from "./pages/RegisterPage";
import { pages } from "./pages/registry";
import { ToastProvider } from "./ui/Toast";

function AppRoutes() {
  return (
      <Routes>
        <Route path="/" element={<HomeRedirect />} />

        <Route element={<GuestOnly />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {ROLES.map((role) => (
            <Route key={role} element={<RequireRole role={role} />}>
              <Route element={<AppShell />}>
                {NAV[role].map((item) => (
                    <Route
                        key={item.to}
                        path={item.to}
                        element={pages[item.to] ?? <PlaceholderPage title={item.label} />}
                    />
                ))}
              </Route>
            </Route>
        ))}

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
  );
}

export default function App() {
  return (
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <BrowserRouter>
            <AuthProvider>
              <AppRoutes />
            </AuthProvider>
          </BrowserRouter>
        </ToastProvider>
        <Analytics />
      </QueryClientProvider>
  );
}