import type { Metadata } from "next";
import { WorldContact } from "@/components/world/contact";

export const metadata: Metadata = { title: "Contact · Sudabeh", description: "Write to Sudabeh Zolfi Khorram, product designer, about a role, a project or a question. Every message gets read." };

export default function ContactPage() {
  return <WorldContact />;
}
