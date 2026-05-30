import { useListTopics, useUpdateTopic, getListTopicsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Progress } from "@/components/ui/progress";

export default function Roadmap() {
  const { data: topics, isLoading } = useListTopics();
  const updateTopic = useUpdateTopic();
  const queryClient = useQueryClient();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">Roadmap</h1>
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-[100px] w-full" />
        ))}
      </div>
    );
  }

  if (!topics) return null;

  const phases = ["Basic", "Intermediate", "Advanced", "AI Agentic"];
  
  const topicsByPhase = phases.map(phase => {
    const phaseTopics = topics.filter(t => t.phase === phase).sort((a, b) => a.orderIndex - b.orderIndex);
    const completed = phaseTopics.filter(t => t.completed).length;
    const total = phaseTopics.length;
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { phase, topics: phaseTopics, completed, total, progress };
  });

  const handleToggle = (id: number, completed: boolean) => {
    updateTopic.mutate(
      { id, data: { completed } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListTopicsQueryKey() });
        }
      }
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Learning Roadmap</h1>
        <p className="text-muted-foreground mt-1">Check off topics as you master them.</p>
      </div>

      <Accordion type="multiple" defaultValue={phases} className="space-y-4">
        {topicsByPhase.map(({ phase, topics, completed, total, progress }) => (
          <AccordionItem value={phase} key={phase} className="border bg-card rounded-lg px-4 data-[state=open]:shadow-sm transition-all">
            <AccordionTrigger className="hover:no-underline py-4">
              <div className="flex items-center justify-between w-full pr-4">
                <div className="flex items-center gap-4">
                  <h3 className="text-lg font-semibold">{phase}</h3>
                  <Badge variant={progress === 100 ? "default" : "secondary"}>
                    {completed}/{total} Completed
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
                {topics.length === 0 ? (
                  <div className="text-center py-6 text-muted-foreground border border-dashed rounded-md">
                    No topics found for this phase.
                  </div>
                ) : (
                  topics.map((topic) => (
                    <div 
                      key={topic.id} 
                      className={`flex items-start gap-4 p-3 rounded-md transition-colors ${
                        topic.completed ? "bg-muted/50" : "hover:bg-muted/30"
                      }`}
                    >
                      <Checkbox 
                        id={`topic-${topic.id}`} 
                        checked={topic.completed}
                        onCheckedChange={(checked) => handleToggle(topic.id, checked as boolean)}
                        className="mt-1"
                        disabled={updateTopic.isPending}
                      />
                      <div className="flex-1 space-y-1 leading-none">
                        <label 
                          htmlFor={`topic-${topic.id}`}
                          className={`text-sm font-medium leading-none cursor-pointer ${topic.completed ? 'text-muted-foreground line-through' : ''}`}
                        >
                          {topic.title}
                        </label>
                        {topic.description && (
                          <p className={`text-sm ${topic.completed ? 'text-muted-foreground/60' : 'text-muted-foreground'}`}>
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
        ))}
      </Accordion>
    </div>
  );
}
