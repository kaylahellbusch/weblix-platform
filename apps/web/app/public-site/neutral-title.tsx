"use client";

import { useEffect } from "react";

export function NeutralTitle({ title }: { title: string }) {
  useEffect(() => {
    document.title = title;
  }, [title]);

  return null;
}
