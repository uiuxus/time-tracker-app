import { useState } from "react";
import type { TimesheetRow } from "@/types";
import { useAppContext } from "@/context/AppContext";
import { PROJECTS, TASKS_BY_PROJECT } from "@/data/mockData";
import ProjectChip from "@/components/shared/ProjectChip";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Pencil, Trash2, Check, X } from "lucide-react";

interface TimesheetTableProps {
  rows: TimesheetRow[];
}

const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  weekday: "short",
});

function formatDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  return DATE_FORMATTER.format(new Date(y, m - 1, d));
}

export default function TimesheetTable({ rows }: TimesheetTableProps) {
  const { dispatch } = useAppContext();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Partial<TimesheetRow>>({});

  const totalHours = rows.reduce((acc, r) => acc + r.hours, 0);

  function handleEdit(row: TimesheetRow) {
    setEditingId(row.id);
    setEditValues({
      project: row.project,
      task: row.task,
      description: row.description,
      hours: row.hours,
    });
  }

  function handleSave(id: string) {
    dispatch({ type: "UPDATE_TIMESHEET_ROW", payload: { id, changes: editValues } });
    setEditingId(null);
  }

  function handleDelete(id: string) {
    dispatch({ type: "DELETE_TIMESHEET_ROW", payload: { id } });
  }

  const editTasks =
    editValues.project ? (TASKS_BY_PROJECT[editValues.project] ?? []) : [];

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-24">Date</TableHead>
          <TableHead>Project</TableHead>
          <TableHead>Task</TableHead>
          <TableHead className="hidden sm:table-cell">Description</TableHead>
          <TableHead className="w-16 text-right">Hours</TableHead>
          <TableHead className="w-20" />
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => {
          const isEditing = editingId === row.id;
          return (
            <TableRow key={row.id}>
              <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                {formatDate(row.date)}
              </TableCell>

              {isEditing ? (
                <>
                  <TableCell>
                    <Select
                      value={editValues.project ?? ""}
                      onValueChange={(v) =>
                        setEditValues((prev) => ({ ...prev, project: v, task: "" }))
                      }
                    >
                      <SelectTrigger className="h-7 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PROJECTS.map((p) => (
                          <SelectItem key={p} value={p}>
                            {p}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Select
                      value={editValues.task ?? ""}
                      onValueChange={(v) =>
                        setEditValues((prev) => ({ ...prev, task: v }))
                      }
                      disabled={!editValues.project}
                    >
                      <SelectTrigger className="h-7 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {editTasks.map((t) => (
                          <SelectItem key={t} value={t}>
                            {t}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <Input
                      className="h-7 text-xs"
                      value={editValues.description ?? ""}
                      onChange={(e) =>
                        setEditValues((prev) => ({
                          ...prev,
                          description: e.target.value,
                        }))
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      min="0.25"
                      step="0.25"
                      className="h-7 w-16 text-xs text-right"
                      value={editValues.hours ?? ""}
                      onChange={(e) =>
                        setEditValues((prev) => ({
                          ...prev,
                          hours: parseFloat(e.target.value),
                        }))
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7"
                        onClick={() => handleSave(row.id)}
                      >
                        <Check className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7"
                        onClick={() => setEditingId(null)}
                      >
                        <X className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </>
              ) : (
                <>
                  <TableCell>
                    <ProjectChip project={row.project} />
                  </TableCell>
                  <TableCell className="text-sm">{row.task}</TableCell>
                  <TableCell className="hidden sm:table-cell text-xs text-muted-foreground">
                    {row.description}
                  </TableCell>
                  <TableCell className="text-right text-sm tabular-nums">
                    {row.hours.toFixed(1)}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7"
                        onClick={() => handleEdit(row)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7 text-destructive hover:text-destructive"
                        onClick={() => handleDelete(row.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </>
              )}
            </TableRow>
          );
        })}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={4} className="text-sm font-medium">
            Total
          </TableCell>
          <TableCell className="text-right text-sm font-semibold tabular-nums">
            {totalHours.toFixed(1)}h
          </TableCell>
          <TableCell />
        </TableRow>
      </TableFooter>
    </Table>
  );
}
