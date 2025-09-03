import { useState, useEffect } from 'react';
import { MapPin, Phone, Car } from 'lucide-react';
import { Community } from '@shared/schema';

interface CommunityMapProps {
  communities: Community[];
  selectedCommunity?: Community | null;
  onCommunitySelect: (community: Community) => void;
  onViewDetails: (community: Community) => void;
}

export function CommunityMap({ 
  communities, 
  selectedCommunity, 
  onCommunitySelect, 
  onViewDetails 
}: CommunityMapProps) {
  const [mapLoaded, setMapLoaded] = useState(false);
  const [hoveredCommunity, setHoveredCommunity] = useState<Community | null>(null);

  // Function to get approximate coordinates for communities by state
  const getStateCoordinates = (address: string): { lat: number; lng: number } => {
    const stateCoords: Record<string, { lat: number; lng: number }> = {
      'OH': { lat: 40.4173, lng: -82.9071 }, // Ohio
      'MI': { lat: 44.3148, lng: -85.6024 }, // Michigan  
      'IN': { lat: 39.7910, lng: -86.1480 }, // Indiana
      'IA': { lat: 42.0115, lng: -93.2105 }, // Iowa
      'TN': { lat: 35.7478, lng: -86.6923 }, // Tennessee
      'IL': { lat: 40.3363, lng: -89.0022 }, // Illinois
    };
    
    const stateMatch = address.match(/,\s*([A-Z]{2})\s*\d/);
    if (stateMatch) {
      const state = stateMatch[1];
      if (stateCoords[state]) {
        const baseCoords = stateCoords[state];
        // Add random offset for multiple communities in same state
        const randomOffset = () => (Math.random() - 0.5) * 2;
        return {
          lat: baseCoords.lat + randomOffset(),
          lng: baseCoords.lng + randomOffset()
        };
      }
    }
    
    return { lat: 39.8283, lng: -98.5795 }; // Default to center of US
  };

  // Create a visual map representation
  const communityPositions = communities.map(community => ({
    ...community,
    coords: getStateCoordinates(community.address)
  }));

  // Group communities by state for better visualization
  const communitiesByState = communities.reduce((acc, community) => {
    const stateMatch = community.address.match(/,\s*([A-Z]{2})\s*\d/);
    const state = stateMatch ? stateMatch[1] : 'Unknown';
    if (!acc[state]) acc[state] = [];
    acc[state].push(community);
    return acc;
  }, {} as Record<string, Community[]>);

  return (
    <div className="h-full w-full bg-gray-50 rounded-lg overflow-hidden">
      <div className="h-full flex">
        {/* State-based Community List */}
        <div className="w-1/3 border-r border-gray-200 bg-white overflow-y-auto">
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Communities by State</h3>
            <p className="text-sm text-gray-600">{communities.length} communities</p>
          </div>
          
          <div className="p-4 space-y-4">
            {Object.entries(communitiesByState).map(([state, stateCommunities]) => (
              <div key={state} className="space-y-2">
                <h4 className="font-medium text-gray-700 text-sm">{state} ({stateCommunities.length})</h4>
                <div className="space-y-1 pl-2">
                  {stateCommunities.map((community) => (
                    <div
                      key={community.id}
                      className={`p-2 rounded-lg cursor-pointer transition-colors ${
                        selectedCommunity?.id === community.id
                          ? 'bg-blue-100 border-blue-300 border'
                          : 'bg-gray-50 hover:bg-gray-100'
                      }`}
                      onClick={() => onCommunitySelect(community)}
                      onMouseEnter={() => setHoveredCommunity(community)}
                      onMouseLeave={() => setHoveredCommunity(null)}
                    >
                      <div className="flex items-start space-x-2">
                        <MapPin className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <h5 className="font-medium text-sm text-gray-900 truncate">
                            {community.name}
                          </h5>
                          <p className="text-xs text-gray-600 truncate">
                            {community.city}, {community.state}
                          </p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {community.careTypes.slice(0, 2).map((type) => (
                              <span
                                key={type}
                                className="px-1 py-0.5 bg-blue-100 text-blue-800 text-xs rounded"
                              >
                                {type}
                              </span>
                            ))}
                            {community.careTypes.length > 2 && (
                              <span className="text-xs text-gray-500">
                                +{community.careTypes.length - 2} more
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Community Details Panel */}
        <div className="flex-1 bg-white">
          {selectedCommunity ? (
            <div className="p-6 h-full overflow-y-auto">
              <div className="mb-4">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {selectedCommunity.name}
                </h3>
                <p className="text-gray-600 mb-4">{selectedCommunity.address}</p>
                
                <div className="flex flex-wrap gap-2 mb-4">
                  {selectedCommunity.careTypes.map((type) => (
                    <span
                      key={type}
                      className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
                    >
                      {type}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {selectedCommunity.phoneNumber && (
                  <div className="flex items-center space-x-2">
                    <Phone className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-700">{selectedCommunity.phoneNumber}</span>
                  </div>
                )}
                
                {selectedCommunity.shuttle && (
                  <div className="flex items-center space-x-2">
                    <Car className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-700">Shuttle: {selectedCommunity.shuttle}</span>
                  </div>
                )}
                
                {selectedCommunity.balconyPatio && (
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-700">Balcony: {selectedCommunity.balconyPatio}</span>
                  </div>
                )}
                
                {selectedCommunity.smoking && (
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-700">Smoking: {selectedCommunity.smoking}</span>
                  </div>
                )}
              </div>

              {selectedCommunity.whereabouts && (
                <div className="mb-6">
                  <h4 className="font-medium text-gray-900 mb-2">Location Details</h4>
                  <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">
                    {selectedCommunity.whereabouts}
                  </p>
                </div>
              )}

              {/* Pricing Information */}
              {Object.keys(selectedCommunity.pricing).length > 0 && (
                <div className="mb-6">
                  <h4 className="font-medium text-gray-900 mb-2">Pricing</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {Object.entries(selectedCommunity.pricing).map(([key, value]) => (
                      <div key={key} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                        <span className="text-sm text-gray-600">{key}:</span>
                        <span className="font-medium">{value.toString().startsWith('$') ? value : `$${value}`}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex space-x-2">
                <button
                  onClick={() => onViewDetails(selectedCommunity)}
                  className="flex-1 bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors"
                >
                  View Full Details
                </button>
                {selectedCommunity.specialistName && (
                  <button className="flex-1 bg-gray-500 text-white py-2 px-4 rounded-lg hover:bg-gray-600 transition-colors">
                    Contact {selectedCommunity.specialistName}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="p-6 h-full flex items-center justify-center">
              <div className="text-center">
                <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Community</h3>
                <p className="text-gray-600">Click on any community from the list to view details</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}