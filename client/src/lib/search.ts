import { Community, Specialist } from "@shared/schema";

export interface SearchResult {
  communities: Community[];
  specialists: Specialist[];
}

export function searchData(
  communities: Community[],
  specialists: Specialist[],
  query: string
): SearchResult {
  const lowercaseQuery = query.toLowerCase();
  
  const filteredCommunities = communities.filter(community => 
    community.name?.toLowerCase().includes(lowercaseQuery) ||
    community.address?.toLowerCase().includes(lowercaseQuery) ||
    community.propertyAddress?.toLowerCase().includes(lowercaseQuery) ||
    community.specialistName?.toLowerCase().includes(lowercaseQuery) ||
    community.communitySpecialist?.toLowerCase().includes(lowercaseQuery) ||
    community.communityType?.toLowerCase().includes(lowercaseQuery)
  );
  
  const filteredSpecialists = specialists.filter(specialist =>
    specialist.name.toLowerCase().includes(lowercaseQuery) ||
    specialist.assignedCommunities.some(community => 
      community.toLowerCase().includes(lowercaseQuery)
    )
  );
  
  return {
    communities: filteredCommunities,
    specialists: filteredSpecialists
  };
}

export function filterCommunities(
  communities: Community[],
  filters: {
    state?: string;
    careLevel?: string;
    brand?: string;
  }
): Community[] {
  return communities.filter(community => {
    // State filter - handle trimmed states
    if (filters.state && filters.state !== "all") {
      const communityState = community.state?.trim();
      if (communityState !== filters.state) {
        return false;
      }
    }
    
    // Care level filter - check offers fields
    if (filters.careLevel && filters.careLevel !== "all") {
      const careFieldMap: Record<string, string> = {
        'AA': 'offersAA',
        'IL': 'offersIL',
        'EL': 'offersEL',
        'AL': 'offersAL',
        'MC': 'offersMC'
      };
      
      const offerField = careFieldMap[filters.careLevel];
      if (offerField && (community as any)[offerField] !== 'Yes') {
        return false;
      }
    }
    
    if (filters.brand && filters.brand !== "all" && community.brand !== filters.brand) {
      return false;
    }
    
    return true;
  });
}
