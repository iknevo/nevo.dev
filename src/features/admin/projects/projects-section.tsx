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
import { useEffect, useState } from "react";

import AdminSectionButton from "@/src/components/admin-section-button";
import ProjectImageModal from "@/src/components/project-image-modal";
import AdminSection, {
  AdminEmptyState,
  AdminRefreshError,
  AdminSectionError,
  AdminSectionLoading,
} from "@/src/features/admin/shared/admin-section";
import { useGetProjects } from "@/src/features/projects/api/use-get-projects";
import { useSyncedState } from "@/src/hooks/useSyncedState";
import { ProjectResponse } from "@/src/types";

import ProjectRow from "./project-row";
import { useNewProject } from "./state/use-new-project";

export default function ProjectsSection() {
  const { isLoading, isError, refetch } = useGetProjects(true);
  const { onOpen } = useNewProject();
  const queryClient = useQueryClient();
  const { mutate: reorder, isPending: isSavingOrder } = useReorder(["projects", true]);
  const [items, setItems] = useSyncedState<ProjectResponse[]>(["projects", true], []);
  const [modal, setModal] = useState({ active: false, index: 0 });

  useEffect(() => {
    document.documentElement.classList.toggle("cursor-hidden", modal.active);
    return () => document.documentElement.classList.remove("cursor-hidden");
  }, [modal.active]);

  const showImage = (index: number) => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    setModal({ active: true, index });
  };
  const hideImage = () => setModal((current) => ({ ...current, active: false }));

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
    queryClient.setQueryData(["projects", true], newOrder);

    reorder({ ids: newOrder.map((item) => item._id) });
  }

  const action = <AdminSectionButton onClick={onOpen}>New project</AdminSectionButton>;

  if (isLoading && items.length === 0) {
    return (
      <AdminSection title="Projects" action={action}>
        <AdminSectionLoading />
      </AdminSection>
    );
  }

  if (isError && items.length === 0) {
    return (
      <AdminSection title="Projects" action={action}>
        <AdminSectionError message="We couldn't load your projects." onRetry={() => refetch()} />
      </AdminSection>
    );
  }

  return (
    <AdminSection title="Projects" count={items.length} action={action}>
      {isError && (
        <AdminRefreshError message="Couldn't refresh the project list." onRetry={() => refetch()} />
      )}

      {items.length === 0 && <AdminEmptyState>No projects yet.</AdminEmptyState>}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={hideImage}
        onDragEnd={handleDragEnd}
      >
        <DragCancel />
        <SortableContext
          items={items.map((item) => item._id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="relative">
            <ProjectImageModal modal={modal} projects={items} label="Edit" />
            <div className="border-t border-white/10">
              {items.map((project, index) => (
                <SortableItem
                  key={project._id}
                  id={project._id}
                  disabled={isSavingOrder}
                  className="border-b border-white/10"
                >
                  <ProjectRow
                    project={project}
                    index={index}
                    onEnter={() => showImage(index)}
                    onLeave={hideImage}
                  />
                </SortableItem>
              ))}
            </div>
          </div>
        </SortableContext>
      </DndContext>
    </AdminSection>
  );
}
