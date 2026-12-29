"use client";

import { applications, jobs } from "@/lib/data";
import { useCollection } from "@/lib/collection";
import { StaffGate } from "../ui/staff-gate";
import { LoadError, LoadingRows } from "../ui/states";
import { Tabs } from "../ui/tabs";
import { Candidates } from "./candidates";
import { JobManager } from "./job-manager";
import { Overview } from "./overview";
import { Pipeline } from "./pipeline";

export function Workspace() {
  const posts = useCollection(jobs);
  const people = useCollection(applications);
  const reload = () => { void jobs.reload(); void applications.reload(); };
  return (
    <StaffGate onReady={reload} onReset={() => { jobs.resetDemo(); applications.resetDemo(); }}>
      {posts.status === "error" || people.status === "error" ? (
        <LoadError what="the workspace" detail={posts.error ?? people.error} onRetry={reload} />
      ) : posts.status === "loading" || people.status === "loading" ? (
        <LoadingRows />
      ) : (
        <Tabs label="Workspace sections" tabs={[
          { label: "Pipeline", count: people.rows.filter((a) => a.stage === "Applied").length, content: <Pipeline people={people.rows} posts={posts.rows} /> },
          { label: "Overview", content: <Overview people={people.rows} posts={posts.rows} /> },
          { label: "Jobs", count: posts.rows.filter((j) => j.status === "Open").length, content: <JobManager posts={posts.rows} people={people.rows} /> },
          { label: "Candidates", content: <Candidates people={people.rows} posts={posts.rows} /> },
        ]} />
      )}
    </StaffGate>
  );
}
