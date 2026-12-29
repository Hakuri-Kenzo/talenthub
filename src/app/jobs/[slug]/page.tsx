import type { Metadata } from "next";
import { JobDetail } from "@/components/job-detail";
import { seedJobs } from "@/lib/seed";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;
export const generateStaticParams = () => seedJobs.map((j) => ({ slug: j.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const j = seedJobs.find((x) => x.id === slug);
  return j ? { title: `${j.title} at ${j.company}`, description: j.summary } : {};
}

export default async function Page({ params }: Props) {
  return <JobDetail id={(await params).slug} />;
}
