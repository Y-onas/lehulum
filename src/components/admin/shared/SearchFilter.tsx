import { Search, Plus } from 'lucide-react';
import { useNavigate } from 'react-router';

interface SearchFilterProps {
  search: string;
  onSearch: (v: string) => void;
  filterOptions?: { value: string; label: string }[];
  filterValue?: string;
  onFilterChange?: (v: string) => void;
  createLabel?: string;
  createTo?: string;
  onCreate?: () => void;
}

export default function SearchFilter({
  search, onSearch, filterOptions, filterValue, onFilterChange,
  createLabel, createTo, onCreate
}: SearchFilterProps) {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 mb-4">
      <div className="relative flex-1 w-full">
        <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Search..."
          className="w-full pl-8 pr-3 py-1.5 bg-white border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow transition-colors"
        />
      </div>
      {filterOptions && onFilterChange && (
        <select
          value={filterValue}
          onChange={(e) => onFilterChange(e.target.value)}
          className="px-3 py-1.5 bg-white border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
        >
          {filterOptions.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      )}
      {(createLabel || onCreate) && (
        <button
          onClick={() => {
            if (onCreate) onCreate();
            else if (createTo) navigate(createTo);
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-yellow hover:bg-[#E0B000] text-brand-black text-[12px] font-medium rounded-md transition-colors"
        >
          <Plus size={14} />
          <span>{createLabel}</span>
        </button>
      )}
    </div>
  );
}
