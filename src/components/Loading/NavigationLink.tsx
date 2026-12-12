"use client";

import Link, { useLinkStatus } from "next/link";
import { createPortal } from "react-dom";
import type { ComponentProps } from "react";
import Loading from "./Loading";

function PendingNavigation() {
  const { pending } = useLinkStatus();
  return pending ? createPortal(<Loading />, document.body) : null;
}

export default function NavigationLink({ children, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link {...props}>
      {children}
      <PendingNavigation />
    </Link>
  );
}
