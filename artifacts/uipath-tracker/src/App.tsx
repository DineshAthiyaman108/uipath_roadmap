import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { MainLayout } from "@/components/layout/main-layout";
import Dashboard from "@/pages/dashboard";
import Roadmap from "@/pages/roadmap";
import StudyLog from "@/pages/study-log";
import Notes from "@/pages/notes";
import Practice from "@/pages/practice";
import References from "@/pages/references";
import SqlTracker from "@/pages/sql-tracker";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <MainLayout>
            <Switch>
              <Route path="/" component={Dashboard} />
              <Route path="/roadmap" component={Roadmap} />
              <Route path="/study-log" component={StudyLog} />
              <Route path="/notes" component={Notes} />
              <Route path="/practice" component={Practice} />
              <Route path="/references" component={References} />
              <Route path="/sql" component={SqlTracker} />
              <Route component={NotFound} />
            </Switch>
          </MainLayout>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
