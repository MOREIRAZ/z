import { notFound } from "next/navigation";
import type { Metadata } from "next";
import PublicProfile from "@/components/public/public-profile";
import { prisma } from "@/lib/prisma";

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = params;
  const linkHub = await prisma.linkHub.findUnique({
    where: { slug, isActive: true },
    include: { user: true },
  });

  if (!linkHub) {
    return {
      title: "Linkz Not Found",
    };
  }

  return {
    title: `${linkHub.name} - Linkz`,
    description: linkHub.bio || `Check out ${linkHub.name}'s links on Linkz`,
    openGraph: {
      title: `${linkHub.name} - Linkz`,
      description:
        linkHub.bio || `Check out ${linkHub.name}'s links on Linkz`,
      images: linkHub.avatar ? [linkHub.avatar] : [],
      type: "profile",
    },
  };
}

export default async function PublicProfilePage({ params }: Props) {
  const { slug } = await params;

  const linkHub = await prisma.linkHub.findUnique({
    where: { slug, isActive: true },
    include: {
      links: {
        where: { isActive: true },
        orderBy: { order: "asc" },
      },
    },
  });

  if (!linkHub) {
    notFound();
  }

  return <PublicProfile linkHub={linkHub} />;
}
