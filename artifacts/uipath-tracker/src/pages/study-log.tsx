import { useState } from "react";
import { useListStudyLogs, useCreateStudyLog, getListStudyLogsQueryKey, getGetProgressQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { Badge, CalendarIcon, Clock, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

const logSchema = z.object({
  date: z.date({
    required_error: "A date is required.",
  }),
  hours: z.coerce.number().min(0.1, "Must log at least 0.1 hours").max(24, "Cannot log more than 24 hours in a day"),
  notes: z.string().optional(),
});

type LogFormValues = z.infer<typeof logSchema>;

export default function StudyLog() {
  const { data: logs, isLoading } = useListStudyLogs();
  const createLog = useCreateStudyLog();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [calendarOpen, setCalendarOpen] = useState(false);

  const form = useForm<LogFormValues>({
    resolver: zodResolver(logSchema),
    defaultValues: {
      date: new Date(),
      hours: 1,
      notes: "",
    },
  });

  const onSubmit = (data: LogFormValues) => {
    createLog.mutate(
      {
        data: {
          date: format(data.date, "yyyy-MM-dd"),
          hours: data.hours,
          notes: data.notes || undefined,
        }
      },
      {
        onSuccess: () => {
          toast({
            title: "Study session logged",
            description: `Successfully logged ${data.hours} hours.`,
          });
          form.reset({
            date: new Date(),
            hours: 1,
            notes: "",
          });
          queryClient.invalidateQueries({ queryKey: getListStudyLogsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetProgressQueryKey() });
        },
        onError: (err) => {
          toast({
            title: "Error logging session",
            description: "Failed to save your study log.",
            variant: "destructive",
          });
        }
      }
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Study Log</h1>
        <p className="text-muted-foreground mt-1">Track your time investment and daily focus.</p>
      </div>

      <div className="grid gap-8 md:grid-cols-3">
        <Card className="md:col-span-1 h-fit">
          <CardHeader>
            <CardTitle>Log Session</CardTitle>
            <CardDescription>Record your study hours for today or past days.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Date</FormLabel>
                      <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className={cn(
                                "w-full pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value ? (
                                format(field.value, "PPP")
                              ) : (
                                <span>Pick a date</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={(date) => {
                              field.onChange(date);
                              setCalendarOpen(false);
                            }}
                            disabled={(date) =>
                              date > new Date() || date < new Date("1900-01-01")
                            }
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="hours"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Hours Spent</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.1" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Session Notes (Optional)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="What did you focus on today?" 
                          className="resize-none min-h-[100px]"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" className="w-full" disabled={createLog.isPending}>
                  {createLog.isPending ? "Logging..." : "Log Study Time"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>History</CardTitle>
            <CardDescription>Your recent study sessions.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : !logs || logs.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground border border-dashed rounded-md flex flex-col items-center">
                <Clock className="h-12 w-12 text-muted-foreground/30 mb-4" />
                <p>No study logs found.</p>
                <p className="text-sm">Log your first session to see history here.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {logs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((log) => (
                  <div key={log.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-lg bg-card">
                    <div className="space-y-1 mb-2 sm:mb-0">
                      <div className="font-medium">{format(new Date(log.date), "EEEE, MMMM d, yyyy")}</div>
                      {log.notes && <div className="text-sm text-muted-foreground">{log.notes}</div>}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant="secondary" className="px-3 py-1 font-semibold text-sm">
                        {log.hours} {log.hours === 1 ? 'hour' : 'hours'}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
