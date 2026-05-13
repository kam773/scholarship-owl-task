import type {
  ChecklistItem,
  ReadinessResult,
  Requirement,
  TimelineEvent,
  TimelineStatus,
} from "@repo/types";

export class ReadinessService {
  buildReadiness(
    requirements: Requirement[],
    items: ChecklistItem[],
  ): ReadinessResult {
    const required = requirements.filter((r) => r.required);
    const completedIds = this.completedSet(items);
    const completedCount = required.filter((r) =>
      completedIds.has(r.id),
    ).length;

    const timeline = this.buildTimeline(requirements, items);

    return {
      readinessScore: this.computeScore(required, completedIds),
      completedCount,
      totalRequired: required.length,
      missingRequirements: required.filter((r) => !completedIds.has(r.id)),
      nextMilestones: timeline.filter((e) => e.status !== "done").slice(0, 5),
    };
  }

  buildTimeline(
    requirements: Requirement[],
    items: ChecklistItem[],
  ): TimelineEvent[] {
    const reqMap = new Map(requirements.map((r) => [r.id, r]));

    return items
      .flatMap((item): TimelineEvent[] => {
        const req = reqMap.get(item.requirementId);
        if (!req) return [];
        return [
          {
            id: item.id,
            title: req.title,
            date: item.dueDate,
            status: this.resolveStatus(item.dueDate, item.status),
            relatedRequirementId: item.requirementId,
          },
        ];
      })
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  private computeScore(
    required: Requirement[],
    completedIds: Set<string>,
  ): number {
    if (required.length === 0) return 1;
    const completed = required.filter((r) => completedIds.has(r.id)).length;
    return Math.round((completed / required.length) * 100) / 100;
  }

  private completedSet(items: ChecklistItem[]): Set<string> {
    return new Set(
      items.filter((i) => i.status === "complete").map((i) => i.requirementId),
    );
  }

  private resolveStatus(
    dueDate: string,
    status: ChecklistItem["status"],
  ): TimelineStatus {
    if (status === "complete") return "done";

    const today = new Date().toISOString().split("T")[0];
    if (dueDate < today) return "overdue";

    const daysUntil = Math.ceil(
      (new Date(dueDate).getTime() - new Date(today).getTime()) /
        (1000 * 60 * 60 * 24),
    );
    if (daysUntil <= 14) return "due_soon";
    return "upcoming";
  }
}
