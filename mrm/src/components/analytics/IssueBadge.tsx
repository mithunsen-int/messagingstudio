import React from "react";
import clsx from "clsx";
import type { FunnelIssueType } from "@/screens/Analytics/Analytics.type";

interface Props {
  count: number;
  type: FunnelIssueType;
}

export const IssueBadge: React.FC<Props> = ({ count, type }) => {
  const colors: Record<FunnelIssueType, string> = {
    Reported: "border-pink-700 text-pink-700",
    Disconnected: "border-orange-500 text-orange-500",
    Undelivered: "border-pink-600 text-pink-600",
  };

  return (
    <div className={clsx("flex items-center border px-2 py-1 rounded-md text-xs font-semibold w-max", colors[type])}>
      <span className="mr-1">{count}</span>
      {type}
    </div>
  );
};
