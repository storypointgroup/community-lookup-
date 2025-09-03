// Google Maps utility functions

export const loadGoogleMapsScript = (apiKey: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    // Check if Google Maps is already loaded
    if (window.google && window.google.maps) {
      resolve();
      return;
    }

    // Check if script is already being loaded
    const existingScript = document.querySelector('script[src*="maps.googleapis.com"]');
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve());
      existingScript.addEventListener('error', reject);
      return;
    }

    // Create and load the script
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = reject;
    
    document.head.appendChild(script);
  });
};

export const createMarkerIcon = (isSelected: boolean = false) => {
  if (!window.google) return null;
  
  return {
    path: window.google.maps.SymbolPath.CIRCLE,
    fillColor: isSelected ? '#ef4444' : '#3b82f6',
    fillOpacity: 0.8,
    strokeWeight: 2,
    strokeColor: '#ffffff',
    scale: 8,
  };
};

export const fitMapToBounds = (map: any, markers: any[]) => {
  if (!map || !markers.length) return;

  const bounds = new window.google.maps.LatLngBounds();
  markers.forEach(marker => {
    bounds.extend(marker.getPosition());
  });
  
  map.fitBounds(bounds);
  
  // Prevent over-zooming for single markers
  if (markers.length === 1) {
    map.setZoom(Math.min(map.getZoom(), 15));
  }
};