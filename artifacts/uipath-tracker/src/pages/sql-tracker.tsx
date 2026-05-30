import { useState } from "react";
import { useListSqlTopics, useUpdateSqlProblem, useGetSqlProgress, getListSqlTopicsQueryKey, getGetSqlProgressQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Database, Trophy, Lightbulb, ChevronDown } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

const levelColors: Record<string, { badge: string; bar: string }> = {
  Basic:        { badge: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20", bar: "hsl(142 71% 45%)" },
  Intermediate: { badge: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",  bar: "hsl(217 91% 60%)" },
  Advanced:     { badge: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20", bar: "hsl(25 95% 53%)" },
};

const difficultyColors: Record<string, string> = {
  Easy:   "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20",
  Medium: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20",
  Hard:   "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
};

export default function SqlTracker() {
  const { data: topics, isLoading: topicsLoading } = useListSqlTopics();
  const { data: sqlProgress, isLoading: progressLoading } = useGetSqlProgress();
  const updateProblem = useUpdateSqlProblem();
  const queryClient = useQueryClient();
  const [openHints, setOpenHints] = useState<Set<number>>(new Set());

  const isLoading = topicsLoading || progressLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">SQL Practice</h1>
        <div className="grid gap-4 md:grid-cols-3">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
        {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}
      </div>
    );
  }

  if (!topics || !sqlProgress) return null;

  const levels = ["Basic", "Intermediate", "Advanced"];
  const topicsByLevel = levels.map((level) => ({
    level,
    topics: topics.filter((t) => t.level === level),
  }));

  const handleToggle = (problemId: number, solved: boolean) => {
    updateProblem.mutate(
      { id: problemId, data: { solved } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListSqlTopicsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetSqlProgressQueryKey() });
        },
      }
    );
  };

  const toggleHint = (id: number) => {
    setOpenHints((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const barData = sqlProgress.byLevel.map((l) => ({
    name: l.level,
    Solved: l.solved,
    Remaining: l.total - l.solved,
  }));

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">SQL Practice</h1>
        <p className="text-muted-foreground mt-1">
          Master SQL from basic queries to advanced window functions — solve problems topic by topic.
        </p>
      </div>

      {/* Stats row */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Overall Progress</CardTitle>
            <Database className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sqlProgress.percent}%</div>
            <p className="text-xs text-muted-foreground mt-1">
              {sqlProgress.solvedProblems} of {sqlProgress.totalProblems} problems solved
            </p>
            <Progress value={sqlProgress.percent} className="mt-3 h-1.5" />
          </CardContent>
        </Card>

        {sqlProgress.byLevel.map((l) => (
          <Card key={l.level}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">{l.level}</CardTitle>
              <Badge variant="outline" className={`text-[10px] px-2 border ${levelColors[l.level]?.badge}`}>
                {l.percent}%
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{l.solved}<span className="text-base text-muted-foreground font-normal">/{l.total}</span></div>
              <p className="text-xs text-muted-foreground mt-1">problems solved</p>
              <Progress value={l.percent} className="mt-3 h-1.5" />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Chart + Topic tabs */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="text-base">Progress by Level</CardTitle>
            <CardDescription>Problems solved per SQL level</CardDescription>
          </CardHeader>
          <CardContent className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} layout="vertical" margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: "hsl(var(--foreground))", fontSize: 12 }} width={90} />
                <Tooltip
                  cursor={{ fill: "hsl(var(--muted))" }}
                  contentStyle={{ backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))", borderRadius: "8px" }}
                />
                <Bar dataKey="Solved" stackId="a" fill="hsl(var(--primary))" />
                <Bar dataKey="Remaining" stackId="a" fill="hsl(var(--muted))" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="lg:col-span-8">
          <Tabs defaultValue="Basic">
            <TabsList className="mb-4">
              {levels.map((level) => {
                const levelData = sqlProgress.byLevel.find((l) => l.level === level);
                return (
                  <TabsTrigger key={level} value={level} data-testid={`tab-sql-${level.toLowerCase()}`}>
                    {level}
                    {levelData && (
                      <Badge variant="secondary" className="ml-2 text-[10px]">
                        {levelData.solved}/{levelData.total}
                      </Badge>
                    )}
                  </TabsTrigger>
                );
              })}
            </TabsList>

            {topicsByLevel.map(({ level, topics: levelTopics }) => (
              <TabsContent key={level} value={level}>
                <Accordion type="multiple" defaultValue={levelTopics.map((t) => String(t.id))} className="space-y-3">
                  {levelTopics.map((topic) => {
                    const solved = topic.problems.filter((p) => p.solved).length;
                    const total = topic.problems.length;
                    const pct = total > 0 ? Math.round((solved / total) * 100) : 0;

                    return (
                      <AccordionItem
                        key={topic.id}
                        value={String(topic.id)}
                        className="border bg-card rounded-lg px-4 data-[state=open]:shadow-sm"
                        data-testid={`sql-topic-${topic.id}`}
                      >
                        <AccordionTrigger className="hover:no-underline py-4">
                          <div className="flex items-center justify-between w-full pr-4">
                            <div className="flex items-center gap-3">
                              <h3 className="text-sm font-semibold text-left">{topic.title}</h3>
                              <Badge variant={pct === 100 ? "default" : "secondary"} className="text-[10px]">
                                {solved}/{total}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-3 w-36 text-xs text-muted-foreground">
                              <Progress value={pct} className="h-1.5" />
                              <span className="w-8 text-right">{pct}%</span>
                            </div>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="pb-4 pt-1">
                          {topic.description && (
                            <p className="text-sm text-muted-foreground mb-4 pb-3 border-b">{topic.description}</p>
                          )}
                          <div className="space-y-3">
                            {topic.problems.map((problem) => (
                              <div
                                key={problem.id}
                                className={`rounded-md border p-4 transition-colors ${
                                  problem.solved ? "bg-muted/40 border-transparent" : "bg-background hover:bg-muted/20"
                                }`}
                                data-testid={`sql-problem-${problem.id}`}
                              >
                                <div className="flex items-start gap-3">
                                  <Checkbox
                                    id={`problem-${problem.id}`}
                                    checked={problem.solved}
                                    onCheckedChange={(checked) => handleToggle(problem.id, checked as boolean)}
                                    className="mt-0.5"
                                    disabled={updateProblem.isPending}
                                    data-testid={`checkbox-problem-${problem.id}`}
                                  />
                                  <div className="flex-1 min-w-0 space-y-2">
                                    <div className="flex items-start justify-between gap-2 flex-wrap">
                                      <label
                                        htmlFor={`problem-${problem.id}`}
                                        className={`text-sm font-medium cursor-pointer leading-snug ${
                                          problem.solved ? "line-through text-muted-foreground" : ""
                                        }`}
                                      >
                                        {problem.title}
                                      </label>
                                      <Badge
                                        variant="outline"
                                        className={`text-[10px] px-2 shrink-0 border ${difficultyColors[problem.difficulty]}`}
                                      >
                                        {problem.difficulty}
                                      </Badge>
                                    </div>
                                    <p className={`text-sm leading-relaxed ${problem.solved ? "text-muted-foreground/60" : "text-muted-foreground"}`}>
                                      {problem.description}
                                    </p>
                                    {problem.hint && (
                                      <Collapsible open={openHints.has(problem.id)}>
                                        <CollapsibleTrigger
                                          onClick={() => toggleHint(problem.id)}
                                          className="flex items-center gap-1.5 text-xs text-primary/70 hover:text-primary transition-colors mt-1"
                                          data-testid={`hint-toggle-${problem.id}`}
                                        >
                                          <Lightbulb className="h-3 w-3" />
                                          {openHints.has(problem.id) ? "Hide hint" : "Show hint"}
                                          <ChevronDown className={`h-3 w-3 transition-transform ${openHints.has(problem.id) ? "rotate-180" : ""}`} />
                                        </CollapsibleTrigger>
                                        <CollapsibleContent>
                                          <div className="mt-2 text-xs text-muted-foreground bg-muted/50 rounded-md px-3 py-2 border-l-2 border-primary/30">
                                            {problem.hint}
                                          </div>
                                        </CollapsibleContent>
                                      </Collapsible>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}
                            {topic.problems.length === 0 && (
                              <div className="text-center py-4 text-sm text-muted-foreground border border-dashed rounded-md">
                                No problems yet for this topic.
                              </div>
                            )}
                            {pct === 100 && total > 0 && (
                              <div className="flex items-center gap-2 text-sm text-primary font-medium pt-1">
                                <Trophy className="h-4 w-4" />
                                All problems solved — topic mastered!
                              </div>
                            )}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    );
                  })}
                </Accordion>
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </div>
    </div>
  );
}
