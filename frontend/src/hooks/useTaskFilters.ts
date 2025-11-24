import { useState } from "react";

export function useTaskFilters() {
  const [filters, setFilters] = useState({
    status: "",
    priority: "",
    assignedTo: "",
    q: "",
    sort: "-createdAt",
  });

  const update = (key: string, value: any) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  return { filters, update };
}
