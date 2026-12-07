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
  rectSortingStrategy,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { useQueryClient } from "@tanstack/react-query";
import Image from "next/image";

import AdminSectionButton from "@/src/components/admin-section-button";
import { HiddenTag, rowTitleClasses } from "@/src/features/admin/shared/admin-list";
import AdminSection, {
  AdminEmptyState,
  AdminRefreshError,
  AdminSectionError,
  AdminSectionLoading,
} from "@/src/features/admin/shared/admin-section";
import { useSyncedState } from "@/src/hooks/useSyncedState";
import { cn } from "@/src/lib/utils";

import { useGetStack } from "./api/use-get-stack";
import { useNewStack } from "./state/use-new-stack";
import { useOpenStack } from "./state/use-open-stack";

type StackItem = {
  _id: string;
  name: string;
  icon: string;
  type: string;
  hide: boolean;
  sortIndex: number;
};

type StackGroup = {
  type: string;
  items: StackItem[];
};

const stackTypeLabels: Record<string, string> = {
  frontend: "Front-End",
  backend: "Back-End",
  mobile: "Mobile",
  testing: "Testing",
  tools: "Tools",
  studying: "Studying",
};

export default function StackSection() {
  const { isLoading, isError, refetch } = useGetStack(true);
  const { onOpen } = useNewStack();
  const { onOpen: onOpenEdit } = useOpenStack();
  const queryClient = useQueryClient();
  const { mutate: reorder, isPending: isSavingOrder } = useReorder(["stack", true]);
  const [localStack, setLocalStack] = useSyncedState<StackGroup[]>(["stack", true], []);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  function handleDragEnd(type: string, event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const group = localStack.find((g) => g.type === type);
    if (!group) return;
    const oldIndex = group.items.findIndex((item) => item._id === active.id);
    const newIndex = group.items.findIndex((item) => item._id === over.id);
    const reorderedIds = arrayMove(group.items, oldIndex, newIndex).map((item) => item._id);

    setLocalStack((prev) => {
      const newStack = prev.map((g) =>
        g.type === type ? { ...g, items: arrayMove(g.items, oldIndex, newIndex) } : g
      );
      queryClient.setQueryData(["stack", true], newStack);
      return newStack;
    });

    reorder({ ids: reorderedIds });
  }

  const action = <AdminSectionButton onClick={onOpen}>New skill</AdminSectionButton>;

  if (isLoading && localStack.length === 0) {
    return (
      <AdminSection title="Stack" action={action}>
        <AdminSectionLoading />
      </AdminSection>
    );
  }

  if (isError && localStack.length === 0) {
    return (
      <AdminSection title="Stack" action={action}>
        <AdminSectionError message="We couldn't load your stack." onRetry={() => refetch()} />
      </AdminSection>
    );
  }

  return (
    <AdminSection
      title="Stack"
      count={localStack.reduce((total, group) => total + group.items.length, 0)}
      action={action}
      id="my-stack"
    >
      <div>
        {isError && (
          <AdminRefreshError message="Couldn't refresh the stack." onRetry={() => refetch()} />
        )}

        {localStack.length === 0 && <AdminEmptyState>No skills yet.</AdminEmptyState>}

        <div className="border-t border-white/10">
          {localStack.map(({ type, items }) => (
            <div
              className="grid gap-6 border-b border-white/10 py-10 md:grid-cols-12 md:gap-10"
              key={type}
            >
              <h2 className="flex items-baseline gap-3 md:col-span-4">
                <span className="font-anton text-4xl leading-none uppercase md:text-5xl">
                  {stackTypeLabels[type] ?? type}
                </span>
                <span className="text-primary font-mono text-xs">
                  ({items.length.toString().padStart(2, "0")})
                </span>
              </h2>

              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={(event) => handleDragEnd(type, event)}
              >
                <DragCancel />
                <SortableContext
                  items={items.map((item) => item._id)}
                  strategy={rectSortingStrategy}
                >
                  <div className="flex flex-wrap content-start gap-3 md:col-span-8">
                    {items.map((item) => (
                      <SortableItem
                        key={item._id}
                        id={item._id}
                        variant="chip"
                        disabled={isSavingOrder}
                      >
                        <button
                          type="button"
                          aria-label={`Edit ${item.name}`}
                          className="group/row focus-visible:outline-primary flex items-center gap-3 rounded-r-md py-2.5 pr-4 pl-1 focus-visible:outline-2 focus-visible:-outline-offset-2"
                          onClick={() => onOpenEdit(item._id)}
                        >
                          <span
                            className={cn(
                              "flex items-center gap-3",
                              item.hide && "opacity-40 grayscale"
                            )}
                          >
                            <Image
                              src={item.icon}
                              alt=""
                              width={28}
                              height={28}
                              className="size-7 object-contain"
                            />
                            <span className={rowTitleClasses}>{item.name}</span>
                          </span>
                          {item.hide && <HiddenTag />}
                        </button>
                      </SortableItem>
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            </div>
          ))}
        </div>
      </div>
    </AdminSection>
  );
}
