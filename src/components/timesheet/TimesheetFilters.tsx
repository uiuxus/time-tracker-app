import { PROJECTS } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export type DatePreset = "this-week" | "last-week" | "this-month" | "last-30";

interface TimesheetFiltersProps {
  datePreset: DatePreset;
  selectedProjects: string[];
  onDatePresetChange: (preset: DatePreset) => void;
  onProjectsChange: (projects: string[]) => void;
}

const DATE_PRESETS: { value: DatePreset; label: string }[] = [
  { value: "last-30", label: "Last 30 days" },
  { value: "this-week", label: "This week" },
  { value: "last-week", label: "Last week" },
  { value: "this-month", label: "This month" },
];

export default function TimesheetFilters({
  datePreset,
  selectedProjects,
  onDatePresetChange,
  onProjectsChange,
}: TimesheetFiltersProps) {
  function toggleProject(project: string) {
    if (selectedProjects.includes(project)) {
      onProjectsChange(selectedProjects.filter((p) => p !== project));
    } else {
      onProjectsChange([...selectedProjects, project]);
    }
  }

  const projectLabel =
    selectedProjects.length === 0 || selectedProjects.length === PROJECTS.length
      ? "All projects"
      : selectedProjects.length === 1
        ? selectedProjects[0]
        : `${selectedProjects.length} projects`;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex gap-1">
        {DATE_PRESETS.map((p) => (
          <Button
            key={p.value}
            variant={datePreset === p.value ? "default" : "outline"}
            size="sm"
            onClick={() => onDatePresetChange(p.value)}
            className="text-xs"
          >
            {p.label}
          </Button>
        ))}
      </div>

      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="text-xs gap-1">
            {projectLabel}
            <ChevronDown className="h-3.5 w-3.5 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-48 p-2" align="start">
          <div className="flex flex-col gap-1">
            {PROJECTS.map((project) => (
              <button
                key={project}
                onClick={() => toggleProject(project)}
                className="flex items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent"
              >
                <Check
                  className={cn(
                    "h-4 w-4",
                    selectedProjects.includes(project)
                      ? "opacity-100"
                      : "opacity-0"
                  )}
                />
                {project}
              </button>
            ))}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
