import { useState } from "react";
import { ArrowUpDown } from "lucide-react";
import { IssueBadge } from "./IssueBadge";
import type { FunnelRow } from "@/screens/Analytics/Analytics.type";

interface Props {
  data: FunnelRow[];
}

type SortKey = "id" | "funnel" | "audience" | "spent";

export const FunnelTable: React.FC<Props> = ({ data }) => {
  const [sortKey, setSortKey] = useState<SortKey>("id");
  const [ascending, setAscending] = useState<boolean>(true);

  const sorted = [...data].sort((a, b) => {
    const valA = a[sortKey];
    const valB = b[sortKey];

    if (typeof valA === "number" && typeof valB === "number") {
      return ascending ? valA - valB : valB - valA;
    }
    return ascending
      ? String(valA).localeCompare(String(valB))
      : String(valB).localeCompare(String(valA));
  });

  const toggleSort = (key: SortKey) => {
    if (key === sortKey) {
      setAscending(!ascending);
    } else {
      setSortKey(key);
      setAscending(true);
    }
  };

  return (
    <div className="rounded-md border overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-muted text-muted-foreground">
          <tr className="text-left">
            {[
              { key: "id", label: "" },
              { key: "funnel", label: "Funnel" },
              { key: "audience", label: "Audience" },
              { key: "spent", label: "Spent" },
              { key: "issues", label: "Issues" },
            ].map(({ key, label }) => (
              <th key={key} className="px-6 py-3 cursor-pointer" onClick={() => toggleSort(key as SortKey)}>
                <div className="flex items-center gap-1">
                  {label}
                  {["funnel", "audience", "spent", "issues"].includes(key) && <ArrowUpDown className="w-4 h-4" />}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((item) => (
            <tr
              key={`${item.funnel}-${item.stage}-${item.audience}-${item.spent}`}
              className="border-t"
            >
              <td className="px-6 py-3">
                <span className={`text-[14px] font-medium leading-[14px] text-[#020617] font-['Inter'] ${item.disable ? 'opacity-50 cursor-not-allowed' : ''}`}>{item.funnel}</span>
              </td>
              <td className="px-6 py-3">
                <span className={`text-sm font-normal leading-6 text-[#020617] font-['Inter'] ${item.disable ? 'opacity-50 cursor-not-allowed' : ''}`}>{item.stage}</span>
              </td>
              <td className="px-6 py-3">
                <span className={`text-sm font-normal leading-6 text-[#020617] font-['Inter'] ${item.disable ? 'opacity-50 cursor-not-allowed' : ''}`}>
                  {item.audience.toLocaleString()}
                </span>
              </td>
              <td className="px-6 py-3">
                <span className={`text-sm font-normal leading-6 text-[#020617] font-['Inter'] ${item.disable ? 'opacity-50 cursor-not-allowed' : ''}`}>
                  ${item.spent.toLocaleString()}
                </span>
              </td>
              <td className="px-6 py-3">
                {item.issues ? (
                  <IssueBadge count={item.issues.count} type={item.issues.type} />
                ) : (
                  <div className={`text-xs border rounded-md px-2 py-1 w-max ${item.disable ? 'border-gray-300 text-gray-400 cursor-not-allowed' : 'border-gray-500 text-black'}`}>-</div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
