import type { Metadata } from "next";
import { topicGroups } from "@/lib/topics";
import { GroupNotes } from "../_components/group-notes";

const group = topicGroups.find((item) => item.id === "react-next")!;

export const metadata: Metadata = { title: group.label, description: group.description };

export default function Page() {
  return <GroupNotes groupId="react-next" />;
}
