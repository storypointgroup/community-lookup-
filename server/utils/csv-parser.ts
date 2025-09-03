import { parse } from 'csv-parse/sync';
import { InsertCommunity, InsertSpecialist } from '@shared/schema';

export interface ParsedCommunityData {
  communities: InsertCommunity[];
  specialists: InsertSpecialist[];
}

export function parseCommunityCSV(csvContent: string): InsertCommunity[] {
  const records = parse(csvContent, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });

  return records.map((record: any) => {
    const community: InsertCommunity = {
      name: record['Property Name'] || record['Community Name'] || '',
      address: record['Property Address'] || record['Address'] || '',
      city: extractCity(record['Property Address'] || ''),
      state: extractState(record['Property Address'] || ''),
      zipCode: extractZipCode(record['Property Address'] || ''),
      phoneNumber: record['Phone Number'] || '',
      timezone: record['Timezone'] || '',
      communityType: record['Community Type'] || '',
      careTypes: extractCareTypes(record['Community Type'] || ''),
      specialistName: record['Community Specialist'] || '',
      pricing: extractPricing(record),
      squareFootage: extractSquareFootage(record),
      communityFee: record['Community Fee'] || '',
      secondPersonFee: record['Second Person Fee'] || '',
      petFee: record['Pet Fee'] || '',
      garageFee: record['Garage Fee'] || '',
      carportFee: record['Carport Fee'] || '',
      brand: extractBrand(record['Property Name'] || ''),
      
      // Operational details from intake CSV
      medicaidAccepted: record['Medicaid?'] || '',
      unitCount: record['Unit Count'] || '',
      aaCount: record['AA Count'] || '',
      ilCount: record['IL Count'] || '',
      elCount: record['EL Count'] || '',
      alCount: record['AL Count'] || '',
      mcCount: record['MC Count'] || '',
      yearOpened: record['Opened'] || '',
      numberOfFloors: record['Number of Floors'] || '',
      elevators: record['Elevators'] || '',
      emergencyResponse: record['Emergency Response Pendant'] || '',
      kitchenInfo: record['Kitchen or Kitchenette'] || '',
      mealsIncluded: record['All Meals Included?'] || '',
      additionalMealPlan: record['Additional Meal Plan'] || '',
      laundryServicesIncluded: record['Laundry Services Included (Personal and Linens)'] || '',
      laundryInUnit: record['Laundry In Unit'] || '',
      laundryFacilities: record['Laundry Facilities'] || '',
      shuttle: record['Shuttle'] || '',
      smoking: record['Smoking'] || '',
      balconyPatio: record['Balcony or Patio'] || '',
      privateDutyHomeCare: record['Private Duty Home Care'] || '',
      skilledHomeCareTherapy: record['Skilled Home Care Therapy'] || '',
      leasingTerms: record['Leasing Terms'] || '',
      whereabouts: record['Whereabouts'] || '',
    };

    return community;
  });
}

export function parseSpecialistCSV(csvContent: string): InsertSpecialist[] {
  const records = parse(csvContent, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });

  return records.map((record: any) => {
    const specialist: InsertSpecialist = {
      name: record['Community Specialist'] || '',
      assignedCommunities: [record['Property Name'] || ''],
      addresses: [record['Property Address'] || ''],
    };

    return specialist;
  });
}

export function mergeCommunityData(pricingCommunities: InsertCommunity[], intakeCommunities: InsertCommunity[]): InsertCommunity[] {
  const mergedMap = new Map<string, InsertCommunity>();
  
  // Add pricing data first
  for (const community of pricingCommunities) {
    mergedMap.set(community.name, community);
  }
  
  // Merge intake data
  for (const intakeCommunity of intakeCommunities) {
    const existing = mergedMap.get(intakeCommunity.name);
    if (existing) {
      // Merge the intake data with existing pricing data, keeping pricing info
      mergedMap.set(intakeCommunity.name, {
        ...intakeCommunity,
        // Keep pricing and square footage from pricing CSV
        pricing: existing.pricing,
        squareFootage: existing.squareFootage,
        communityFee: existing.communityFee,
        secondPersonFee: existing.secondPersonFee,
        petFee: existing.petFee,
        garageFee: existing.garageFee,
        carportFee: existing.carportFee,
      });
    } else {
      // Add communities that only exist in intake data
      mergedMap.set(intakeCommunity.name, intakeCommunity);
    }
  }
  
  return Array.from(mergedMap.values());
}

function extractCity(address: string): string {
  const parts = address.split(',');
  if (parts.length >= 2) {
    return parts[parts.length - 2].trim();
  }
  return '';
}

function extractState(address: string): string {
  const parts = address.split(',');
  if (parts.length >= 1) {
    const lastPart = parts[parts.length - 1].trim();
    const statePart = lastPart.split(' ')[0];
    return statePart || '';
  }
  return '';
}

function extractZipCode(address: string): string {
  const parts = address.split(',');
  if (parts.length >= 1) {
    const lastPart = parts[parts.length - 1].trim();
    const zipMatch = lastPart.match(/\d{5}/);
    return zipMatch ? zipMatch[0] : '';
  }
  return '';
}

function extractCareTypes(communityType: string): string[] {
  const careTypes = [];
  if (communityType.includes('IL')) careTypes.push('IL');
  if (communityType.includes('AL')) careTypes.push('AL');
  if (communityType.includes('MC')) careTypes.push('MC');
  if (communityType.includes('AA')) careTypes.push('AA');
  if (communityType.includes('EL')) careTypes.push('EL');
  return careTypes;
}

function extractBrand(name: string): string {
  if (name.startsWith('SP ')) return 'SP';
  if (name.startsWith('IV ')) return 'IV';
  if (name.startsWith('DB ')) return 'DB';
  return 'Other';
}

function extractPricing(record: any): Record<string, string> {
  const pricing: Record<string, string> = {};
  
  // Map all pricing columns
  const pricingColumns = [
    'Villa 1BR', 'Villa 2BR', 'Villa 3BR', 'Villa 4BR',
    'IL Studio', 'IL 1BR', 'IL 2BR/1BTH', 'IL 2BR/1.5BTH', 'IL 2BR/2BTH',
    'EL Studio', 'EL 1BR', 'EL 2BR',
    'AL Companion', 'AL Studio', 'AL 1BR', 'AL 2BR',
    'MC Companion', 'MC Studio', 'MC 1BR'
  ];
  
  pricingColumns.forEach(col => {
    if (record[col] && record[col] !== '—' && record[col] !== '') {
      pricing[col] = record[col];
    }
  });
  
  return pricing;
}

function extractSquareFootage(record: any): Record<string, string> {
  const squareFootage: Record<string, string> = {};
  
  // Map all square footage columns
  const sqftColumns = [
    'Villa 1BR sq ft', 'Villa 2BR sq ft', 'Villa 3BR sq ft', 'Villa 4BR sq ft',
    'IL Studio sq ft', 'IL 1BR sq ft', 'IL 2BR/1BTH sq ft', 'IL 2BR/1.5BTH sq ft', 'IL 2BR/2BTH sq ft',
    'EL Studio sq ft', 'EL 1BR sq ft', 'EL 2BR sq ft',
    'AL Companion sq ft', 'AL Studio sq ft', 'AL 1BR  sq ft', 'AL 2BR sq ft',
    'MC Semi Private sq ft', 'MC Studio sq ft', 'MC 1BR  sq ft'
  ];
  
  sqftColumns.forEach(col => {
    if (record[col] && record[col] !== '—' && record[col] !== '') {
      squareFootage[col] = record[col];
    }
  });
  
  return squareFootage;
}

function parseArrayString(str: string): string[] {
  if (!str || str === '') return [];
  
  try {
    // Try to parse as JSON array first
    const parsed = JSON.parse(str);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch (e) {
    // If not JSON, split by comma
    return str.split(',').map(s => s.trim()).filter(s => s);
  }
  
  return [];
}
