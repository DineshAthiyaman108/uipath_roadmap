import { useState, useEffect, useRef } from "react";
import { 
  useListSqlTopics, 
  useUpdateSqlProblem, 
  useUpdateSqlTopic,
  useGetSqlProgress, 
  getListSqlTopicsQueryKey, 
  getGetSqlProgressQueryKey,
  useGetSqlNote,
  useUpsertSqlNote,
  getGetSqlNoteQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { 
  Database, Trophy, Lightbulb, ChevronDown, BookOpen, 
  Search, Save, Check, ExternalLink, Youtube, FileText, Cpu 
} from "lucide-react";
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

interface Resource {
  title: string;
  description: string;
  url: string;
  type: "docs" | "video" | "course";
  level: string;
}

const sqlResources: Resource[] = [
  // Documentation
  { title: "PostgreSQL Official Docs", description: "Complete reference for PostgreSQL — queries, functions, indexes, and administration.", url: "https://www.postgresql.org/docs/", type: "docs", level: "All Levels" },
  { title: "W3Schools SQL Tutorial", description: "Interactive beginner-friendly SQL tutorial with try-it-yourself examples.", url: "https://www.w3schools.com/sql/", type: "docs", level: "Basic" },
  { title: "SQLZoo", description: "Learn SQL by writing queries against real datasets, with instant feedback.", url: "https://sqlzoo.net", type: "docs", level: "Basic" },
  { title: "SQL Murder Mystery", description: "Learn SQL concepts by solving a detective mystery — great for practicing JOINs and subqueries.", url: "https://mystery.knightlab.com", type: "docs", level: "Intermediate" },
  { title: "Use The Index, Luke", description: "Deep-dive into SQL query optimization and index usage with real-world examples.", url: "https://use-the-index-luke.com", type: "docs", level: "Advanced" },
  { title: "Mode SQL Tutorial", description: "Practical SQL tutorial covering basic to advanced topics with a built-in SQL editor.", url: "https://mode.com/sql-tutorial/", type: "docs", level: "Intermediate" },
  { title: "PostgreSQL Explain Visualizer", description: "Visualize and analyze PostgreSQL EXPLAIN ANALYZE output to identify slow query bottlenecks.", url: "https://explain.dalibo.com", type: "docs", level: "Advanced" },
  
  // YouTube
  { title: "SQL Tutorial - Full Database Course (freeCodeCamp)", description: "4-hour comprehensive SQL course from absolute basics to advanced joins and functions.", url: "https://www.youtube.com/watch?v=HXV3zeQKqGY", type: "video", level: "Basic" },
  { title: "Advanced SQL for Data Scientists (Socratica)", description: "Deep SQL concepts: window functions, CTEs, performance tuning.", url: "https://www.youtube.com/playlist?list=PLi01XoE8jYojRqM4qGBF1U90Ee1Ecb5yx", type: "video", level: "Advanced" },
  { title: "SQL Window Functions Explained", description: "Clear visual explanation of all window functions: ROW_NUMBER, RANK, LAG, LEAD, running totals.", url: "https://www.youtube.com/watch?v=H6OTMoXjNiM", type: "video", level: "Advanced" },

  // Courses
  { title: "Mode Analytics SQL Tutorial", description: "Structured SQL course from basic SELECT to advanced window functions, free with practice environment.", url: "https://mode.com/sql-tutorial/", type: "course", level: "All Levels" },
  { title: "LeetCode SQL Problems", description: "50+ SQL interview problems from Easy to Hard — the best way to drill real-world query skills.", url: "https://leetcode.com/problemset/database/", type: "course", level: "Intermediate" }
];

const typeIcons = { docs: <FileText className="h-4 w-4" />, video: <Youtube className="h-4 w-4 text-red-500" />, course: <Cpu className="h-4 w-4 text-primary" /> };
const typeLabels = { docs: "Documentation", video: "Video", course: "Course" };

function ResourceCard({ resource }: { resource: Resource }) {
  return (
    <a href={resource.url} target="_blank" rel="noopener noreferrer" className="group block">
      <Card className="h-full transition-all duration-200 hover:shadow-md hover:border-primary/30 cursor-pointer">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 text-muted-foreground min-w-0">
              {typeIcons[resource.type]}
              <span className="text-xs font-medium">{typeLabels[resource.type]}</span>
            </div>
            <ExternalLink className="h-3.5 w-3.5 text-muted-foreground/40 group-hover:text-primary transition-colors shrink-0 mt-0.5" />
          </div>
          <CardTitle className="text-base leading-snug group-hover:text-primary transition-colors">{resource.title}</CardTitle>
          <CardDescription className="text-sm leading-relaxed">{resource.description}</CardDescription>
        </CardHeader>
        <CardContent className="pt-0">
          <Badge variant="outline" className={`text-[10px] px-2 py-0.5 border ${levelColors[resource.level]?.badge || 'bg-primary/10 text-primary border-primary/20'}`}>
            {resource.level}
          </Badge>
        </CardContent>
      </Card>
    </a>
  );
}

export default function SqlTracker() {
  const { data: topics, isLoading: topicsLoading } = useListSqlTopics();
  const { data: sqlProgress, isLoading: progressLoading } = useGetSqlProgress();
  const updateProblem = useUpdateSqlProblem();
  const updateTopic = useUpdateSqlTopic();
  const queryClient = useQueryClient();
  const [openHints, setOpenHints] = useState<Set<number>>(new Set());

  // Notes state
  const [selectedNoteTopicId, setSelectedNoteTopicId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const { data: note, isLoading: noteLoading } = useGetNoteTopic(selectedNoteTopicId);
  const upsertNote = useUpsertSqlNote();
  const [noteContent, setNoteContent] = useState("");
  const [isSaved, setIsSaved] = useState(true);
  const initializedForId = useRef<number | null>(null);

  const isLoading = topicsLoading || progressLoading;

  useEffect(() => {
    if (selectedNoteTopicId && note && initializedForId.current !== selectedNoteTopicId) {
      setNoteContent(note.content);
      initializedForId.current = selectedNoteTopicId;
      setIsSaved(true);
    } else if (selectedNoteTopicId && !noteLoading && !note && initializedForId.current !== selectedNoteTopicId) {
      setNoteContent("");
      initializedForId.current = selectedNoteTopicId;
      setIsSaved(true);
    }
  }, [selectedNoteTopicId, note, noteLoading]);

  const handleNoteContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setNoteContent(e.target.value);
    setIsSaved(false);
  };

  const handleSaveNote = () => {
    if (!selectedNoteTopicId) return;
    
    upsertNote.mutate(
      { sqlTopicId: selectedNoteTopicId, data: { content: noteContent } },
      {
        onSuccess: (newNote) => {
          setIsSaved(true);
          queryClient.setQueryData(getGetSqlNoteQueryKey(selectedNoteTopicId), newNote);
        }
      }
    );
  };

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
    topics: topics.filter((t) => t.level === level).sort((a, b) => a.orderIndex - b.orderIndex),
  }));

  const handleProblemToggle = (problemId: number, solved: boolean) => {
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

  const handleTopicToggle = (topicId: number, learned: boolean) => {
    updateTopic.mutate(
      { id: topicId, data: { learned } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListSqlTopicsQueryKey() });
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

  const filteredTopicsForNotes = topics?.filter(t => 
    t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    t.level.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">SQL Tracker</h1>
        <p className="text-muted-foreground mt-1">
          Master SQL from basic queries to advanced window functions.
        </p>
      </div>

      <Tabs defaultValue="practice" className="space-y-6">
        <TabsList>
          <TabsTrigger value="practice" data-testid="tab-sql-practice">Practice</TabsTrigger>
          <TabsTrigger value="roadmap" data-testid="tab-sql-roadmap">Roadmap</TabsTrigger>
          <TabsTrigger value="notes" data-testid="tab-sql-notes">Notes</TabsTrigger>
          <TabsTrigger value="references" data-testid="tab-sql-references">References</TabsTrigger>
        </TabsList>

        <TabsContent value="practice" className="space-y-8 mt-4">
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
                    <Tooltip cursor={{ fill: "hsl(var(--muted))" }} contentStyle={{ backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))", borderRadius: "8px" }} />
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
                      <TabsTrigger key={level} value={level} data-testid={`tab-sql-level-${level.toLowerCase()}`}>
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
                          <AccordionItem key={topic.id} value={String(topic.id)} className="border bg-card rounded-lg px-4 data-[state=open]:shadow-sm">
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
                                  <div key={problem.id} className={`rounded-md border p-4 transition-colors ${problem.solved ? "bg-muted/40 border-transparent" : "bg-background hover:bg-muted/20"}`}>
                                    <div className="flex items-start gap-3">
                                      <Checkbox
                                        id={`problem-${problem.id}`}
                                        checked={problem.solved}
                                        onCheckedChange={(checked) => handleProblemToggle(problem.id, checked as boolean)}
                                        className="mt-0.5"
                                        disabled={updateProblem.isPending}
                                      />
                                      <div className="flex-1 min-w-0 space-y-2">
                                        <div className="flex items-start justify-between gap-2 flex-wrap">
                                          <label htmlFor={`problem-${problem.id}`} className={`text-sm font-medium cursor-pointer leading-snug ${problem.solved ? "line-through text-muted-foreground" : ""}`}>
                                            {problem.title}
                                          </label>
                                          <Badge variant="outline" className={`text-[10px] px-2 shrink-0 border ${difficultyColors[problem.difficulty]}`}>
                                            {problem.difficulty}
                                          </Badge>
                                        </div>
                                        <p className={`text-sm leading-relaxed ${problem.solved ? "text-muted-foreground/60" : "text-muted-foreground"}`}>
                                          {problem.description}
                                        </p>
                                        {problem.hint && (
                                          <Collapsible open={openHints.has(problem.id)}>
                                            <CollapsibleTrigger onClick={() => toggleHint(problem.id)} className="flex items-center gap-1.5 text-xs text-primary/70 hover:text-primary transition-colors mt-1">
                                              <Lightbulb className="h-3 w-3" /> {openHints.has(problem.id) ? "Hide hint" : "Show hint"}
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
        </TabsContent>

        <TabsContent value="roadmap" className="mt-4">
          <Accordion type="multiple" defaultValue={levels} className="space-y-4">
            {topicsByLevel.map(({ level, topics: levelTopics }) => {
              const learned = levelTopics.filter(t => t.learned).length;
              const total = levelTopics.length;
              const progress = total > 0 ? Math.round((learned / total) * 100) : 0;
              
              return (
                <AccordionItem value={level} key={level} className="border bg-card rounded-lg px-4 data-[state=open]:shadow-sm transition-all">
                  <AccordionTrigger className="hover:no-underline py-4">
                    <div className="flex items-center justify-between w-full pr-4">
                      <div className="flex items-center gap-4">
                        <h3 className="text-lg font-semibold">{level}</h3>
                        <Badge variant={progress === 100 ? "default" : "secondary"} className={levelColors[level]?.badge}>
                          {learned}/{total} Learned
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3 w-48 text-sm text-muted-foreground">
                        <Progress value={progress} className="h-2" />
                        <span className="w-9 text-right">{progress}%</span>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pt-2 pb-4">
                    <div className="space-y-1">
                      {levelTopics.length === 0 ? (
                        <div className="text-center py-6 text-muted-foreground border border-dashed rounded-md">
                          No topics found for this level.
                        </div>
                      ) : (
                        levelTopics.map((topic) => (
                          <div key={topic.id} className={`flex items-start gap-4 p-3 rounded-md transition-colors ${topic.learned ? "bg-muted/50" : "hover:bg-muted/30"}`}>
                            <Checkbox 
                              id={`roadmaptopic-${topic.id}`} 
                              checked={topic.learned}
                              onCheckedChange={(checked) => handleTopicToggle(topic.id, checked as boolean)}
                              className="mt-1"
                              disabled={updateTopic.isPending}
                            />
                            <div className="flex-1 space-y-1 leading-none">
                              <div className="flex items-center justify-between gap-2">
                                <label htmlFor={`roadmaptopic-${topic.id}`} className={`text-sm font-medium leading-none cursor-pointer ${topic.learned ? 'text-muted-foreground line-through' : ''}`}>
                                  {topic.title}
                                </label>
                                <Badge variant="outline" className="text-[10px]">
                                  {topic.problems.filter(p => p.solved).length}/{topic.problems.length} problems
                                </Badge>
                              </div>
                              {topic.description && (
                                <p className={`text-sm ${topic.learned ? 'text-muted-foreground/60' : 'text-muted-foreground'}`}>
                                  {topic.description}
                                </p>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              );
            })}
          </Accordion>
        </TabsContent>

        <TabsContent value="notes" className="mt-4">
          <div className="grid md:grid-cols-12 gap-6 h-[600px]">
            <Card className="md:col-span-4 flex flex-col min-h-0 border-sidebar-border">
              <div className="p-4 border-b">
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Filter topics..." className="pl-9 bg-muted/50 border-none" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                </div>
              </div>
              <ScrollArea className="flex-1">
                <div className="p-2 space-y-1">
                  {filteredTopicsForNotes?.map((topic) => (
                    <button
                      key={topic.id}
                      onClick={() => setSelectedNoteTopicId(topic.id)}
                      className={`w-full text-left p-3 rounded-md transition-colors text-sm ${selectedNoteTopicId === topic.id ? "bg-primary/10 text-primary font-medium" : "hover:bg-muted"}`}
                    >
                      <div className="font-medium line-clamp-1">{topic.title}</div>
                      <div className="flex items-center justify-between mt-1.5">
                        <Badge variant="outline" className="text-[10px] font-normal px-1.5 bg-transparent">
                          {topic.level}
                        </Badge>
                        {topic.learned && <Check className="h-3 w-3 text-muted-foreground" />}
                      </div>
                    </button>
                  ))}
                </div>
              </ScrollArea>
            </Card>

            <Card className="md:col-span-8 flex flex-col min-h-0 bg-card border-sidebar-border">
              {!selectedNoteTopicId ? (
                <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground">
                  <BookOpen className="h-16 w-16 mb-4 text-muted-foreground/20" />
                  <p className="text-lg font-medium text-muted-foreground/80">Select a topic</p>
                  <p className="text-sm">Choose a topic from the sidebar to view or edit notes</p>
                </div>
              ) : noteLoading ? (
                <div className="p-6 flex-1">
                  <Skeleton className="h-8 w-1/3 mb-6" />
                  <Skeleton className="h-full w-full rounded-md" />
                </div>
              ) : (
                <>
                  <div className="p-4 border-b flex items-center justify-between bg-muted/20">
                    <div className="font-semibold text-lg">
                      {topics?.find(t => t.id === selectedNoteTopicId)?.title}
                    </div>
                    <Button size="sm" onClick={handleSaveNote} disabled={isSaved || upsertNote.isPending} className="transition-all">
                      {upsertNote.isPending ? "Saving..." : isSaved ? <><Check className="h-4 w-4 mr-2" /> Saved</> : <><Save className="h-4 w-4 mr-2" /> Save Notes</>}
                    </Button>
                  </div>
                  <div className="flex-1 p-0 overflow-hidden relative">
                    <Textarea
                      value={noteContent}
                      onChange={handleNoteContentChange}
                      placeholder="Type your notes here... Markdown is supported."
                      className="h-full w-full resize-none rounded-none border-0 focus-visible:ring-0 px-6 py-6 text-base leading-relaxed"
                    />
                  </div>
                </>
              )}
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="references" className="mt-4">
          <div className="space-y-8">
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Documentation & Articles</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {sqlResources.filter(r => r.type === "docs").map(r => <ResourceCard key={r.url} resource={r} />)}
              </div>
            </div>
            
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">YouTube Tutorials</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {sqlResources.filter(r => r.type === "video").map(r => <ResourceCard key={r.url} resource={r} />)}
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Courses & Platforms</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {sqlResources.filter(r => r.type === "course").map(r => <ResourceCard key={r.url} resource={r} />)}
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function useGetNoteTopic(topicId: number | null) {
  return useGetSqlNote(topicId || 0, {
    query: {
      enabled: !!topicId,
      queryKey: getGetSqlNoteQueryKey(topicId || 0)
    }
  });
}
