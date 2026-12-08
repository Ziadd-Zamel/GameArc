"use client";

import { useTranslations } from "next-intl";
import { debounce, parseAsString, useQueryStates } from "nuqs";
import { FiSearch } from "react-icons/fi";
import { Input } from "@/components/ui/input";

type FilterSearchProps = {
  inputClasses?: string;
  inputPlaceholder?: string;
  filterName?: string;
};

export default function FilterSearch({
  inputClasses,
  inputPlaceholder,
  filterName = "search",
}: FilterSearchProps) {
  // Translation
  const t = useTranslations();

  // Query State — a new search drops the current page so the list starts at the first page
  const [query, setQuery] = useQueryStates(
    {
      [filterName]: parseAsString,
      page: parseAsString,
      per_page: parseAsString,
    },
    {
      limitUrlUpdates: debounce(200),
      shallow: false,
      history: "push",
    },
  );
  const search = query[filterName];

  return (
    <div className="relative group w-full sm:max-w-70">
      <Input
        type="text"
        placeholder={t(inputPlaceholder || "Common.search")}
        className={inputClasses}
        value={search ?? ""}
        onChange={(e) =>
          void setQuery({
            [filterName]: e.target.value || null,
            page: null,
            per_page: null,
          })
        }
        inputSize="dashboard"
        startIcon={
          <FiSearch className="text-weaker" size={16} />
        }
      />
    </div>
  );
}
