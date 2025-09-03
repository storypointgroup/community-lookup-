import { InsertCommunity, InsertSpecialist } from '@shared/schema';

export function normalizeCommunityData(communities: InsertCommunity[]): InsertCommunity[] {
  return communities.map(community => ({
    ...community,
    name: normalizeText(community.name),
    address: normalizeText(community.address),
    city: normalizeText(community.city),
    state: community.state.toUpperCase(),
    specialistName: normalizeText(community.specialistName || ''),
    pricing: normalizePricing(community.pricing),
    squareFootage: normalizeSquareFootage(community.squareFootage),
  }));
}

export function normalizeSpecialistData(specialists: InsertSpecialist[]): InsertSpecialist[] {
  return specialists.map(specialist => ({
    ...specialist,
    name: normalizeText(specialist.name),
    assignedCommunities: specialist.assignedCommunities.map(normalizeText),
    addresses: specialist.addresses.map(normalizeText),
  }));
}

function normalizeText(text: string): string {
  return text.trim().replace(/\s+/g, ' ');
}

function normalizePricing(pricing: Record<string, string>): Record<string, string> {
  const normalized: Record<string, string> = {};
  
  Object.entries(pricing).forEach(([key, value]) => {
    if (value && value !== '—' && value !== '') {
      // Clean up pricing values
      const cleanValue = value
        .replace(/\$/g, '')
        .replace(/,/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      
      if (cleanValue) {
        normalized[key] = cleanValue;
      }
    }
  });
  
  return normalized;
}

function normalizeSquareFootage(squareFootage: Record<string, string>): Record<string, string> {
  const normalized: Record<string, string> = {};
  
  Object.entries(squareFootage).forEach(([key, value]) => {
    if (value && value !== '—' && value !== '') {
      // Clean up square footage values
      const cleanValue = value
        .replace(/sq ft/gi, '')
        .replace(/\s+/g, ' ')
        .trim();
      
      if (cleanValue) {
        normalized[key] = cleanValue;
      }
    }
  });
  
  return normalized;
}
