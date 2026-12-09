"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";

export function CancelPostButton({ postId }: { postId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={() => {
        startTransition(async () => {
          await fetch(`/api/posts/${postId}/cancel`, { method: "POST" });
          router.refresh();
        });
      }}
    >
      {pending ? "Canceling…" : "Cancel"}
    </Button>
  );
}
