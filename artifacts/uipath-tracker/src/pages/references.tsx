import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ExternalLink, Search, Youtube, FileText, Cpu } from "lucide-react";

interface Resource {
  title: string;
  description: string;
  url: string;
  type: "docs" | "video" | "course";
  phase: string;
  tags: string[];
}

const resources: Resource[] = [
  // Official Documentation
  {
    title: "UiPath Documentation Portal",
    description: "The official starting point — Studio, Orchestrator, Activities, and deployment guides.",
    url: "https://docs.uipath.com",
    type: "docs",
    phase: "All Levels",
    tags: ["Studio", "Orchestrator", "Official"],
  },
  {
    title: "UiPath Studio User Guide",
    description: "Detailed guide to the Studio IDE: panels, activities, debugging, and project settings.",
    url: "https://docs.uipath.com/studio/standalone/current/user-guide/introduction",
    type: "docs",
    phase: "Basic",
    tags: ["Studio", "Workflows", "Activities"],
  },
  {
    title: "UiPath Activity Packages Reference",
    description: "Complete reference for all UiPath activity packages — UI Automation, System, Mail, PDF, etc.",
    url: "https://docs.uipath.com/activities/other/latest",
    type: "docs",
    phase: "Basic",
    tags: ["Activities", "Reference"],
  },
  {
    title: "Selectors in UiPath",
    description: "Deep-dive into creating reliable selectors and using UiExplorer effectively.",
    url: "https://docs.uipath.com/studio/standalone/current/user-guide/selectors",
    type: "docs",
    phase: "Basic",
    tags: ["Selectors", "UI Automation"],
  },
  {
    title: "UiPath Orchestrator Guide",
    description: "Manage robots, queues, assets, schedules, and monitoring from the Orchestrator.",
    url: "https://docs.uipath.com/orchestrator/automation-cloud/latest/user-guide/about-orchestrator",
    type: "docs",
    phase: "Intermediate",
    tags: ["Orchestrator", "Deployment", "Queues"],
  },
  {
    title: "REFramework Documentation",
    description: "Official guide to the Robotic Enterprise Framework — the production-grade template for transactional automation.",
    url: "https://docs.uipath.com/studio/standalone/current/user-guide/robotic-enterprise-framework",
    type: "docs",
    phase: "Intermediate",
    tags: ["REFramework", "Best Practices"],
  },
  {
    title: "Document Understanding Guide",
    description: "Extract data from invoices, contracts, and forms using UiPath Document Understanding.",
    url: "https://docs.uipath.com/document-understanding/automation-cloud/latest/user-guide/overview",
    type: "docs",
    phase: "Advanced",
    tags: ["Document Understanding", "ML", "OCR"],
  },
  {
    title: "UiPath AI Activities",
    description: "Official reference for all AI-powered activities, LLM integrations, and generative AI support.",
    url: "https://docs.uipath.com/activities/other/latest/ai",
    type: "docs",
    phase: "AI Agentic",
    tags: ["AI", "LLM", "Generative AI"],
  },
  {
    title: "Agentic Automation Overview",
    description: "UiPath's official guide to Agentic Automation — autonomous agents, reasoning, and multi-agent orchestration.",
    url: "https://docs.uipath.com/agent-builder/cloud/latest/user-guide/about-agent-builder",
    type: "docs",
    phase: "AI Agentic",
    tags: ["Agents", "AI Agentic", "Orchestration"],
  },
  {
    title: "UiPath AI Center",
    description: "Train, deploy, and serve ML models inside your automation workflows with AI Center.",
    url: "https://docs.uipath.com/ai-center/automation-cloud/latest/user-guide/about-ai-center",
    type: "docs",
    phase: "AI Agentic",
    tags: ["AI Center", "ML Models"],
  },

  // YouTube Videos / Playlists
  {
    title: "UiPath Official YouTube Channel",
    description: "Product demos, webinars, and tutorial series directly from the UiPath team.",
    url: "https://www.youtube.com/@UiPath",
    type: "video",
    phase: "All Levels",
    tags: ["Official", "Tutorials", "Demos"],
  },
  {
    title: "UiPath Full Course for Beginners (freeCodeCamp)",
    description: "4-hour beginner course covering Studio, basic automation, selectors, and Orchestrator fundamentals.",
    url: "https://www.youtube.com/watch?v=NMb-0n2JCjI",
    type: "video",
    phase: "Basic",
    tags: ["Beginners", "Full Course"],
  },
  {
    title: "Automation Step by Step — UiPath Tutorials",
    description: "Practical step-by-step tutorials covering basic to intermediate UiPath workflows.",
    url: "https://www.youtube.com/@AutomationStepByStep",
    type: "video",
    phase: "Basic",
    tags: ["Tutorials", "Step-by-Step"],
  },
  {
    title: "RPA Tutorials — UiPath Playlist",
    description: "Comprehensive playlist covering Studio, selectors, data scraping, Excel automation, and more.",
    url: "https://www.youtube.com/playlist?list=PLZVSOFqPg8BblQrMwjYADHG0oJTiMEgoa",
    type: "video",
    phase: "Basic",
    tags: ["Playlist", "Studio", "Automation"],
  },
  {
    title: "UiPath REFramework Tutorial",
    description: "Hands-on walkthrough of REFramework setup, configuration, and production deployment.",
    url: "https://www.youtube.com/watch?v=Lsz5BKVQ6jQ",
    type: "video",
    phase: "Intermediate",
    tags: ["REFramework", "Production"],
  },
  {
    title: "UiPath Orchestrator Deep Dive",
    description: "How to publish robots, configure queues, manage assets, and set up schedules in Orchestrator.",
    url: "https://www.youtube.com/watch?v=4PFxlwfJsMs",
    type: "video",
    phase: "Intermediate",
    tags: ["Orchestrator", "Queues", "Scheduling"],
  },
  {
    title: "Document Understanding Full Tutorial",
    description: "Complete guide to building a Document Understanding pipeline from taxonomy to extraction.",
    url: "https://www.youtube.com/watch?v=HbbRGvRAiXk",
    type: "video",
    phase: "Advanced",
    tags: ["Document Understanding", "ML"],
  },
  {
    title: "UiPath AI & LLM Integrations",
    description: "Explore how to integrate GPT, Claude, and other LLMs into UiPath automation workflows.",
    url: "https://www.youtube.com/@UiPath/search?query=AI+LLM",
    type: "video",
    phase: "AI Agentic",
    tags: ["LLM", "GPT", "AI Integration"],
  },
  {
    title: "Building AI Agents with UiPath Agent Builder",
    description: "Live demo of creating autonomous AI Agents using UiPath Agent Builder.",
    url: "https://www.youtube.com/watch?v=7fVm5tR3IUM",
    type: "video",
    phase: "AI Agentic",
    tags: ["Agents", "Agent Builder", "AI"],
  },

  // Courses
  {
    title: "UiPath Academy — Free Training",
    description: "Official free certification courses — RPA Developer Foundation, Advanced Developer, and AI Automation Specialist.",
    url: "https://academy.uipath.com",
    type: "course",
    phase: "All Levels",
    tags: ["Official", "Certification", "Free"],
  },
  {
    title: "UiPath RPA Developer Foundation (Academy)",
    description: "Structured beginner course covering Studio, robots, Orchestrator, and best practices.",
    url: "https://academy.uipath.com/courses/rpa-developer-foundation",
    type: "course",
    phase: "Basic",
    tags: ["Beginner", "Certification"],
  },
  {
    title: "UiPath Advanced Developer Course",
    description: "Deep-dive into REFramework, custom activities, error handling, and complex automation patterns.",
    url: "https://academy.uipath.com/learning-plans/uipath-advanced-rpa-developer-learning-plan",
    type: "course",
    phase: "Advanced",
    tags: ["Advanced", "REFramework", "Custom Activities"],
  },
  {
    title: "AI Automation Specialist Certification",
    description: "Official UiPath Academy course for AI features, Document Understanding, AI Center, and Agentic automation.",
    url: "https://academy.uipath.com/learning-plans/ai-automation-specialist",
    type: "course",
    phase: "AI Agentic",
    tags: ["AI", "Certification", "Agentic"],
  },
];

const phaseColors: Record<string, string> = {
  "All Levels": "bg-primary/10 text-primary border-primary/20",
  "Basic": "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20",
  "Intermediate": "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
  "Advanced": "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20",
  "AI Agentic": "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
};

const typeIcons = {
  docs: <FileText className="h-4 w-4" />,
  video: <Youtube className="h-4 w-4 text-red-500" />,
  course: <Cpu className="h-4 w-4 text-primary" />,
};

const typeLabels = {
  docs: "Documentation",
  video: "Video",
  course: "Course",
};

function ResourceCard({ resource }: { resource: Resource }) {
  return (
    <a
      href={resource.url}
      target="_blank"
      rel="noopener noreferrer"
      data-testid={`resource-card-${resource.title.toLowerCase().replace(/\s+/g, "-")}`}
      className="group block"
    >
      <Card className="h-full transition-all duration-200 hover:shadow-md hover:border-primary/30 cursor-pointer">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 text-muted-foreground min-w-0">
              {typeIcons[resource.type]}
              <span className="text-xs font-medium">{typeLabels[resource.type]}</span>
            </div>
            <ExternalLink className="h-3.5 w-3.5 text-muted-foreground/40 group-hover:text-primary transition-colors shrink-0 mt-0.5" />
          </div>
          <CardTitle className="text-base leading-snug group-hover:text-primary transition-colors">
            {resource.title}
          </CardTitle>
          <CardDescription className="text-sm leading-relaxed">
            {resource.description}
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className={`text-[10px] px-2 py-0.5 border ${phaseColors[resource.phase]}`}>
              {resource.phase}
            </Badge>
            {resource.tags.slice(0, 2).map((tag) => (
              <Badge key={tag} variant="secondary" className="text-[10px] px-2 py-0.5">
                {tag}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </a>
  );
}

export default function References() {
  const [search, setSearch] = useState("");

  const filtered = resources.filter((r) => {
    const q = search.toLowerCase();
    return (
      r.title.toLowerCase().includes(q) ||
      r.description.toLowerCase().includes(q) ||
      r.phase.toLowerCase().includes(q) ||
      r.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  const docs = filtered.filter((r) => r.type === "docs");
  const videos = filtered.filter((r) => r.type === "video");
  const courses = filtered.filter((r) => r.type === "course");

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reference Library</h1>
          <p className="text-muted-foreground mt-1">
            Official docs, YouTube tutorials, and certification courses — curated for your UiPath journey.
          </p>
        </div>
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{resources.length}</span> resources
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search resources, phases, tags..."
          className="pl-9"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          data-testid="input-resource-search"
        />
      </div>

      <Tabs defaultValue="all" className="space-y-6">
        <TabsList>
          <TabsTrigger value="all" data-testid="tab-all">
            All ({filtered.length})
          </TabsTrigger>
          <TabsTrigger value="docs" data-testid="tab-docs">
            <FileText className="h-3.5 w-3.5 mr-1.5" />
            Docs ({docs.length})
          </TabsTrigger>
          <TabsTrigger value="videos" data-testid="tab-videos">
            <Youtube className="h-3.5 w-3.5 mr-1.5" />
            Videos ({videos.length})
          </TabsTrigger>
          <TabsTrigger value="courses" data-testid="tab-courses">
            <Cpu className="h-3.5 w-3.5 mr-1.5" />
            Courses ({courses.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          {filtered.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground border border-dashed rounded-lg">
              <Search className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No resources match your search.</p>
              <p className="text-sm mt-1">Try a different keyword or phase name.</p>
            </div>
          ) : (
            <>
              {[
                { label: "Official Documentation", items: docs },
                { label: "YouTube & Video Tutorials", items: videos },
                { label: "Courses & Certifications", items: courses },
              ]
                .filter((g) => g.items.length > 0)
                .map((group) => (
                  <div key={group.label} className="space-y-4 mb-8">
                    <h2 className="text-lg font-semibold text-foreground/80">{group.label}</h2>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {group.items.map((r) => (
                        <ResourceCard key={r.url} resource={r} />
                      ))}
                    </div>
                  </div>
                ))}
            </>
          )}
        </TabsContent>

        <TabsContent value="docs">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {docs.map((r) => <ResourceCard key={r.url} resource={r} />)}
          </div>
          {docs.length === 0 && (
            <p className="text-center py-12 text-muted-foreground">No documentation resources found.</p>
          )}
        </TabsContent>

        <TabsContent value="videos">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((r) => <ResourceCard key={r.url} resource={r} />)}
          </div>
          {videos.length === 0 && (
            <p className="text-center py-12 text-muted-foreground">No video resources found.</p>
          )}
        </TabsContent>

        <TabsContent value="courses">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((r) => <ResourceCard key={r.url} resource={r} />)}
          </div>
          {courses.length === 0 && (
            <p className="text-center py-12 text-muted-foreground">No course resources found.</p>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
