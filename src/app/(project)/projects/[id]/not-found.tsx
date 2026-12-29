"use client";

import { useParams } from "next/navigation";

import ProjectDetails from "@/src/components/project-details";

export default function ProjectNotFound() {
  const { id } = useParams<{ id: string }>();
  return <ProjectDetails id={id} />;
}
