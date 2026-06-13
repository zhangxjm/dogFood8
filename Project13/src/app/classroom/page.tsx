"use client";

import { useRouter } from "next/navigation";
export default function ClassroomIndexPage() {
  const router = useRouter();
  router.push("/classroom/1");
  return null;
}
