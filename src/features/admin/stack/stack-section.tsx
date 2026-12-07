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
import { EyeOff } from "lucide-react";
import Image from "next/image";

import AdminSectionButton from "@/src/components/admin-section-button";
import { rowTitleClasses } from "@/src/features/admin/shared/admin-list";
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

        <div className="space-y-16">
          {localStack.map(({ type, items }) => (
            <section key={type} className="space-y-6">
              <h2 className="flex items-baseline gap-3 border-b border-white/10 pb-4">
                <span className="font-anton text-3xl leading-none uppercase md:text-4xl">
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
                  <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
                    {items.map((item) => (
                      <SortableItem
                        key={item._id}
                        id={item._id}
                        variant="tile"
                        disabled={isSavingOrder}
                      >
                        <button
                          type="button"
                          aria-label={`Edit ${item.name}${item.hide ? " (hidden)" : ""}`}
                          className="group/row focus-visible:outline-primary flex w-full flex-col items-center gap-4 rounded-lg px-3 pt-7 pb-5 focus-visible:outline-2 focus-visible:-outline-offset-2"
                          onClick={() => onOpenEdit(item._id)}
                        >
                          <span
                            className={cn(
                              "flex size-12 items-center justify-center transition-transform duration-500 group-hover/row:scale-110 md:size-14",
                              item.hide && "opacity-40 grayscale"
                            )}
                          >
                            <Image
                              src={item.icon}
                              alt=""
                              width={56}
                              height={56}
                              quality={100}
                              className="size-full object-contain"
                            />
                          </span>
                          <span
                            className={cn(
                              rowTitleClasses,
                              "max-w-full text-center text-sm md:text-base",
                              item.hide && "opacity-50"
                            )}
                          >
                            {item.name}
                          </span>
                        </button>
                        {item.hide && (
                          <span
                            title="Hidden from the site"
                            className="pointer-events-none absolute top-2.5 right-2.5 text-white/40"
                          >
                            <EyeOff aria-hidden="true" className="size-3.5" />
                          </span>
                        )}
                      </SortableItem>
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            </section>
          ))}
        </div>
      </div>
    </AdminSection>
  );
}
