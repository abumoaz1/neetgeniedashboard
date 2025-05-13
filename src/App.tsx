
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Dashboard from "@/pages/Dashboard";
import Students from "@/pages/Students";
import Tests from "@/pages/Tests";
import Questions from "@/pages/Questions";
import Materials from "@/pages/Materials";
import NotFound from "./pages/NotFound";
import MainLayout from "./components/MainLayout";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={
            <MainLayout>
              <Dashboard />
            </MainLayout>
          } />
          <Route path="/students" element={
            <MainLayout>
              <Students />
            </MainLayout>
          } />
          <Route path="/tests" element={
            <MainLayout>
              <Tests />
            </MainLayout>
          } />
          <Route path="/questions" element={
            <MainLayout>
              <Questions />
            </MainLayout>
          } />
          <Route path="/materials" element={
            <MainLayout>
              <Materials />
            </MainLayout>
          } />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
