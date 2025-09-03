import { useState } from "react";
import { Search, Upload, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface SearchFiltersProps {
  onSearch: (query: string) => void;
  onFilter: (filters: { state?: string; careLevel?: string; brand?: string }) => void;
  onShowSpecialists: () => void;
  onShowUpload: () => void;
  filteredCount: number;
}

export function SearchFilters({ 
  onSearch, 
  onFilter, 
  onShowSpecialists, 
  onShowUpload,
  filteredCount 
}: SearchFiltersProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState({
    state: "all",
    careLevel: "all",
    brand: "all"
  });

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    onSearch(value);
  };

  const handleFilterChange = (key: string, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilter(newFilters);
  };

  const clearFilters = () => {
    const clearedFilters = { state: "all", careLevel: "all", brand: "all" };
    setFilters(clearedFilters);
    onFilter(clearedFilters);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
      <div className="flex flex-col lg:flex-row gap-4 mb-4">
        {/* Search Bar */}
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Search communities, specialists, or locations..."
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        
        {/* Quick Actions */}
        <div className="flex space-x-2">
          <Button onClick={onShowSpecialists} className="flex items-center space-x-2">
            <Users className="w-4 h-4" />
            <span>Specialists</span>
          </Button>
          <Button 
            onClick={onShowUpload} 
            variant="secondary" 
            className="flex items-center space-x-2 bg-accent hover:bg-accent/90"
          >
            <Upload className="w-4 h-4" />
            <span>Upload CSV</span>
          </Button>
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex flex-wrap gap-2 mb-4">
        <div className="flex items-center space-x-2">
          <span className="text-sm font-medium text-gray-700">Filters:</span>
        </div>
        
        {/* State Filter */}
        <Select value={filters.state} onValueChange={(value) => handleFilterChange("state", value)}>
          <SelectTrigger className="w-32">
            <SelectValue placeholder="All States" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All States</SelectItem>
            <SelectItem value="MI">Michigan</SelectItem>
            <SelectItem value="OH">Ohio</SelectItem>
            <SelectItem value="IN">Indiana</SelectItem>
            <SelectItem value="IL">Illinois</SelectItem>
            <SelectItem value="IA">Iowa</SelectItem>
            <SelectItem value="WI">Wisconsin</SelectItem>
            <SelectItem value="TN">Tennessee</SelectItem>
            <SelectItem value="KY">Kentucky</SelectItem>
            <SelectItem value="MA">Massachusetts</SelectItem>
          </SelectContent>
        </Select>

        {/* Care Level Filter */}
        <Select value={filters.careLevel} onValueChange={(value) => handleFilterChange("careLevel", value)}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="All Care Levels" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Care Levels</SelectItem>
            <SelectItem value="IL">Independent Living</SelectItem>
            <SelectItem value="AL">Assisted Living</SelectItem>
            <SelectItem value="MC">Memory Care</SelectItem>
            <SelectItem value="AA">Active Adult</SelectItem>
            <SelectItem value="EL">Enhanced Living</SelectItem>
          </SelectContent>
        </Select>

        {/* Brand Filter */}
        <Select value={filters.brand} onValueChange={(value) => handleFilterChange("brand", value)}>
          <SelectTrigger className="w-32">
            <SelectValue placeholder="All Brands" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Brands</SelectItem>
            <SelectItem value="SP">StoryPoint</SelectItem>
            <SelectItem value="IV">Independence Village</SelectItem>
            <SelectItem value="DB">Danbury</SelectItem>
            <SelectItem value="Other">Other</SelectItem>
          </SelectContent>
        </Select>

        {/* Clear Filters */}
        <Button variant="link" onClick={clearFilters} className="text-sm text-gray-500 hover:text-gray-700">
          Clear all
        </Button>
      </div>

      {/* Results Count */}
      <div className="text-sm text-gray-600">
        {filteredCount} communities found
      </div>
    </div>
  );
}
