// Utility functions for data formatting and validation

export const formatBoolean = (value: string | null | undefined): string => {
  if (!value) return 'Not specified';
  return value === 'Yes' ? 'Yes' : value === 'No' ? 'No' : value;
};

export const formatPrice = (value: string | null | undefined): string => {
  if (!value || value === '—' || value === 'N/A') return 'Not specified';
  
  // If already has $ sign, return as is
  if (value.startsWith('$')) return value;
  
  // Try to parse as number and format
  const num = parseFloat(value.replace(/[^0-9.-]/g, ''));
  if (!isNaN(num)) {
    return `$${num.toLocaleString()}`;
  }
  
  return value;
};

export const formatSquareFeet = (value: string | null | undefined): string => {
  if (!value || value === '—' || value === 'N/A') return 'Not specified';
  
  // If already has 'sq ft', return as is
  if (value.includes('sq ft')) return value;
  
  // Add sq ft suffix
  return `${value} sq ft`;
};

export const formatPhoneNumber = (phone: string | null | undefined): string => {
  if (!phone) return '';
  
  // Remove all non-numeric characters
  const cleaned = phone.replace(/\D/g, '');
  
  // Format as (XXX) XXX-XXXX
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }
  
  return phone;
};

export const getCareTypeLabel = (type: string): string => {
  const labels: Record<string, string> = {
    'AA': 'Active Adult',
    'IL': 'Independent Living',
    'EL': 'Enhanced Living',
    'AL': 'Assisted Living',
    'MC': 'Memory Care'
  };
  
  return labels[type] || type;
};

export const extractBrand = (propertyName: string): string => {
  if (propertyName.startsWith('SP ')) return 'StoryPoint';
  if (propertyName.startsWith('IV ')) return 'Independence Village';
  if (propertyName.startsWith('DB ')) return 'Discovery Bay';
  if (propertyName.includes('StoryPoint')) return 'StoryPoint';
  if (propertyName.includes('Independence Village')) return 'Independence Village';
  if (propertyName.includes('Discovery Bay')) return 'Discovery Bay';
  return 'Other';
};

export const isDataComplete = (community: any): boolean => {
  // Basic required fields
  const hasBasicInfo = !!(
    community.propertyName &&
    community.streetAddress &&
    community.city &&
    community.state &&
    community.zipCode &&
    community.phoneNumber
  );
  
  // At least one care type with pricing
  const hasCareTypePricing = !!(
    (community.offersAA === 'Yes' && community.aaPricing) ||
    (community.offersIL === 'Yes' && community.ilPricing) ||
    (community.offersAL === 'Yes' && community.alPricing) ||
    (community.offersMC === 'Yes' && community.mcPricing)
  );
  
  return hasBasicInfo && hasCareTypePricing;
};

export const getMissingFields = (community: any): string[] => {
  const missing: string[] = [];
  
  if (!community.propertyName) missing.push('Property Name');
  if (!community.streetAddress) missing.push('Street Address');
  if (!community.city) missing.push('City');
  if (!community.state) missing.push('State');
  if (!community.zipCode) missing.push('Zip Code');
  if (!community.phoneNumber) missing.push('Phone Number');
  
  // Check care type pricing
  if (community.offersAA === 'Yes' && !community.aaPricing) missing.push('AA Pricing');
  if (community.offersIL === 'Yes' && !community.ilPricing) missing.push('IL Pricing');
  if (community.offersAL === 'Yes' && !community.alPricing) missing.push('AL Pricing');
  if (community.offersMC === 'Yes' && !community.mcPricing) missing.push('MC Pricing');
  
  return missing;
};

export const cleanPriceRange = (price: string | null | undefined): string => {
  if (!price) return '';
  
  // Remove extra spaces and standardize separators
  return price
    .replace(/\s+/g, ' ')
    .replace(/\s*[-—]\s*/g, '–')
    .trim();
};