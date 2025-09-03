import { useState, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { MapPin, Phone, Building, Users, Car } from "lucide-react";
import { Header } from "@/components/header";
import { SearchFilters } from "@/components/search-filters";
import { CommunityCard } from "@/components/community-card-clean";
import { SpecialistCard } from "@/components/specialist-card";
import { CommunityDetailModal } from "@/components/community-detail-modal-complete";
import { CommunityMap } from "@/components/community-map";
import { InteractiveMap } from "@/components/interactive-map";
import { GoogleMaps } from "@/components/google-maps";
import { UploadModal } from "@/components/upload-modal";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Community, Specialist } from "@shared/schema";
import { searchData, filterCommunities } from "@/lib/search";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [currentView, setCurrentView] = useState<"communities" | "specialists" | "map">("communities");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterState, setFilterState] = useState("all");
  const [filterCareLevel, setFilterCareLevel] = useState("all");
  const [filterBrand, setFilterBrand] = useState("all");
  const [selectedCommunity, setSelectedCommunity] = useState<Community | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  
  const { toast } = useToast();

  const { data: communities = [], isLoading: communitiesLoading, refetch: refetchCommunities } = useQuery<Community[]>({
    queryKey: ["/api/communities"],
    staleTime: 0, // Always fetch fresh data
  });

  const { data: specialists = [], isLoading: specialistsLoading, refetch: refetchSpecialists } = useQuery<Specialist[]>({
    queryKey: ["/api/specialists"],
    staleTime: 0, // Always fetch fresh data
  });

  // Memoize filtered results to prevent infinite loops
  const filteredCommunities = useMemo(() => {
    let results = communities;
    
    // Apply search first
    if (searchQuery) {
      const searchResults = searchData(communities, specialists, searchQuery);
      results = searchResults.communities;
    }
    
    // Apply filters - convert "all" to empty string for proper filtering
    const actualFilters = {
      state: filterState === "all" ? "" : filterState,
      careLevel: filterCareLevel === "all" ? "" : filterCareLevel,
      brand: filterBrand === "all" ? "" : filterBrand,
    };
    
    return filterCommunities(results, actualFilters);
  }, [communities, specialists, searchQuery, filterState, filterCareLevel, filterBrand]);

  const filteredSpecialists = useMemo(() => {
    if (searchQuery) {
      const searchResults = searchData(communities, specialists, searchQuery);
      return searchResults.specialists;
    }
    return specialists;
  }, [specialists, searchQuery, communities]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleFilter = (newFilters: { state?: string; careLevel?: string; brand?: string }) => {
    if (newFilters.state !== undefined) setFilterState(newFilters.state);
    if (newFilters.careLevel !== undefined) setFilterCareLevel(newFilters.careLevel);
    if (newFilters.brand !== undefined) setFilterBrand(newFilters.brand);
  };

  const handleViewDetails = (community: Community) => {
    setSelectedCommunity(community);
    setShowDetailModal(true);
  };

  const handleContact = (community: Community) => {
    toast({
      title: "Contact Information",
      description: `Contacting ${community.specialistName || 'specialist'} for ${community.name}`,
    });
  };

  const handleSpecialistContact = (specialist: Specialist) => {
    toast({
      title: "Contact Information",
      description: `Contacting ${specialist.name}`,
    });
  };

  const handleViewSpecialistCommunities = (specialist: Specialist) => {
    // Set search query to specialist name to filter communities
    setSearchQuery(specialist.name);
    setCurrentView("communities");
  };

  const handleUploadComplete = () => {
    refetchCommunities();
    refetchSpecialists();
    toast({
      title: "Data refreshed",
      description: "Communities and specialists have been updated",
    });
  };

  const isLoading = communitiesLoading || specialistsLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="container mx-auto px-4 py-6">
        <SearchFilters
          onSearch={handleSearch}
          onFilter={handleFilter}
          onShowSpecialists={() => setCurrentView("specialists")}
          onShowUpload={() => setShowUploadModal(true)}
          filteredCount={filteredCommunities.length}
        />

        <Tabs value={currentView} onValueChange={(value) => setCurrentView(value as "communities" | "specialists" | "map")}>
          <div className="bg-white rounded-lg shadow-sm mb-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="communities" className="flex items-center space-x-2">
                <i className="fas fa-building"></i>
                <span>Communities</span>
              </TabsTrigger>
              <TabsTrigger value="map" className="flex items-center space-x-2">
                <i className="fas fa-map"></i>
                <span>Map View</span>
              </TabsTrigger>
              <TabsTrigger value="specialists" className="flex items-center space-x-2">
                <i className="fas fa-user-tie"></i>
                <span>Specialists</span>
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="communities">
            {filteredCommunities.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500">No communities found matching your criteria.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredCommunities.map((community) => (
                  <CommunityCard
                    key={community.id}
                    community={community}
                    onViewDetails={handleViewDetails}
                    onContact={handleContact}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="map">
            <div className="flex flex-col gap-6">
              {/* Google Maps - Full width and taller */}
              <div className="bg-white rounded-lg shadow-sm" style={{ height: '600px' }}>
                <GoogleMaps
                  communities={filteredCommunities}
                  selectedCommunity={selectedCommunity}
                  onCommunitySelect={(community) => setSelectedCommunity(community)}
                />
              </div>
              
              {/* Enhanced Community Details Panel - Expandable without scroll */}
              {selectedCommunity && (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                  <div className="p-6">
                    {/* Header Section */}
                    <div className="border-b border-gray-200 pb-4 mb-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="text-2xl font-bold text-gray-900 mb-2">
                            {selectedCommunity.name}
                          </h3>
                          <div className="flex items-center text-gray-600 mb-3">
                            <MapPin className="w-4 h-4 mr-2" />
                            <span className="text-sm">{selectedCommunity.address}</span>
                          </div>
                          
                          <div className="flex flex-wrap gap-2">
                            {selectedCommunity.careTypes?.map((type) => (
                              <span
                                key={type}
                                className="px-3 py-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm rounded-full font-medium shadow-sm"
                              >
                                {type}
                              </span>
                            ))}
                          </div>
                        </div>
                        
                        <div className="ml-4 text-right">
                          <div className="bg-blue-50 px-3 py-2 rounded-lg">
                            <div className="text-xs text-blue-600 font-medium">Community ID</div>
                            <div className="text-sm font-semibold text-blue-900">{selectedCommunity.id}</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Contact Information */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                      {selectedCommunity.phoneNumber && (
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <div className="flex items-center mb-2">
                            <Phone className="w-4 h-4 text-blue-500 mr-2" />
                            <span className="text-sm font-medium text-gray-700">Phone</span>
                          </div>
                          <a 
                            href={`tel:${selectedCommunity.phoneNumber}`}
                            className="text-lg font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                          >
                            {selectedCommunity.phoneNumber}
                          </a>
                        </div>
                      )}
                      
                      {selectedCommunity.specialistName && (
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <div className="flex items-center mb-2">
                            <Users className="w-4 h-4 text-green-500 mr-2" />
                            <span className="text-sm font-medium text-gray-700">Specialist</span>
                          </div>
                          <div className="text-lg font-semibold text-gray-900">
                            {selectedCommunity.specialistName}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Amenities & Services */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                      {selectedCommunity.shuttle && (
                        <div className="flex items-center p-3 bg-green-50 rounded-lg">
                          <Car className="w-5 h-5 text-green-600 mr-3" />
                          <div>
                            <div className="text-sm font-medium text-gray-700">Shuttle Service</div>
                            <div className="text-sm text-green-700">{selectedCommunity.shuttle}</div>
                          </div>
                        </div>
                      )}
                      
                      {selectedCommunity.balconyPatio && (
                        <div className="flex items-center p-3 bg-blue-50 rounded-lg">
                          <Building className="w-5 h-5 text-blue-600 mr-3" />
                          <div>
                            <div className="text-sm font-medium text-gray-700">Balcony/Patio</div>
                            <div className="text-sm text-blue-700">{selectedCommunity.balconyPatio}</div>
                          </div>
                        </div>
                      )}
                      

                    </div>

                    {/* Location Details */}
                    {selectedCommunity.whereabouts && (
                      <div className="mb-6">
                        <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                          <MapPin className="w-4 h-4 mr-2 text-gray-600" />
                          Location Details
                        </h4>
                        <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-4 rounded-lg border-l-4 border-blue-500">
                          <p className="text-sm text-gray-700 leading-relaxed">
                            {selectedCommunity.whereabouts}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Pricing Information */}
                    {selectedCommunity.pricing && Object.keys(selectedCommunity.pricing).length > 0 && (
                      <div className="mb-6">
                        <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                          <div className="w-4 h-4 mr-2 text-green-600">💰</div>
                          Pricing Information
                        </h4>
                        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                          {Object.entries(selectedCommunity.pricing).map(([key, value], index) => (
                            <div key={key} className={`flex justify-between items-center p-4 ${
                              index !== Object.keys(selectedCommunity.pricing!).length - 1 ? 'border-b border-gray-100' : ''
                            }`}>
                              <span className="text-sm font-medium text-gray-700">{key}</span>
                              <span className="text-lg font-bold text-green-600">{value.toString().startsWith('$') ? value : `$${value}`}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex space-x-3 pt-4 border-t border-gray-200">
                      <button
                        onClick={() => handleViewDetails(selectedCommunity)}
                        className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 px-6 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 font-medium shadow-sm flex items-center justify-center"
                      >
                        <Building className="w-4 h-4 mr-2" />
                        View Full Details
                      </button>
                      {selectedCommunity.specialistName && (
                        <button 
                          onClick={() => handleContact(selectedCommunity)}
                          className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white py-3 px-6 rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 font-medium shadow-sm flex items-center justify-center"
                        >
                          <Phone className="w-4 h-4 mr-2" />
                          Contact Specialist
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="specialists">
            {filteredSpecialists.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500">No specialists found matching your criteria.</p>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Community Specialists Directory</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredSpecialists.map((specialist) => (
                    <SpecialistCard
                      key={specialist.id}
                      specialist={specialist}
                      onContact={handleSpecialistContact}
                      onViewCommunities={handleViewSpecialistCommunities}
                    />
                  ))}
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      <CommunityDetailModal
        community={selectedCommunity}
        open={showDetailModal}
        onOpenChange={setShowDetailModal}
      />

      <UploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onUploadComplete={handleUploadComplete}
      />
    </div>
  );
}
