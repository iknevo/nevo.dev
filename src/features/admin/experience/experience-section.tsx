"use client";

import DragCancel from "../shared/drag-cancel";
import SortableItem from "../shared/sortable-item";
import { useReorder } from "../shared/use-reorder";
import {
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useQueryClient } from "@tanstack/react-query";

import AdminSectionButton from "@/src/components/admin-section-button";
import {
  HiddenTag,
  RowIndex,
  rowClasses,
  rowTitleClasses,
} from "@/src/features/admin/shared/admin-list";
import AdminSection, {
  AdminEmptyState,
  AdminRefreshError,
  AdminSectionError,
  AdminSectionLoading,
} from "@/src/features/admin/shared/admin-section";
import { useSyncedState } from "@/src/hooks/useSyncedState";
import { cn } from "@/src/lib/utils";
import { ExperienceResponse } from "@/src/types";

import { useGetExperience } from "./api/use-get-experience";
import { useNewExperience } from "./state/use-new-experience";
import { useOpenExperience } from "./state/use-open-experience";

export default function ExperienceSection() {
  const { isLoading, isError, refetch } = useGetExperience(true);
  const { onOpen } = useNewExperience();
  const { onOpen: onOpenEdit } = useOpenExperience();
  const queryClient = useQueryClient();
  const { mutate: reorder, isPending: isSavingOrder } = useReorder(["experience", true]);
  const [items, setItems] = useSyncedState<ExperienceResponse[]>(["experience", true], []);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = items.findIndex((item) => item._id === active.id);
    const newIndex = items.findIndex((item) => item._id === over.id);
    const newOrder = arrayMove(items, oldIndex, newIndex);
    setItems(newOrder);
    queryClient.setQueryData(["experience", true], newOrder);

    reorder({ ids: newOrder.map((item) => item._id) });
  }

  const action = <AdminSectionButton onClick={onOpen}>New experience</AdminSectionButton>;

  if (isLoading && items.length === 0) {
    return (
      <AdminSection title="Experience" action={action}>
        <AdminSectionLoading />
      </AdminSection>
    );
  }

  if (isError && items.length === 0) {
    return (
      <AdminSection title="Experience" action={action}>
        <AdminSectionError message="We couldn't load your experience." onRetry={() => refetch()} />
      </AdminSection>
    );
  }

  return (
    <AdminSection title="Experience" count={items.length} action={action}>
      <div>
        {isError && (
          <AdminRefreshError
            message="Couldn't refresh the experience list."
            onRetry={() => refetch()}
          />
        )}

        {items.length === 0 && <AdminEmptyState>No experience yet.</AdminEmptyState>}

        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <DragCancel />
          <SortableContext
            items={items.map((item) => item._id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="border-t border-white/10">
              {items.map((item, index) => (
                <SortableItem
                  key={item._id}
                  id={item._id}
                  disabled={isSavingOrder}
                  className="border-b border-white/10"
                >
                  <button
                    type="button"
                    aria-label={`Edit ${item.title} at ${item.company}`}
                    className={cn(rowClasses, "no-cursor")}
                    onClick={() => onOpenEdit(item._id)}
                  >
                    <RowIndex index={index} />
                    <span className="min-w-0 flex-1">
                      <span className={cn("block", item.hide && "opacity-50")}>
                        <span className="text-primary block md:text-lg">{item.company}</span>
                        <span
                          className={cn(rowTitleClasses, "mt-2 text-2xl leading-tight md:text-3xl")}
                        >
                          {item.title}
                        </span>
                      </span>
                      <span className="mt-3 flex flex-wrap items-center gap-3 sm:hidden">
                        <span className="font-mono text-sm text-white/50">
                          {item.startDate} - {item.endDate || "Present"}
                        </span>
                        {item.hide && <HiddenTag />}
                      </span>
                    </span>
                    <span className="hidden shrink-0 flex-col items-end gap-2 pt-1 sm:flex">
                      <span className="font-mono text-sm text-white/50">
                        {item.startDate} - {item.endDate || "Present"}
                      </span>
                      {item.hide && <HiddenTag />}
                    </span>
                  </button>
                </SortableItem>
              ))}
            </div>
          </SortableContext>
        </DndContext>
      </div>
    </AdminSection>
  );
}
