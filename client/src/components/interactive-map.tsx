import { useState, useMemo, useEffect, useRef } from 'react';
import { MapPin, Phone, Building, Users, Clock, Search } from 'lucide-react';
import { Community } from '@shared/schema';
import 'leaflet/dist/leaflet.css';

interface InteractiveMapProps {
  communities: Community[];
  selectedCommunity?: Community | null;
  onCommunitySelect: (community: Community) => void;
}

// State coordinates for US states
const stateCoordinates: Record<string, [number, number]> = {
  'OH': [39.9612, -82.9988],
  'MI': [44.3148, -85.6024],
  'IN': [40.2732, -86.1349],
  'IA': [41.8780, -93.0977],
  'TN': [35.7478, -86.7923],
  'IL': [40.3363, -89.0022],
  'WI': [44.2619, -89.6165],
  'KS': [38.5266, -96.7265],
  'PA': [40.5908, -77.2098],
  'NY': [42.1657, -74.9481],
  'FL': [27.7663, -81.6868],
  'GA': [33.0406, -83.6431],
  'NC': [35.6301, -79.8064],
  'SC': [33.8569, -80.945],
  'VA': [37.7693, -78.17],
  'MD': [39.0639, -76.8021],
  'TX': [31.0545, -97.5635],
  'CA': [36.1162, -119.6816],
  'NV': [38.3135, -117.0554],
  'AZ': [33.7298, -111.4312],
  'CO': [39.0598, -105.3111],
  'NM': [34.8405, -106.2485],
  'UT': [40.1500, -111.8947],
  'WY': [42.7559, -107.3025],
  'MT': [47.0527, -110.2140],
  'ID': [44.2405, -114.4788],
  'WA': [47.0379, -121.2017],
  'OR': [44.5672, -122.1269],
  'AK': [61.3025, -152.7763],
  'HI': [21.0943, -157.4983],
  'ME': [44.6939, -69.3819],
  'NH': [43.4525, -71.5639],
  'VT': [44.0459, -72.7107],
  'MA': [42.2352, -71.0275],
  'CT': [41.5978, -72.7554],
  'RI': [41.6809, -71.5118],
  'NJ': [40.2989, -74.5210],
  'DE': [39.3185, -75.5071],
  'AL': [32.3668, -86.7999],
  'MS': [32.7673, -89.6812],
  'AR': [34.9513, -92.3809],
  'LA': [31.1695, -91.8678],
  'OK': [35.5653, -96.9289],
  'MO': [38.4561, -92.2884],
  'KY': [37.6690, -84.6701],
  'WV': [38.4912, -80.9545],
  'MN': [45.6945, -93.9002],
  'ND': [47.5289, -99.7840],
  'SD': [44.2998, -99.4388],
  'NE': [41.1254, -98.2681],
};

export function InteractiveMap({ communities, selectedCommunity, onCommunitySelect }: InteractiveMapProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterState, setFilterState] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);

  // Filter communities based on search and state
  const filteredCommunities = useMemo(() => {
    let filtered = communities;
    
    if (searchTerm) {
      filtered = filtered.filter(c => 
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.careTypes.some(type => type.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
    
    if (filterState !== 'all') {
      filtered = filtered.filter(c => c.state === filterState);
    }
    
    return filtered;
  }, [communities, searchTerm, filterState]);

  // Get unique states for filter
  const availableStates = useMemo(() => {
    const states = [...new Set(communities.map(c => c.state))].sort();
    return states;
  }, [communities]);

  // Initialize Leaflet map
  useEffect(() => {
    if (!mapRef.current) return;

    const initMap = async () => {
      try {
        const L = await import('leaflet');
        
        // Fix for default markers in Leaflet with webpack
        delete (L.Icon.Default.prototype as any)._getIconUrl;
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
          iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
          shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
        });

        // Create map centered on US
        const map = L.map(mapRef.current!).setView([39.8283, -98.5795], 4);

        // Add tile layer
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors'
        }).addTo(map);

        leafletMapRef.current = map;
        setIsLoading(false);
        console.log('Map initialized successfully');
      } catch (error) {
        console.error('Error initializing map:', error);
        setIsLoading(false);
      }
    };

    initMap();

    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
      }
    };
  }, []);

  // Update markers when communities change
  useEffect(() => {
    if (!leafletMapRef.current || isLoading) return;

    const updateMarkers = async () => {
      const L = await import('leaflet');
      
      // Clear existing markers
      markersRef.current.forEach(marker => {
        leafletMapRef.current.removeLayer(marker);
      });
      markersRef.current = [];

      // Add new markers
      filteredCommunities.forEach(community => {
        const stateCoords = stateCoordinates[community.state];
        if (!stateCoords) return;

        // Add some random offset to avoid overlapping markers
        const lat = stateCoords[0] + (Math.random() - 0.5) * 0.5;
        const lng = stateCoords[1] + (Math.random() - 0.5) * 0.5;

        const marker = L.marker([lat, lng])
          .addTo(leafletMapRef.current)
          .bindPopup(`
            <div class="p-2">
              <h3 class="font-bold text-sm">${community.name}</h3>
              <p class="text-xs text-gray-600">${community.city}, ${community.state}</p>
              <p class="text-xs text-gray-500 mt-1">${community.careTypes.join(', ')}</p>
              ${community.phoneNumber ? `<p class="text-xs text-gray-500">${community.phoneNumber}</p>` : ''}
            </div>
          `)
          .on('click', () => {
            onCommunitySelect(community);
          });

        markersRef.current.push(marker);
      });
    };

    updateMarkers();
  }, [filteredCommunities, onCommunitySelect, isLoading]);

  // Highlight selected community
  useEffect(() => {
    if (!selectedCommunity || !leafletMapRef.current) return;

    const stateCoords = stateCoordinates[selectedCommunity.state];
    if (stateCoords) {
      leafletMapRef.current.setView(stateCoords, 8);
    }
  }, [selectedCommunity]);

  return (
    <div className="w-full h-full bg-white rounded-lg overflow-hidden shadow-sm border border-gray-200">
      {/* Controls Header */}
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search communities..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={filterState}
            onChange={(e) => setFilterState(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All States</option>
            {availableStates.map(state => (
              <option key={state} value={state}>{state}</option>
            ))}
          </select>
          <div className="text-sm text-gray-600 whitespace-nowrap">
            {filteredCommunities.length} of {communities.length} communities
          </div>
        </div>
      </div>

      {/* Map Container */}
      <div className="relative h-full">
        {isLoading && (
          <div className="absolute inset-0 bg-gray-100 flex items-center justify-center z-10">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
              <p className="text-sm text-gray-600">Loading map...</p>
            </div>
          </div>
        )}
        <div ref={mapRef} className="w-full h-full min-h-[400px]" />
      </div>
    </div>
  );
}