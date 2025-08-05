import React from "react";
import type { CPXMetricRow } from "@/screens/Analytics/Analytics.type";

interface Props {
  data: CPXMetricRow[];
}

export const CPXTable: React.FC<Props> = ({ data }) => {
  return (
    <div className="rounded-lg overflow-hidden border">
      <table className="w-full text-sm text-left border-collapse">
        <thead className="bg-muted text-muted-foreground">
          <tr>
            <th className="px-6 py-3"> </th>
            <th className="px-6 py-3">CPI</th>
            <th className="px-6 py-3">CPL</th>
            <th className="px-6 py-3">CPA</th>
            <th className="px-6 py-3">CPC</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row.label} className="bg-background text-foreground">
              <td className="px-6 py-3 font-medium">{row.label}</td>
              <td className="px-6 py-3">${row.cpi}</td>
              <td className="px-6 py-3">${row.cpl}</td>
              <td className="px-6 py-3">${row.cpa}</td>
              <td className="px-6 py-3">${row.cpc}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
