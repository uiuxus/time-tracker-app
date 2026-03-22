import { useState } from "react";
import { useAppContext } from "@/context/AppContext";
import SummaryBar from "@/components/today/SummaryBar";
import EntryRow from "@/components/today/EntryRow";
import GapBlock from "@/components/today/GapBlock";
import EntryEditor from "@/components/today/EntryEditor";
import GapResolver from "@/components/today/GapResolver";
import NotificationBanner from "@/components/shared/NotificationBanner";
import type { TimeEntry } from "@/types";

export default function TodayReview() {
  const { state, dispatch } = useAppContext();
  const { entries } = state;

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [resolverGapId, setResolverGapId] = useState<string | null>(null);

  const resolverGap = resolverGapId
    ? entries.find((e) => e.id === resolverGapId) ?? null
    : null;

  function handleEdit(id: string) {
    setExpandedId((prev) => (prev === id ? null : id));
  }

  function handleResolve(id: string) {
    setResolverGapId(id);
  }

  function handleSave(id: string, changes: Partial<TimeEntry>) {
    dispatch({ type: "UPDATE_ENTRY", payload: { id, changes } });
    setExpandedId(null);
  }

  function handleDelete(id: string) {
    dispatch({ type: "DELETE_ENTRY", payload: { id } });
    setExpandedId(null);
  }

  return (
    <div className="flex flex-col gap-3 pb-32">
      <h1 className="text-lg font-semibold tracking-tight text-foreground">
        Time Tracker
      </h1>
      <NotificationBanner />
      <SummaryBar entries={entries} />

      <div className="flex flex-col gap-2">
        {entries.map((entry) => {
          if (entry.type === "gap") {
            return (
              <GapBlock
                key={entry.id}
                entry={entry}
                onResolve={handleResolve}
              />
            );
          }
          return (
            <div key={entry.id}>
              <EntryRow
                entry={entry}
                isExpanded={expandedId === entry.id}
                onEdit={handleEdit}
              />
              {expandedId === entry.id && (
                <EntryEditor
                  entry={entry}
                  onSave={handleSave}
                  onDelete={handleDelete}
                  onCancel={() => setExpandedId(null)}
                />
              )}
            </div>
          );
        })}
      </div>

      {resolverGap && (
        <GapResolver
          gap={resolverGap}
          isOpen={resolverGapId !== null}
          onClose={() => setResolverGapId(null)}
        />
      )}
    </div>
  );
}
