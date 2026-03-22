import { Badge } from "@/components/ui/badge";
import { getProjectColor } from "@/lib/projectColors";
import { cn } from "@/lib/utils";

interface ProjectChipProps {
  project: string;
  className?: string;
}

export default function ProjectChip({ project, className }: ProjectChipProps) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "border-transparent font-medium",
        getProjectColor(project),
        className
      )}
    >
      {project}
    </Badge>
  );
}
