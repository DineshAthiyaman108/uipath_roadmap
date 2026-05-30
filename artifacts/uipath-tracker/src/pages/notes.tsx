import { useState, useEffect, useRef, useCallback } from "react";
import { useListTopics, useGetNote, useUpsertNote, getGetNoteQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { BookOpen, Search, Save, Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default function Notes() {
  const { data: topics, isLoading: topicsLoading } = useListTopics();
  const [selectedTopicId, setSelectedTopicId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  
  const { data: note, isLoading: noteLoading } = useGetNote(selectedTopicId || 0, {
    query: {
      enabled: !!selectedTopicId,
      queryKey: getGetNoteQueryKey(selectedTopicId || 0)
    }
  });

  const upsertNote = useUpsertNote();
  const queryClient = useQueryClient();
  
  const [content, setContent] = useState("");
  const [isSaved, setIsSaved] = useState(true);
  
  const initializedForId = useRef<number | null>(null);

  useEffect(() => {
    if (selectedTopicId && note && initializedForId.current !== selectedTopicId) {
      setContent(note.content);
      initializedForId.current = selectedTopicId;
      setIsSaved(true);
    } else if (selectedTopicId && !noteLoading && !note && initializedForId.current !== selectedTopicId) {
      setContent("");
      initializedForId.current = selectedTopicId;
      setIsSaved(true);
    }
  }, [selectedTopicId, note, noteLoading]);

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    setIsSaved(false);
  };

  const handleSave = () => {
    if (!selectedTopicId) return;
    
    upsertNote.mutate(
      { topicId: selectedTopicId, data: { content } },
      {
        onSuccess: (newNote) => {
          setIsSaved(true);
          queryClient.setQueryData(getGetNoteQueryKey(selectedTopicId), newNote);
        }
      }
    );
  };

  if (topicsLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">Knowledge Base</h1>
        <div className="grid md:grid-cols-3 gap-6 h-[600px]">
          <Skeleton className="h-full w-full col-span-1" />
          <Skeleton className="h-full w-full col-span-2" />
        </div>
      </div>
    );
  }

  const filteredTopics = topics?.filter(t => 
    t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    t.phase.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 h-[calc(100vh-100px)] flex flex-col">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Knowledge Base</h1>
        <p className="text-muted-foreground mt-1">Capture your insights and technical details per topic.</p>
      </div>

      <div className="grid md:grid-cols-12 gap-6 flex-1 min-h-0">
        <Card className="md:col-span-4 flex flex-col min-h-0 border-sidebar-border">
          <div className="p-4 border-b">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Filter topics..."
                className="pl-9 bg-muted/50 border-none"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          <ScrollArea className="flex-1">
            <div className="p-2 space-y-1">
              {filteredTopics?.map((topic) => (
                <button
                  key={topic.id}
                  onClick={() => setSelectedTopicId(topic.id)}
                  className={`w-full text-left p-3 rounded-md transition-colors text-sm ${
                    selectedTopicId === topic.id
                      ? "bg-primary/10 text-primary font-medium"
                      : "hover:bg-muted"
                  }`}
                >
                  <div className="font-medium line-clamp-1">{topic.title}</div>
                  <div className="flex items-center justify-between mt-1.5">
                    <Badge variant="outline" className="text-[10px] font-normal px-1.5 bg-transparent">
                      {topic.phase}
                    </Badge>
                    {topic.completed && <Check className="h-3 w-3 text-muted-foreground" />}
                  </div>
                </button>
              ))}
            </div>
          </ScrollArea>
        </Card>

        <Card className="md:col-span-8 flex flex-col min-h-0 bg-card border-sidebar-border">
          {!selectedTopicId ? (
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
                  {topics?.find(t => t.id === selectedTopicId)?.title}
                </div>
                <Button 
                  size="sm" 
                  onClick={handleSave} 
                  disabled={isSaved || upsertNote.isPending}
                  className="transition-all"
                >
                  {upsertNote.isPending ? (
                    "Saving..."
                  ) : isSaved ? (
                    <><Check className="h-4 w-4 mr-2" /> Saved</>
                  ) : (
                    <><Save className="h-4 w-4 mr-2" /> Save Notes</>
                  )}
                </Button>
              </div>
              <div className="flex-1 p-0 overflow-hidden relative">
                <Textarea
                  value={content}
                  onChange={handleContentChange}
                  placeholder="Type your notes here... Markdown is supported."
                  className="h-full w-full resize-none rounded-none border-0 focus-visible:ring-0 px-6 py-6 text-base leading-relaxed"
                />
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
