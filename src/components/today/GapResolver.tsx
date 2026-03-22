import { useState } from "react";
import type { TimeEntry } from "@/types";
import { PROJECTS, TASKS_BY_PROJECT } from "@/data/mockData";
import { useAppContext } from "@/context/AppContext";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Field,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface GapResolverProps {
  gap: TimeEntry;
  isOpen: boolean;
  onClose: () => void;
}

export default function GapResolver({ gap, isOpen, onClose }: GapResolverProps) {
  const { state, dispatch } = useAppContext();

  const suggestedEntries = state.entries.filter((e) => e.type === "suggested");
  const lastEntry = suggestedEntries[suggestedEntries.length - 1];
  const lastProject = lastEntry?.project ?? null;
  const lastTask = lastEntry?.task ?? null;

  const [project, setProject] = useState("");
  const [task, setTask] = useState("");
  const [description, setDescription] = useState("");
  const [projectOpen, setProjectOpen] = useState(false);

  const availableTasks = project ? (TASKS_BY_PROJECT[project] ?? []) : [];

  function handleProjectSelect(value: string) {
    setProject(value);
    setTask("");
    setProjectOpen(false);
  }

  function handleQuickAdd(quickProject: string, quickTask?: string) {
    const newEntry: TimeEntry = {
      id: `added-${gap.id}-${Date.now()}`,
      type: "suggested",
      start: gap.start,
      end: gap.end,
      project: quickProject,
      task: quickTask ?? "",
      description: "",
      state: "edited",
    };
    dispatch({ type: "ADD_ENTRY", payload: { gapId: gap.id, entry: newEntry } });
    onClose();
  }

  function handleAddEntry() {
    const newEntry: TimeEntry = {
      id: `added-${gap.id}-${Date.now()}`,
      type: "suggested",
      start: gap.start,
      end: gap.end,
      project,
      task,
      description,
      state: "edited",
    };
    dispatch({ type: "ADD_ENTRY", payload: { gapId: gap.id, entry: newEntry } });
    onClose();
  }

  function handleMarkBreak() {
    const breakEntry: TimeEntry = {
      id: `break-${gap.id}-${Date.now()}`,
      type: "suggested",
      start: gap.start,
      end: gap.end,
      project: "Break",
      task: "Break",
      description: "",
      state: "break",
    };
    dispatch({ type: "ADD_ENTRY", payload: { gapId: gap.id, entry: breakEntry } });
    onClose();
  }

  function handleIgnore() {
    dispatch({ type: "IGNORE_GAP", payload: { id: gap.id } });
    onClose();
  }

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="bottom" className="rounded-t-2xl max-h-[85vh] overflow-y-auto pb-8">
        <SheetHeader className="mb-4">
          <SheetTitle className="text-base">
            What were you doing? · {gap.start} – {gap.end}
          </SheetTitle>
        </SheetHeader>

        <div className="flex flex-col gap-5">
          <div>
            <p className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Quick add
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleQuickAdd("Break", "Lunch / Break")}
              >
                Lunch / Break
              </Button>
              {lastProject && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuickAdd(lastProject, lastTask ?? undefined)}
                >
                  {lastProject}
                  {lastTask ? ` — ${lastTask}` : ""}
                </Button>
              )}
            </div>
          </div>

          <FieldGroup>
            <Field>
              <FieldLabel>Project</FieldLabel>
              <Popover open={projectOpen} onOpenChange={setProjectOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={projectOpen}
                    className="w-full justify-between font-normal"
                  >
                    {project || "Select project…"}
                    <ChevronsUpDown data-icon="inline-end" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                  <Command>
                    <CommandInput placeholder="Search project…" />
                    <CommandList>
                      <CommandEmpty>No project found.</CommandEmpty>
                      <CommandGroup>
                        {PROJECTS.map((p) => (
                          <CommandItem
                            key={p}
                            value={p}
                            onSelect={handleProjectSelect}
                          >
                            <Check
                              className={cn(
                                project === p ? "opacity-100" : "opacity-0"
                              )}
                            />
                            {p}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </Field>

            <Field>
              <FieldLabel>Task</FieldLabel>
              <Select
                value={task}
                onValueChange={setTask}
                disabled={!project}
              >
                <SelectTrigger>
                  <SelectValue
                    placeholder={project ? "Select task…" : "Select project first"}
                  />
                </SelectTrigger>
                <SelectContent>
                  {availableTasks.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <Field>
              <FieldLabel>Description (optional)</FieldLabel>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add a note…"
                rows={2}
              />
            </Field>
          </FieldGroup>

          <div className="flex flex-col gap-2 pt-1">
            <Button onClick={handleAddEntry} disabled={!project || !task}>
              Add Entry
            </Button>
            <Button variant="outline" onClick={handleMarkBreak}>
              Mark as Break
            </Button>
            <Button variant="ghost" onClick={handleIgnore}>
              Ignore
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
