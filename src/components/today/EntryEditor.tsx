import { useState } from "react";
import type { TimeEntry } from "@/types";
import { PROJECTS, TASKS_BY_PROJECT } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { Check, ChevronsUpDown, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface EntryEditorProps {
  entry: TimeEntry;
  onSave: (id: string, changes: Partial<TimeEntry>) => void;
  onDelete: (id: string) => void;
  onCancel: () => void;
}

export default function EntryEditor({
  entry,
  onSave,
  onDelete,
  onCancel,
}: EntryEditorProps) {
  const [project, setProject] = useState(entry.project ?? "");
  const [task, setTask] = useState(entry.task ?? "");
  const [start, setStart] = useState(entry.start);
  const [end, setEnd] = useState(entry.end);
  const [description, setDescription] = useState(entry.description ?? "");
  const [projectOpen, setProjectOpen] = useState(false);

  const availableTasks = project ? (TASKS_BY_PROJECT[project] ?? []) : [];

  function handleProjectSelect(value: string) {
    setProject(value);
    setTask("");
    setProjectOpen(false);
  }

  function handleSave() {
    onSave(entry.id, { project, task, start, end, description });
  }

  return (
    <div className="overflow-hidden transition-all duration-200 animate-in slide-in-from-top-1">
      <div className="rounded-b-xl border border-t-0 bg-card px-4 pb-4 pt-3">
        <FieldGroup>
          <div className="grid grid-cols-2 gap-3">
            <Field className="col-span-2">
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

            <Field className="col-span-2">
              <FieldLabel>Task</FieldLabel>
              <Select
                value={task}
                onValueChange={setTask}
                disabled={!project}
              >
                <SelectTrigger>
                  <SelectValue placeholder={project ? "Select task…" : "Select project first"} />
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
              <FieldLabel>Start</FieldLabel>
              <Input
                type="time"
                value={start}
                onChange={(e) => setStart(e.target.value)}
              />
            </Field>

            <Field>
              <FieldLabel>End</FieldLabel>
              <Input
                type="time"
                value={end}
                onChange={(e) => setEnd(e.target.value)}
              />
            </Field>

            <Field className="col-span-2">
              <FieldLabel>Description (optional)</FieldLabel>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add a note…"
                rows={2}
              />
            </Field>
          </div>
        </FieldGroup>

        <div className="flex items-center justify-between pt-3">
          <Button
            variant="ghost"
            size="sm"
            className="text-destructive hover:text-destructive"
            onClick={() => onDelete(entry.id)}
          >
            <Trash2 data-icon="inline-start" />
            Delete entry
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={onCancel}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleSave}>
              Save
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
