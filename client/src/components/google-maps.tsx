import { useState, useEffect, useRef, useCallback } from 'react';
import { Community } from '@shared/schema';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MapPin, Navigation, Layers, Search } from 'lucide-react';

interface GoogleMapsProps {
  communities: Community[];
  selectedCommunity?: Community | null;
  onCommunitySelect: (community: Community) => void;
}

declare global {
  interface Window {
    google: any;
    initMap: () => void;
  }
}

export function GoogleMaps({ communities, selectedCommunity, onCommunitySelect }: GoogleMapsProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const googleMapRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const infoWindowRef = useRef<any>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapType, setMapType] = useState<'roadmap' | 'satellite' | 'hybrid' | 'terrain'>('roadmap');
  const [searchTerm, setSearchTerm] = useState('');

  const initializeMap = useCallback(() => {
    if (!mapRef.current || !window.google) {
      console.log('Cannot initialize map:', { hasMapRef: !!mapRef.current, hasGoogle: !!window.google });
      return;
    }

    console.log('Initializing Google Map');
    
    // Initialize map centered on the US
    googleMapRef.current = new window.google.maps.Map(mapRef.current, {
      zoom: 6,
      center: { lat: 39.8283, lng: -98.5795 }, // Center of US
      mapTypeId: mapType,
      streetViewControl: true,
      fullscreenControl: true,
      mapTypeControl: true,
      zoomControl: true,
    });

    // Initialize info window
    infoWindowRef.current = new window.google.maps.InfoWindow();

    console.log('Map initialized successfully');
    setMapLoaded(true);
  }, [mapType]);
  
  const loadGoogleMapsScript = useCallback((apiKey: string) => {
    // Check if Google Maps is already loaded
    if (window.google && window.google.maps) {
      console.log('Google Maps already loaded, checking if map is initialized');
      if (!googleMapRef.current) {
        initializeMap();
      }
      return;
    }

    // Check if script is already being loaded
    const existingScript = document.querySelector('script[src*="maps.googleapis.com"]');
    if (existingScript) {
      console.log('Google Maps script already exists in DOM');
      return;
    }

    // Load Google Maps script
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
    script.async = true;
    script.defer = true;
    
    window.initMap = initializeMap;
    script.onload = () => {
      console.log('Google Maps script loaded');
      initializeMap();
    };
    
    document.head.appendChild(script);
  }, [initializeMap]);
  
  // Initialize Google Maps
  useEffect(() => {
    // For development, we'll load the key from the server-side env
    fetch('/api/google-maps-key')
      .then(res => res.json())
      .then(data => {
        if (!data.apiKey) {
          console.error('Google Maps API key not available');
          return;
        }
        
        loadGoogleMapsScript(data.apiKey);
      })
      .catch(() => {
        console.error('Failed to get Google Maps API key');
      });
  }, [loadGoogleMapsScript]);

  // Update markers when communities change
  useEffect(() => {
    if (!googleMapRef.current || !mapLoaded) {
      console.log('Map not ready:', { mapRef: !!googleMapRef.current, mapLoaded });
      return;
    }

    console.log('Updating markers for', communities.length, 'communities');

    // Clear existing markers
    markersRef.current.forEach(marker => marker.setMap(null));
    markersRef.current = [];

    // Filter communities based on search
    const filteredCommunities = communities.filter(community =>
      !searchTerm || 
      community.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      community.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      community.state?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    console.log('Filtered communities:', filteredCommunities.length);
    if (filteredCommunities.length > 0) {
      console.log('First community data:', filteredCommunities[0]);
    }

    // Add markers for each community
    filteredCommunities.forEach((community) => {
      // Use stored coordinates
      const lat = parseFloat((community as any).latitude);
      const lng = parseFloat((community as any).longitude);
      
      console.log(`Processing ${community.name}: lat=${(community as any).latitude}, lng=${(community as any).longitude}, parsed: lat=${lat}, lng=${lng}`);
      
      if (isNaN(lat) || isNaN(lng)) {
        console.warn(`Invalid coordinates for ${community.name}: lat=${lat}, lng=${lng}`);
        return;
      }

      const marker = new window.google.maps.Marker({
        position: { lat, lng },
        map: googleMapRef.current,
        title: community.name || 'Unknown Community',
        icon: {
          path: window.google.maps.SymbolPath.CIRCLE,
          fillColor: selectedCommunity?.id === community.id ? '#ef4444' : '#3b82f6',
          fillOpacity: 0.8,
          strokeWeight: 2,
          strokeColor: '#ffffff',
          scale: 8,
        },
      });

      // Create info window content
      const careTypes = (community as any).careTypes || [];
      const careTypesDisplay = careTypes.length > 0 ? careTypes.join(', ') : 'No care types specified';
      
      const infoContent = `
        <div style="padding: 8px; max-width: 300px;">
          <h3 style="margin: 0 0 8px 0; font-size: 16px; font-weight: bold;">${community.name}</h3>
          <p style="margin: 0 0 4px 0; color: #666; font-size: 14px;">
            <strong>Address:</strong> ${community.address}
          </p>
          <p style="margin: 0 0 4px 0; color: #666; font-size: 14px;">
            <strong>Phone:</strong> ${community.phoneNumber || 'Not available'}
          </p>
          <p style="margin: 0 0 8px 0; color: #666; font-size: 14px;">
            <strong>Care Types:</strong> ${careTypesDisplay}
          </p>
          <button 
            onclick="window.selectCommunity(${community.id})" 
            style="background: #3b82f6; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; font-size: 14px;"
          >
            View Details
          </button>
        </div>
      `;

      marker.addListener('click', () => {
        infoWindowRef.current.setContent(infoContent);
        infoWindowRef.current.open(googleMapRef.current, marker);
        onCommunitySelect(community);
      });

      markersRef.current.push(marker);
      console.log(`Created marker for ${community.name} at ${lat}, ${lng}`);
    });

    console.log('Total markers created:', markersRef.current.length);

    // Fit map bounds to show all markers
    if (markersRef.current.length > 0) {
      const bounds = new window.google.maps.LatLngBounds();
      markersRef.current.forEach(marker => {
        bounds.extend(marker.getPosition());
      });
      googleMapRef.current.fitBounds(bounds);
      
      // Prevent over-zooming for single markers
      if (markersRef.current.length === 1) {
        googleMapRef.current.setZoom(Math.min(googleMapRef.current.getZoom(), 15));
      }
    }

  }, [communities, selectedCommunity, mapLoaded, searchTerm, onCommunitySelect]);

  // Global function for info window buttons
  useEffect(() => {
    (window as any).selectCommunity = (communityId: number) => {
      const community = communities.find(c => c.id === communityId);
      if (community) {
        onCommunitySelect(community);
      }
    };

    return () => {
      delete (window as any).selectCommunity;
    };
  }, [communities, onCommunitySelect]);

  // Handle map type changes
  const handleMapTypeChange = (newType: typeof mapType) => {
    setMapType(newType);
    if (googleMapRef.current) {
      googleMapRef.current.setMapTypeId(newType);
    }
  };

  // Center map on selected community
  useEffect(() => {
    if (selectedCommunity && googleMapRef.current) {
      const lat = parseFloat((selectedCommunity as any).latitude);
      const lng = parseFloat((selectedCommunity as any).longitude);
      
      if (!isNaN(lat) && !isNaN(lng)) {
        googleMapRef.current.setCenter({ lat, lng });
        googleMapRef.current.setZoom(15);
      }
    }
  }, [selectedCommunity]);

  return (
    <div className="h-full w-full flex flex-col">
      {/* Map Controls */}
      <div className="bg-white border-b border-gray-200 p-4 space-y-3">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <Input
            type="text"
            placeholder="Search communities or locations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Map Type Controls */}
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-gray-600" />
          <div className="flex gap-1">
            {(['roadmap', 'satellite', 'hybrid', 'terrain'] as const).map((type) => (
              <Button
                key={type}
                variant={mapType === type ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleMapTypeChange(type)}
                className="text-xs"
              >
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </Button>
            ))}
          </div>
        </div>

        {/* Community Count */}
        <div className="text-sm text-gray-600 flex items-center gap-2">
          <MapPin className="h-4 w-4" />
          <span>
            Showing {communities.filter(c => 
              !searchTerm || 
              c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
              c.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
              c.state?.toLowerCase().includes(searchTerm.toLowerCase())
            ).length} of {communities.length} communities
          </span>
        </div>
      </div>

      {/* Map Container */}
      <div className="flex-1 relative">
        {!mapLoaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
              <p className="text-gray-600">Loading Google Maps...</p>
            </div>
          </div>
        )}
        <div 
          ref={mapRef} 
          className="w-full h-full min-h-[400px]"
          style={{ minHeight: '400px' }}
        />
      </div>
    </div>
  );
}