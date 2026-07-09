import { Search } from "lucide-react";

const SearchInput = ({ value, onChange, placeholder = "Search…" }) => (
  <div className="relative">
    <Search
      size={16}
      className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
    />
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-border bg-white focus:border-teal outline-none transition"
    />
  </div>
);

export default SearchInput;
