import { Metadata } from "next";

import ProjectDetails from "@/src/components/project-details";
import { getProject, notFoundOn404 } from "@/src/lib/server-api";
import { shareMetadata } from "@/src/lib/share-metadata";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  try {
    const project = await getProject(id);
    return {
      title: project.name,
      description: project.description,
      alternates: {
        canonical: `/projects/${project.slug}`,
      },
      ...shareMetadata({
        title: project.name,
        description: project.description,
        path: `/projects/${project.slug}`,
        image: project.thumbnail,
      }),
    };
  } catch {
    return {
      title: "Project Not Found",
    };
  }
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  await notFoundOn404(getProject(id));
  return <ProjectDetails key={id} id={id} />;
}
