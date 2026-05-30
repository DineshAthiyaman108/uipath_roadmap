import { useState } from "react";
import { useListPracticeProjects, useUpdatePracticeProject, getListPracticeProjectsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, Trophy, ListTodo, Presentation, Crown } from "lucide-react";

const phaseColors: Record<string, string> = {
  "Basic": "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20",
  "Intermediate": "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
  "Advanced": "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20",
  "AI Agentic": "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
};

export default function Practice() {
  const { data: projects, isLoading } = useListPracticeProjects();
  const updateProject = useUpdatePracticeProject();
  const queryClient = useQueryClient();
  const [openDetails, setOpenDetails] = useState<Set<number>>(new Set());

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">Practice Projects</h1>
        <div className="grid gap-4 md:grid-cols-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24" />)}
        </div>
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  if (!projects) return null;

  const handleToggle = (id: number, completed: boolean) => {
    updateProject.mutate(
      { id, data: { completed } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListPracticeProjectsQueryKey() });
        },
      }
    );
  };

  const toggleDetails = (id: number) => {
    setOpenDetails((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const phases = ["Basic", "Intermediate", "Advanced", "AI Agentic"];
  
  const overallCompleted = projects.filter(p => p.completed).length;
  const overallTotal = projects.length;
  const overallProgress = overallTotal > 0 ? Math.round((overallCompleted / overallTotal) * 100) : 0;

  const majorProjects = projects.filter(p => p.projectType === "major");
  const capstoneProjects = projects.filter(p => p.projectType === "capstone");

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Practice Projects</h1>
        <p className="text-muted-foreground mt-1">
          Hands-on projects to solidify your learning, from mini tasks to major end-to-end automations.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Overall Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{overallProgress}%</div>
            <p className="text-xs text-muted-foreground mt-1">
              {overallCompleted} of {overallTotal} projects completed
            </p>
            <Progress value={overallProgress} className="mt-3 h-1.5" />
          </CardContent>
        </Card>
        
        {phases.map(phase => {
          const phaseProjects = projects.filter(p => p.phase === phase && p.projectType !== "major");
          const completed = phaseProjects.filter(p => p.completed).length;
          const total = phaseProjects.length;
          const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
          return (
            <Card key={phase}>
              <CardHeader className="pb-2 flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-medium">{phase}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{pct}%</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {completed} of {total} completed
                </p>
                <Progress value={pct} className="mt-3 h-1.5" />
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Tabs defaultValue="phase">
        <TabsList className="mb-4">
          <TabsTrigger value="phase" data-testid="tab-practice-phase">
            <ListTodo className="h-4 w-4 mr-2" />
            By Phase
          </TabsTrigger>
          <TabsTrigger value="capstones" data-testid="tab-practice-capstones">
            <Presentation className="h-4 w-4 mr-2" />
            Capstones ({capstoneProjects.filter(p=>p.completed).length}/{capstoneProjects.length})
          </TabsTrigger>
          <TabsTrigger value="majors" data-testid="tab-practice-majors">
            <Crown className="h-4 w-4 mr-2 text-amber-500" />
            Major Projects ({majorProjects.filter(p=>p.completed).length}/{majorProjects.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="phase" className="space-y-4">
          <Accordion type="multiple" defaultValue={phases} className="space-y-4">
            {phases.map(phase => {
              const phaseProjects = projects.filter(p => p.phase === phase && p.projectType !== "major").sort((a,b) => a.orderIndex - b.orderIndex);
              if (phaseProjects.length === 0) return null;
              
              const minis = phaseProjects.filter(p => p.projectType === "mini");
              const capstones = phaseProjects.filter(p => p.projectType === "capstone");

              return (
                <AccordionItem value={phase} key={phase} className="border bg-card rounded-lg px-4 data-[state=open]:shadow-sm">
                  <AccordionTrigger className="hover:no-underline py-4">
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-semibold">{phase} Phase</h3>
                      <Badge variant="outline" className={`text-[10px] px-2 border ${phaseColors[phase]}`}>
                        {phaseProjects.filter(p => p.completed).length}/{phaseProjects.length}
                      </Badge>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pt-2 pb-6 space-y-6">
                    {minis.length > 0 && (
                      <div className="space-y-3">
                        <h4 className="text-sm font-medium text-muted-foreground flex items-center gap-2 mb-2 border-b pb-2">
                          <ListTodo className="h-4 w-4" /> Mini Projects
                        </h4>
                        {minis.map(project => (
                          <div key={project.id} className={`p-4 rounded-md border transition-colors ${project.completed ? "bg-muted/40 border-transparent" : "bg-background hover:bg-muted/20"}`}>
                            <div className="flex items-start gap-3">
                              <Checkbox 
                                id={`project-${project.id}`}
                                checked={project.completed}
                                onCheckedChange={(checked) => handleToggle(project.id, checked as boolean)}
                                disabled={updateProject.isPending}
                                className="mt-1"
                              />
                              <div className="flex-1 space-y-1">
                                <label 
                                  htmlFor={`project-${project.id}`}
                                  className={`text-sm font-medium cursor-pointer ${project.completed ? "line-through text-muted-foreground" : ""}`}
                                >
                                  {project.title}
                                </label>
                                
                                <Collapsible open={openDetails.has(project.id)}>
                                  <CollapsibleTrigger
                                    onClick={() => toggleDetails(project.id)}
                                    className="flex items-center gap-1.5 text-xs text-primary/70 hover:text-primary transition-colors mt-1"
                                  >
                                    {openDetails.has(project.id) ? "Hide details" : "Show details"}
                                    <ChevronDown className={`h-3 w-3 transition-transform ${openDetails.has(project.id) ? "rotate-180" : ""}`} />
                                  </CollapsibleTrigger>
                                  <CollapsibleContent className="mt-3 space-y-3">
                                    {project.description && (
                                      <p className="text-sm text-muted-foreground">{project.description}</p>
                                    )}
                                    {project.objectives && (
                                      <div className="text-sm text-muted-foreground bg-muted/30 p-3 rounded-md border">
                                        <div className="font-medium text-foreground/80 mb-2 text-xs uppercase tracking-wider">Objectives</div>
                                        <ul className="list-disc pl-4 space-y-1">
                                          {project.objectives.split("; ").map((obj, i) => (
                                            <li key={i}>{obj}</li>
                                          ))}
                                        </ul>
                                      </div>
                                    )}
                                  </CollapsibleContent>
                                </Collapsible>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {capstones.length > 0 && (
                      <div className="space-y-3 pt-4 border-t border-dashed">
                        <h4 className="text-sm font-medium text-primary flex items-center gap-2 mb-3">
                          <Presentation className="h-4 w-4" /> Phase Capstone
                        </h4>
                        {capstones.map(project => (
                          <div key={project.id} className={`p-5 rounded-lg border-2 transition-colors ${project.completed ? "bg-primary/5 border-primary/20" : "bg-card border-primary/10 shadow-sm"}`}>
                            <div className="flex items-start gap-4">
                              <Checkbox 
                                id={`project-${project.id}`}
                                checked={project.completed}
                                onCheckedChange={(checked) => handleToggle(project.id, checked as boolean)}
                                disabled={updateProject.isPending}
                                className="mt-1 h-5 w-5"
                              />
                              <div className="flex-1 space-y-3">
                                <div>
                                  <label 
                                    htmlFor={`project-${project.id}`}
                                    className={`text-base font-semibold cursor-pointer ${project.completed ? "line-through text-muted-foreground" : ""}`}
                                  >
                                    {project.title}
                                  </label>
                                  {project.description && (
                                    <p className={`text-sm mt-1 ${project.completed ? "text-muted-foreground/60" : "text-muted-foreground"}`}>
                                      {project.description}
                                    </p>
                                  )}
                                </div>
                                {project.objectives && (
                                  <div className={`text-sm p-3 rounded-md ${project.completed ? "bg-muted/30" : "bg-muted/50"}`}>
                                    <div className="font-medium text-xs uppercase tracking-wider mb-2">Objectives</div>
                                    <ul className="list-disc pl-4 space-y-1 text-muted-foreground">
                                      {project.objectives.split("; ").map((obj, i) => (
                                        <li key={i}>{obj}</li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </AccordionContent>
                </AccordionItem>
              );
            })}
          </Accordion>
        </TabsContent>

        <TabsContent value="capstones">
          <div className="grid gap-6 md:grid-cols-2">
            {capstoneProjects.length === 0 ? (
              <div className="col-span-2 text-center py-12 text-muted-foreground border rounded-lg border-dashed">
                No capstone projects available yet.
              </div>
            ) : (
              capstoneProjects.map(project => (
                <Card key={project.id} className={`transition-colors ${project.completed ? "bg-muted/30 border-transparent shadow-none" : "hover:border-primary/30"}`}>
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start mb-2">
                      <Badge variant="outline" className={`text-[10px] ${phaseColors[project.phase] || ""}`}>{project.phase}</Badge>
                      <Badge variant="secondary" className="text-[10px]">Capstone</Badge>
                    </div>
                    <CardTitle className={`text-lg leading-tight ${project.completed ? "line-through text-muted-foreground" : ""}`}>
                      {project.title}
                    </CardTitle>
                    {project.description && (
                      <CardDescription className={project.completed ? "text-muted-foreground/60" : ""}>
                        {project.description}
                      </CardDescription>
                    )}
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {project.objectives && (
                      <div className="text-sm bg-muted/40 p-3 rounded-md">
                        <ul className="list-disc pl-4 space-y-1 text-muted-foreground">
                          {project.objectives.split("; ").map((obj, i) => (
                            <li key={i}>{obj}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <div className="flex items-center gap-2 pt-2 border-t">
                      <Checkbox 
                        id={`capstone-${project.id}`}
                        checked={project.completed}
                        onCheckedChange={(checked) => handleToggle(project.id, checked as boolean)}
                        disabled={updateProject.isPending}
                      />
                      <label htmlFor={`capstone-${project.id}`} className="text-sm font-medium cursor-pointer">
                        Mark as completed
                      </label>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="majors" className="space-y-6">
          {majorProjects.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground border rounded-lg border-dashed">
              No major projects available yet.
            </div>
          ) : (
            majorProjects.map(project => (
              <Card key={project.id} className={`overflow-hidden border-2 transition-all ${project.completed ? "bg-muted/20 border-transparent shadow-none" : "border-amber-500/20 shadow-md"}`}>
                <div className={`h-2 w-full ${project.completed ? "bg-muted" : "bg-gradient-to-r from-amber-400 to-orange-500"}`}></div>
                <CardHeader>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/20 text-xs">
                      <Crown className="h-3 w-3 mr-1" /> Major Project
                    </Badge>
                  </div>
                  <CardTitle className={`text-2xl ${project.completed ? "line-through text-muted-foreground" : ""}`}>
                    {project.title}
                  </CardTitle>
                  {project.description && (
                    <CardDescription className={`text-base mt-2 ${project.completed ? "text-muted-foreground/60" : ""}`}>
                      {project.description}
                    </CardDescription>
                  )}
                </CardHeader>
                <CardContent className="space-y-6">
                  {project.objectives && (
                    <div className="bg-muted/30 p-5 rounded-lg border">
                      <h4 className="font-semibold mb-3 text-sm">Key Objectives & Requirements</h4>
                      <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
                        {project.objectives.split("; ").map((obj, i) => (
                          <li key={i}>{obj}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <div className={`flex items-center justify-between p-4 rounded-lg border ${project.completed ? "bg-muted/50" : "bg-primary/5 border-primary/20"}`}>
                    <div className="flex items-center gap-3">
                      <Checkbox 
                        id={`major-${project.id}`}
                        checked={project.completed}
                        onCheckedChange={(checked) => handleToggle(project.id, checked as boolean)}
                        disabled={updateProject.isPending}
                        className="h-5 w-5"
                      />
                      <label htmlFor={`major-${project.id}`} className="text-sm font-medium cursor-pointer">
                        {project.completed ? "Project completed! Great job!" : "Mark project as completed"}
                      </label>
                    </div>
                    {project.completed && <Trophy className="h-5 w-5 text-amber-500" />}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
