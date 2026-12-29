import { Compass } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Empty } from "@/components/ui/states";

export default function NotFound() {
  return <div className="mx-auto max-w-4xl px-5 pt-16"><Empty icon={Compass} title="There is no page at this address" body="The link may be old or mistyped."><ButtonLink href="/jobs/">Find a job</ButtonLink></Empty></div>;
}
