// client/src/App.tsx
import { Switch, Route, useLocation } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "./components/ui/toaster";
import { TooltipProvider } from "./components/ui/tooltip";
import { ThemeProvider } from "./components/theme-provider";
import { GoogleOAuthProvider } from '@react-oauth/google';


import Layout from "./components/layout";
import Login from "./pages/login";
import Dashboard from "./pages/dashboard";
import Campaigns from "./pages/campaigns";
import Creatives from "./pages/creatives";
import Budget from "./pages/budget";
import LandingPagesPage from "./pages/landingpages";
import WhatsApp from "./pages/whatsapp";
import Copy from "./pages/copy";
import Funnel from "./pages/funnel";
import Metrics from "./pages/metrics";
import Alerts from "./pages/alerts";
import Export from "./pages/export";
import Integrations from "./pages/integrations";
import NotFound from "./pages/not-found";
import { useAuthStore } from "./lib/auth";
import { useEffect } from "react";
import { FloatingMCPAgent } from "./components/mcp/FloatingMCPAgent";

// Componente ProtectedRoute
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isAuthChecked } = useAuthStore(); // ✅ Usando o novo estado
  const [, navigate] = useLocation();

  useEffect(() => {
    // A verificação agora é feita apenas uma vez no App, mas aqui reagimos ao resultado
    if (isAuthChecked && !isAuthenticated) {
      navigate('/login', { replace: true });
    }
  }, [isAuthChecked, isAuthenticated, navigate]);

  // Enquanto a verificação inicial não termina, mostramos um loader global
  if (!isAuthChecked) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Se a verificação terminou e o usuário não está autenticado, não renderiza nada
  // pois o useEffect acima já cuidou do redirecionamento.
  if (!isAuthenticated) {
    return null;
  }

  return <Layout>{children}</Layout>;
}

// Componente Router
function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/">
        <ProtectedRoute><Dashboard /></ProtectedRoute>
      </Route>
      <Route path="/dashboard">
        <ProtectedRoute><Dashboard /></ProtectedRoute>
      </Route>
      <Route path="/campaigns">
        <ProtectedRoute><Campaigns /></ProtectedRoute>
      </Route>
      <Route path="/creatives">
        <ProtectedRoute><Creatives /></ProtectedRoute>
      </Route>
      <Route path="/budget">
        <ProtectedRoute><Budget /></ProtectedRoute>
      </Route>
      <Route path="/landingpages">
        <ProtectedRoute><LandingPagesPage /></ProtectedRoute>
      </Route>
      <Route path="/whatsapp">
        <ProtectedRoute><WhatsApp /></ProtectedRoute>
      </Route>
      <Route path="/copy">
        <ProtectedRoute><Copy /></ProtectedRoute>
      </Route>
      <Route path="/funnel">
        <ProtectedRoute><Funnel /></ProtectedRoute>
      </Route>
      <Route path="/metrics">
        <ProtectedRoute><Metrics /></ProtectedRoute>
      </Route>
      <Route path="/alerts">
        <ProtectedRoute><Alerts /></ProtectedRoute>
      </Route>
      <Route path="/export">
        <ProtectedRoute><Export /></ProtectedRoute>
      </Route>
      <Route path="/integrations">
        <ProtectedRoute><Integrations /></ProtectedRoute>
      </Route>
      <Route>
        <NotFound />
      </Route>
    </Switch>
  );
}

function App() {
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const { checkAuth } = useAuthStore(); // ✅ Pegando a função checkAuth

  // ✅ CORREÇÃO: Executa a verificação de autenticação uma única vez quando o App carrega
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  if (!googleClientId) {
    console.error("VITE_GOOGLE_CLIENT_ID não está definido no arquivo .env");
  }

  return (
    <GoogleOAuthProvider clientId={googleClientId || ""}>
      <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            <Toaster />
            <Router />
            <FloatingMCPAgent />
          </TooltipProvider>
        </QueryClientProvider>
      </ThemeProvider>
    </GoogleOAuthProvider>
  );
}

export default App;
