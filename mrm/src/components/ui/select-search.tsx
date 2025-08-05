import React, { useState, useMemo } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';

// Mock shadcn/ui components - in a real project, these would be imported from your UI library
const Select = ({ children, value, onValueChange, ...props }) => {
  return (
    <div className="relative" {...props}>
      {React.Children.map(children, child => 
        React.cloneElement(child, { value, onValueChange })
      )}
    </div>
  );
};

const SelectTrigger = ({ children, className = "", ...props }) => (
  <button
    className={`flex h-10 w-full items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-gray-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    {...props}
  >
    {children}
    <ChevronDown className="h-4 w-4 opacity-50" />
  </button>
);

const SelectValue = ({ placeholder, value, options = [] }) => {
  const selectedOption = options.find(opt => opt.value === value);
  return (
    <span className={selectedOption ? "" : "text-gray-500"}>
      {selectedOption ? selectedOption.label : placeholder}
    </span>
  );
};

const SelectContent = ({ children, isOpen, onClose }) => {
  if (!isOpen) return null;
  
  return (
    <div className="absolute top-full left-0 right-0 z-50 mt-1 rounded-md border border-gray-200 bg-white">
      {children}
    </div>
  );
};

const SelectItem = ({ children, value, onSelect, isSelected }) => (
  <div
    className={`relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-gray-100 ${
      isSelected ? 'bg-gray-100' : ''
    }`}
    onClick={() => onSelect(value)}
  >
    {children}
    {isSelected && <Check className="ml-auto h-4 w-4" />}
  </div>
);

// Main SelectSearch Component
const SelectSearch = ({
  options = [],
  value,
  onValueChange,
  placeholder = "Select an option...",
  searchPlaceholder = "Search options...",
  className = "",
  disabled = false,
  emptyMessage = "No options found."
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Filter options based on search query
  const filteredOptions = useMemo(() => {
    if (!searchQuery.trim()) return options;
    
    return options.filter(option =>
      option.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      option.value.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [options, searchQuery]);

  const handleSelect = (selectedValue) => {
    onValueChange?.(selectedValue);
    setIsOpen(false);
    setSearchQuery("");
  };

  const handleToggle = () => {
    if (!disabled) {
      setIsOpen(!isOpen);
      if (!isOpen) {
        setSearchQuery("");
      }
    }
  };

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (isOpen && !event.target.closest('.select-search-container')) {
        setIsOpen(false);
        setSearchQuery("");
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  return (
    <div className={`select-search-container ${className}`}>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger 
          onClick={handleToggle}
          disabled={disabled}
          className={disabled ? "opacity-50 cursor-not-allowed outline-none focus:no-underline" : "outline-none foucs:ring-0"}
        >
          <SelectValue 
            placeholder={placeholder} 
            value={value} 
            options={options}
          />
        </SelectTrigger>
        
        <SelectContent isOpen={isOpen} onClose={() => setIsOpen(false)}>
          {/* Search Input */}
          <div className="flex items-center border-b border-gray-200 px-3 py-2">
            <Search className="mr-2 h-4 w-4 text-gray-400 " />
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 outline-none text-sm placeholder:text-gray-400"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
          
          {/* Options List */}
          <div className="max-h-60 overflow-auto p-1">
            {filteredOptions.length === 0 ? (
              <div className="px-2 py-6 text-center text-sm text-gray-500">
                {emptyMessage}
              </div>
            ) : (
              filteredOptions.map((option) => (
                <SelectItem
                  key={option.value}
                  value={option.value}
                  onSelect={handleSelect}
                  isSelected={value === option.value}
                >
                  {option.label}
                </SelectItem>
              ))
            )}
          </div>
        </SelectContent>
      </Select>
    </div>
  );
};


export default SelectSearch;
export { Select, SelectTrigger, SelectValue, SelectContent, SelectItem, SelectSearch };