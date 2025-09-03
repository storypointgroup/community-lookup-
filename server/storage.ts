import { Pool, neonConfig } from '@neondatabase/serverless';
import ws from 'ws';

neonConfig.webSocketConstructor = ws;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

export interface Community {
  id: number;
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string | null;
  phoneNumber: string | null;
  timezone: string | null;
  communityType: string;
  careTypes: string[];
  specialistName: string | null;
  pricing: Record<string, string>;
  rangePricing: Record<string, string>;
  squareFootage: Record<string, string>;
  communityFee: string | null;
  secondPersonFee: string | null;
  petFee: string | null;
  garageFee: string | null;
  carportFee: string | null;
  brand: string;
  // Additional fields from CSV
  whereabouts: string | null;
  numberOfFloors: string | null;
  elevators: string | null;
  totalUnits: string | null;
  ilUnits: string | null;
  alUnits: string | null;
  mcUnits: string | null;
  medicaidAccepted: string | null;
  diningOptions: string | null;
  serviceLevels: string | null;
  shuttle: string | null;
  shuttleHours: string | null;
  shuttleDistance: string | null;
  shuttleDestinations: string | null;
  smokingAllowed: string | null;
  smokingArea: string | null;
  laundryInUnit: string | null;
  publicLaundryMachines: string | null;
  laundryRoomHours: string | null;
  pool: string | null;
  fitnessCenter: string | null;
  library: string | null;
  theater: string | null;
  salon: string | null;
  leasingTerms: string | null;
  monthToMonth: string | null;
  twelveMonth: string | null;
  frontDeskHours: string | null;
  laurusCorsoOnSite: string | null;
  ilAddOnServices: string | null;
  hoyerLiftAccepted: string | null;
  twoPersonAssistAccepted: string | null;
  specialDietsAccepted: string | null;
  yearOpened: string | null;
  buildingLayout: string | null;
  numberOfElevators: string | null;
  garages: string | null;
  carports: string | null;
  numberOfAcres: string | null;
  emergencyResponse: string | null;
  individualHeatingCooling: string | null;
  balconyPatio: string | null;
  closetSpace: string | null;
  cableInternetPhone: string | null;
  kitchenInfo: string | null;
  mealsIncluded: string | null;
}

export interface Specialist {
  id: number;
  name: string;
  assignedCommunities: string[];
  addresses: string[];
}

export interface IStorage {
  getCommunities(): Promise<Community[]>;
  getCommunity(id: number): Promise<Community | undefined>;
  createCommunity(community: any): Promise<Community>;
  updateCommunity(id: number, community: any): Promise<Community>;
  deleteCommunity(id: number): Promise<void>;
  bulkCreateCommunities(communities: any[]): Promise<Community[]>;
  
  getSpecialists(): Promise<Specialist[]>;
  getSpecialist(id: number): Promise<Specialist | undefined>;
  createSpecialist(specialist: any): Promise<Specialist>;
  updateSpecialist(id: number, specialist: any): Promise<Specialist>;
  deleteSpecialist(id: number): Promise<void>;
  bulkCreateSpecialists(specialists: any[]): Promise<Specialist[]>;
  
  searchCommunities(query: string): Promise<Community[]>;
  filterCommunities(filters: {
    state?: string;
    careLevel?: string;
    brand?: string;
  }): Promise<Community[]>;
  
  clearAllData(): Promise<void>;
}

// Clean DatabaseStorage - uses ONLY the database as source of truth
export class DatabaseStorage implements IStorage {
  private extractCareTypes(communityType: string): string[] {
    const types = [];
    if (communityType.includes('IL')) types.push('IL');
    if (communityType.includes('AL')) types.push('AL');
    if (communityType.includes('MC')) types.push('MC');
    if (communityType.includes('EL')) types.push('EL');
    if (communityType.includes('AA')) types.push('AA');
    return types;
  }

  private mapRowToCommunity(row: any): Community {
    return {
      id: row.id,
      name: row.property_name || row.name || 'Unknown Community',
      address: row.property_address || row.address || '',
      // Basic fields
      propertyName: row.property_name,
      streetAddress: row.street_address,
      city: row.city,
      state: row.state,
      zipCode: row.zip_code,
      propertyAddress: row.property_address,
      phoneNumber: row.phone_number,
      communitySpecialist: row.community_specialist,
      timezone: row.timezone,
      
      // Care type offerings
      offersAA: row.offers_aa,
      offersIL: row.offers_il,
      offersEL: row.offers_el,
      offersAL: row.offers_al,
      offersMC: row.offers_mc,
      communityType: row.community_type || '',
      careTypes: this.extractCareTypes(row.community_type || ''),
      brand: this.extractBrand(row.property_name || ''),
      
      // Care type pricing
      aaPricing: row.aa_pricing,
      ilPricing: row.il_pricing,
      elPricing: row.el_pricing,
      alPricing: row.al_pricing,
      mcPricing: row.mc_pricing,
      
      // AA unit pricing
      aaStudioApt: row.aa_studio_apt,
      aa1brApt: row.aa_1br_apt,
      aa2br2bthApt: row.aa_2br_2bth_apt,
      aaVilla1br: row.aa_villa_1br,
      aaVilla2br: row.aa_villa_2br,
      aaVilla3br: row.aa_villa_3br,
      aaVilla4br: row.aa_villa_4br,
      
      // IL unit pricing
      ilStudio: row.il_studio,
      il1br: row.il_1br,
      il2br1bth: row.il_2br_1bth,
      il2br15bth: row.il_2br_1_5bth,
      il2br2bth: row.il_2br_2bth,
      
      // EL unit pricing
      elStudio: row.el_studio,
      el1br: row.el_1br,
      el2br: row.el_2br,
      
      // AL unit pricing
      alCompanion: row.al_companion,
      alStudio: row.al_studio,
      al1br: row.al_1br,
      al2br: row.al_2br,
      alCarePriceRange: row.al_care_price_range,
      alCareLevels: row.al_care_levels,
      
      // MC unit pricing
      mcCompanion: row.mc_companion,
      mcStudio: row.mc_studio,
      mc1br: row.mc_1br,
      mcCarePriceRange: row.mc_care_price_range,
      mcCareLevels: row.mc_care_levels,
      
      // Square footage
      aaStudioAptSqFt: row.aa_studio_apt_sq_ft,
      aa1brAptSqFt: row.aa_1br_apt_sq_ft,
      aa2br2bthAptSqFt: row.aa_2br_2bth_apt_sq_ft,
      villa1brSqFt: row.villa_1br_sq_ft,
      villa2brSqFt: row.villa_2br_sq_ft,
      villa3brSqFt: row.villa_3br_sq_ft,
      villa4brSqFt: row.villa_4br_sq_ft,
      ilStudioSqFt: row.il_studio_sq_ft,
      il1brSqFt: row.il_1br_sq_ft,
      il2br1bthSqFt: row.il_2br_1bth_sq_ft,
      il2br15bthSqFt: row.il_2br_1_5bth_sq_ft,
      il2br2bthSqFt: row.il_2br_2bth_sq_ft,
      elStudioSqFt: row.el_studio_sq_ft,
      el1brSqFt: row.el_1br_sq_ft,
      el2brSqFt: row.el_2br_sq_ft,
      alCompanionSqFt: row.al_companion_sq_ft,
      alStudioSqFt: row.al_studio_sq_ft,
      al1brSqFt: row.al_1br_sq_ft,
      al2brSqFt: row.al_2br_sq_ft,
      mcSemiPrivateSqFt: row.mc_semi_private_sq_ft,
      mcStudioSqFt: row.mc_studio_sq_ft,
      mc1brSqFt: row.mc_1br_sq_ft,
      
      // Fees
      communityFee: row.community_fee,
      secondPersonFee: row.second_person_fee,
      petFee: row.pet_fee,
      garageAvailable: row.garage_available,
      garageFee: row.garage_fee,
      carportAvailable: row.carport_available,
      carportFee: row.carport_fee,
      
      // Medicaid - consistent field naming
      medicaid: row.medicaid,
      medicaidAccepted: row.medicaid, // For backward compatibility
      medicaidWaiver: row.medicaid_waiver,
      medicaidSpecifics: row.medicaid_specifics,
      
      // Unit counts
      unitCount: row.unit_count,
      aaCount: row.aa_count,
      ilCount: row.il_count,
      elCount: row.el_count,
      alCount: row.al_count,
      mcCount: row.mc_count,
      
      // Coordinates
      latitude: row.latitude,
      longitude: row.longitude,
      
      // Building info
      opened: row.opened,
      numberOfFloors: row.number_of_floors,
      elevators: row.elevators,
      emergencyResponsePendant: row.emergency_response_pendant,
      
      // Kitchen & dining
      fullKitchen: row.full_kitchen,
      kitchenette: row.kitchenette,
      mealsIncludedAA: row.meals_included_aa,
      mealsIncludedIL: row.meals_included_il,
      mealsIncludedEL: row.meals_included_el,
      mealsIncludedAL: row.meals_included_al,
      mealsIncludedMC: row.meals_included_mc,
      allMealsIncluded: row.all_meals_included,
      additionalMealPlanAvailable: row.additional_meal_plan_available,
      additionalMealPlanCost: row.additional_meal_plan_cost,
      
      // Laundry
      personalAndLinenLaundryServicesIncluded: row.personal_and_linen_laundry_services_included,
      linenServicesOnly: row.linen_services_only,
      laundryInUnit: row.laundry_in_unit,
      publicLaundryFacilities: row.public_laundry_facilities,
      
      // Other amenities
      shuttle: row.shuttle,
      smokingAllowed: row.smoking_allowed,
      smokingAreas: row.smoking_areas,
      balconyOrPatioAvailable: row.balcony_or_patio_available,
      balconyOrPatio: row.balcony_or_patio,
      
      // Care services
      privateDutyHomeCare: row.private_duty_home_care,
      skilledHomeCareTherapy: row.skilled_home_care_therapy,
      
      // Lease terms
      monthToMonthLeaseTerms: row.month_to_month_lease_terms,
      monthToMonth: row.month_to_month,
      twelveMonthLeaseTerms: row.twelve_month_lease_terms,
      
      // Additional
      whereabouts: row.whereabouts,
      
      // Legacy mapping objects (keeping for backward compatibility)
      pricing: this.buildPricingObject(row),
      rangePricing: this.buildRangePricingObject(row),
      squareFootage: this.buildSquareFootageObject(row),
      
      // Legacy fields
      specialistName: row.community_specialist,
      yearOpened: row.opened,
      totalUnits: row.unit_count,
      ilUnits: row.il_count,
      alUnits: row.al_count,
      mcUnits: row.mc_count
    } as any;
  }

  private buildPricingObject(row: any): Record<string, string> {
    const pricing: Record<string, string> = {};
    
    // Villa pricing
    if (row.villa_1br) pricing['Villa 1BR'] = row.villa_1br;
    if (row.villa_2br) pricing['Villa 2BR'] = row.villa_2br;
    if (row.villa_3br) pricing['Villa 3BR'] = row.villa_3br;
    if (row.villa_4br) pricing['Villa 4BR'] = row.villa_4br;
    
    // IL unit pricing
    if (row.il_studio) pricing['IL Studio'] = row.il_studio;
    if (row.il_1br) pricing['IL 1BR'] = row.il_1br;
    if (row.il_2br_1bth) pricing['IL 2BR/1BTH'] = row.il_2br_1bth;
    if (row.il_2br_1_5bth) pricing['IL 2BR/1.5BTH'] = row.il_2br_1_5bth;
    if (row.il_2br_2bth) pricing['IL 2BR/2BTH'] = row.il_2br_2bth;
    
    // EL unit pricing
    if (row.el_studio) pricing['EL Studio'] = row.el_studio;
    if (row.el_1br) pricing['EL 1BR'] = row.el_1br;
    if (row.el_2br) pricing['EL 2BR'] = row.el_2br;
    
    // AL unit pricing
    if (row.al_companion) pricing['AL Companion'] = row.al_companion;
    if (row.al_studio) pricing['AL Studio'] = row.al_studio;
    if (row.al_1br) pricing['AL 1BR'] = row.al_1br;
    if (row.al_2br) pricing['AL 2BR'] = row.al_2br;
    
    // MC unit pricing
    if (row.mc_companion) pricing['MC Companion'] = row.mc_companion;
    if (row.mc_studio) pricing['MC Studio'] = row.mc_studio;
    if (row.mc_1br) pricing['MC 1BR'] = row.mc_1br;
    
    return pricing;
  }

  private buildRangePricingObject(row: any): Record<string, string> {
    const rangePricing: Record<string, string> = {};
    
    // Care level pricing ranges
    if (row.aa_pricing) rangePricing['AA'] = row.aa_pricing;
    if (row.il_pricing) rangePricing['IL'] = row.il_pricing;
    if (row.el_pricing) rangePricing['EL'] = row.el_pricing;
    if (row.al_pricing) rangePricing['AL'] = row.al_pricing;
    if (row.mc_pricing) rangePricing['MC'] = row.mc_pricing;
    
    return rangePricing;
  }

  private buildSquareFootageObject(row: any): Record<string, string> {
    const sqft: Record<string, string> = {};
    
    // Villa square footage
    if (row.villa_1br_sq_ft) sqft['Villa 1BR'] = row.villa_1br_sq_ft;
    if (row.villa_2br_sq_ft) sqft['Villa 2BR'] = row.villa_2br_sq_ft;
    if (row.villa_3br_sq_ft) sqft['Villa 3BR'] = row.villa_3br_sq_ft;
    if (row.villa_4br_sq_ft) sqft['Villa 4BR'] = row.villa_4br_sq_ft;
    
    // IL square footage
    if (row.il_studio_sq_ft) sqft['IL Studio'] = row.il_studio_sq_ft;
    if (row.il_1br_sq_ft) sqft['IL 1BR'] = row.il_1br_sq_ft;
    if (row.il_2br_1bth_sq_ft) sqft['IL 2BR/1BTH'] = row.il_2br_1bth_sq_ft;
    if (row.il_2br_1_5bth_sq_ft) sqft['IL 2BR/1.5BTH'] = row.il_2br_1_5bth_sq_ft;
    if (row.il_2br_2bth_sq_ft) sqft['IL 2BR/2BTH'] = row.il_2br_2bth_sq_ft;
    
    // EL square footage
    if (row.el_studio_sq_ft) sqft['EL Studio'] = row.el_studio_sq_ft;
    if (row.el_1br_sq_ft) sqft['EL 1BR'] = row.el_1br_sq_ft;
    if (row.el_2br_sq_ft) sqft['EL 2BR'] = row.el_2br_sq_ft;
    
    // AL square footage
    if (row.al_companion_sq_ft) sqft['AL Companion'] = row.al_companion_sq_ft;
    if (row.al_studio_sq_ft) sqft['AL Studio'] = row.al_studio_sq_ft;
    if (row.al_1br_sq_ft) sqft['AL 1BR'] = row.al_1br_sq_ft;
    if (row.al_2br_sq_ft) sqft['AL 2BR'] = row.al_2br_sq_ft;
    
    // MC square footage
    if (row.mc_semi_private_sq_ft) sqft['MC Semi Private'] = row.mc_semi_private_sq_ft;
    if (row.mc_studio_sq_ft) sqft['MC Studio'] = row.mc_studio_sq_ft;
    if (row.mc_1br_sq_ft) sqft['MC 1BR'] = row.mc_1br_sq_ft;
    
    return sqft;
  }

  private extractBrand(propertyName: string): string {
    if (propertyName.toLowerCase().includes('storypoint') || propertyName.toLowerCase().includes('sp ')) {
      return 'SP';
    }
    if (propertyName.toLowerCase().includes('independence village') || propertyName.toLowerCase().includes('iv ')) {
      return 'IV';
    }
    if (propertyName.toLowerCase().includes('danbury')) {
      return 'DB';
    }
    return 'Other';
  }

  async getCommunities(): Promise<Community[]> {
    const result = await pool.query('SELECT * FROM communities ORDER BY property_name');
    return result.rows.map(row => this.mapRowToCommunity(row));
  }

  async getCommunity(id: number): Promise<Community | undefined> {
    const result = await pool.query('SELECT * FROM communities WHERE id = $1', [id]);
    if (result.rows.length === 0) return undefined;
    
    return this.mapRowToCommunity(result.rows[0]);
  }

  async createCommunity(community: any): Promise<Community> {
    const result = await pool.query(`
      INSERT INTO communities (name, address, city, state, zip_code, phone_number, community_type, specialist_name, second_person_fee, community_fee, pet_fee)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING id
    `, [community.name, community.address, community.city, community.state, community.zipCode, community.phoneNumber, community.communityType, community.specialistName, community.secondPersonFee, community.communityFee, community.petFee]);
    
    return this.getCommunity(result.rows[0].id) as Promise<Community>;
  }

  async updateCommunity(id: number, updates: any): Promise<Community> {
    await pool.query(`
      UPDATE communities SET 
        name = COALESCE($1, name),
        address = COALESCE($2, address),
        second_person_fee = COALESCE($3, second_person_fee)
      WHERE id = $4
    `, [updates.name, updates.address, updates.secondPersonFee, id]);
    
    return this.getCommunity(id) as Promise<Community>;
  }

  async deleteCommunity(id: number): Promise<void> {
    await pool.query('DELETE FROM communities WHERE id = $1', [id]);
  }

  async bulkCreateCommunities(communities: any[]): Promise<Community[]> {
    const results = [];
    for (const community of communities) {
      results.push(await this.createCommunity(community));
    }
    return results;
  }

  async getSpecialists(): Promise<Specialist[]> {
    const result = await pool.query('SELECT * FROM specialists ORDER BY name');
    return result.rows.map(row => ({
      id: row.id,
      name: row.name,
      assignedCommunities: row.assigned_communities ? row.assigned_communities.split(', ') : [],
      addresses: row.addresses ? row.addresses.split(', ') : []
    }));
  }

  async getSpecialist(id: number): Promise<Specialist | undefined> {
    const result = await pool.query('SELECT * FROM specialists WHERE id = $1', [id]);
    if (result.rows.length === 0) return undefined;
    
    const row = result.rows[0];
    return {
      id: row.id,
      name: row.name,
      assignedCommunities: row.assigned_communities ? row.assigned_communities.split(', ') : [],
      addresses: row.addresses ? row.addresses.split(', ') : []
    };
  }

  async createSpecialist(specialist: any): Promise<Specialist> {
    const result = await pool.query(`
      INSERT INTO specialists (name, assigned_communities, addresses)
      VALUES ($1, $2, $3)
      RETURNING id
    `, [specialist.name, specialist.assignedCommunities.join(', '), specialist.addresses.join(', ')]);
    
    return this.getSpecialist(result.rows[0].id) as Promise<Specialist>;
  }

  async updateSpecialist(id: number, updates: any): Promise<Specialist> {
    await pool.query(`
      UPDATE specialists SET 
        name = COALESCE($1, name),
        assigned_communities = COALESCE($2, assigned_communities)
      WHERE id = $3
    `, [updates.name, updates.assignedCommunities?.join(', '), id]);
    
    return this.getSpecialist(id) as Promise<Specialist>;
  }

  async deleteSpecialist(id: number): Promise<void> {
    await pool.query('DELETE FROM specialists WHERE id = $1', [id]);
  }

  async bulkCreateSpecialists(specialists: any[]): Promise<Specialist[]> {
    const results = [];
    for (const specialist of specialists) {
      results.push(await this.createSpecialist(specialist));
    }
    return results;
  }

  async searchCommunities(query: string): Promise<Community[]> {
    const result = await pool.query(`
      SELECT * FROM communities 
      WHERE LOWER(name) LIKE LOWER($1) 
         OR LOWER(address) LIKE LOWER($1)
         OR LOWER(city) LIKE LOWER($1)
      ORDER BY name
    `, [`%${query}%`]);
    
    return result.rows.map(row => this.mapRowToCommunity(row));
  }

  async filterCommunities(filters: { state?: string; careLevel?: string; brand?: string; }): Promise<Community[]> {
    let query = 'SELECT * FROM communities WHERE 1=1';
    const params: any[] = [];
    let paramCount = 0;

    if (filters.state) {
      paramCount++;
      query += ` AND state = $${paramCount}`;
      params.push(filters.state);
    }

    if (filters.careLevel) {
      paramCount++;
      query += ` AND community_type ILIKE $${paramCount}`;
      params.push(`%${filters.careLevel}%`);
    }

    query += ' ORDER BY name';

    const result = await pool.query(query, params);
    return result.rows.map(row => this.mapRowToCommunity(row));
  }

  async clearAllData(): Promise<void> {
    await pool.query('DELETE FROM communities');
    await pool.query('DELETE FROM specialists');
  }
}

export class MemStorage implements IStorage {
  private communities: Map<number, Community>;
  private specialists: Map<number, Specialist>;
  private floorPlans: Map<number, FloorPlan>;
  private currentCommunityId: number;
  private currentSpecialistId: number;
  private currentFloorPlanId: number;

  constructor() {
    this.communities = new Map();
    this.specialists = new Map();
    this.floorPlans = new Map();
    this.currentCommunityId = 1;
    this.currentSpecialistId = 1;
    this.currentFloorPlanId = 1;
    
    // Only load sample data if no data exists
    if (this.communities.size === 0) {
      this.loadInitialData();
    }
  }

  private async loadInitialData() {
    try {
      // Load ONLY data from the database - no CSV mixing
      const { db } = await import('./db');
      
      const dbCommunities = await db.select().from(communities);
      const dbSpecialists = await db.select().from(specialists);
      
      if (dbCommunities.length > 0) {
        // Convert database data to memory storage format
        for (const dbCommunity of dbCommunities) {
          const community: Community = {
            id: dbCommunity.id,
            name: dbCommunity.name,
            address: dbCommunity.address,
            city: dbCommunity.city,
            state: dbCommunity.state,
            zipCode: dbCommunity.zipCode,
            phoneNumber: dbCommunity.phoneNumber,
            timezone: dbCommunity.timezone,
            communityType: dbCommunity.communityType || '',
            careTypes: this.extractCareTypes(dbCommunity.communityType || ''),
            specialistName: dbCommunity.specialistName,
            pricing: dbCommunity.pricingData ? JSON.parse(dbCommunity.pricingData) : {},
            squareFootage: {},
            communityFee: dbCommunity.communityFee,
            secondPersonFee: dbCommunity.secondPersonFee,
            petFee: dbCommunity.petFee,
            garageFee: null,
            carportFee: null,
            brand: dbCommunity.specialistName || ''
          };
          this.communities.set(community.id, community);
          if (community.id >= this.currentCommunityId) {
            this.currentCommunityId = community.id + 1;
          }
        }
        
        for (const dbSpecialist of dbSpecialists) {
          const specialist: Specialist = {
            id: dbSpecialist.id,
            name: dbSpecialist.name,
            assignedCommunities: dbSpecialist.assignedCommunities ? JSON.parse(dbSpecialist.assignedCommunities) : [],
            addresses: dbSpecialist.addresses ? JSON.parse(dbSpecialist.addresses) : []
          };
          this.specialists.set(specialist.id, specialist);
          if (specialist.id >= this.currentSpecialistId) {
            this.currentSpecialistId = specialist.id + 1;
          }
        }
        
        console.log(`Comprehensive data loaded successfully: ${dbCommunities.length} communities, ${dbSpecialists.length} specialists`);
        return;
      }
    } catch (error) {
      console.log('Could not load database data, no data will be loaded:', (error as Error).message);
    }

    // Fallback to sample data
    const sampleCommunities: InsertCommunity[] = [
      {
        name: "Arbor Grove",
        address: "1320 Pine Ave., Alma, MI 48801",
        city: "Alma",
        state: "MI",
        zipCode: "48801",
        timezone: "EST",
        communityType: "IL (Villas)/AL/MC",
        careTypes: ["IL", "AL", "MC"],
        specialistName: "Evelyn Rivera",
        pricing: {
          "Villa 2BR": "4000",
          "AL Studio": "5800; 6200 (deluxe)",
          "AL 1BR": "6200; 6600 (deluxe)",
          "MC Studio": "6400"
        },
        squareFootage: {
          "AL Studio sq ft": "277; 516 (deluxe)",
          "AL 1BR sq ft": "516; 576 (deluxe)",
          "MC Studio sq ft": "275"
        },
        communityFee: "4500",
        secondPersonFee: "1200",
        petFee: "40",
        garageFee: null,
        carportFee: null,
        brand: "Arbor"
      },
      {
        name: "Sunrise Manor",
        address: "456 Oak Street, Grand Rapids, MI 49503",
        city: "Grand Rapids",
        state: "MI",
        zipCode: "49503",
        timezone: "EST",
        communityType: "AL/MC",
        careTypes: ["AL", "MC"],
        specialistName: "John Smith",
        pricing: {
          "AL Studio": "5500",
          "AL 1BR": "6000",
          "MC Studio": "6200"
        },
        squareFootage: {
          "AL Studio sq ft": "300",
          "AL 1BR sq ft": "500",
          "MC Studio sq ft": "280"
        },
        communityFee: "3500",
        secondPersonFee: "1000",
        petFee: "50",
        garageFee: null,
        carportFee: null,
        brand: "Sunrise"
      }
    ];

    const sampleSpecialists: InsertSpecialist[] = [
      {
        name: "Evelyn Rivera",
        assignedCommunities: ["Arbor Grove"],
        addresses: ["1320 Pine Ave., Alma, MI 48801"]
      },
      {
        name: "John Smith",
        assignedCommunities: ["Sunrise Manor"],
        addresses: ["456 Oak Street, Grand Rapids, MI 49503"]
      }
    ];

    try {
      await this.bulkCreateCommunities(sampleCommunities);
      await this.bulkCreateSpecialists(sampleSpecialists);
      console.log('Sample data loaded successfully');
    } catch (error) {
      console.error('Error loading sample data:', error);
    }
  }

  async getCommunities(): Promise<Community[]> {
    return Array.from(this.communities.values());
  }

  async getCommunity(id: number): Promise<Community | undefined> {
    return this.communities.get(id);
  }

  async createCommunity(insertCommunity: InsertCommunity): Promise<Community> {
    const id = this.currentCommunityId++;
    const community: Community = { 
      ...insertCommunity, 
      id,
      zipCode: insertCommunity.zipCode || null,
      brand: insertCommunity.brand || null,
      timezone: insertCommunity.timezone || null,
      specialistName: insertCommunity.specialistName || null,
      communityFee: insertCommunity.communityFee || null,
      secondPersonFee: insertCommunity.secondPersonFee || null,
      petFee: insertCommunity.petFee || null,
      garageFee: insertCommunity.garageFee || null,
      carportFee: insertCommunity.carportFee || null,
      careTypes: Array.isArray(insertCommunity.careTypes) 
        ? insertCommunity.careTypes 
        : [],
      pricing: insertCommunity.pricing || {},
      squareFootage: insertCommunity.squareFootage || {},
    };
    this.communities.set(id, community);
    return community;
  }

  async updateCommunity(id: number, updates: Partial<InsertCommunity>): Promise<Community> {
    const existing = this.communities.get(id);
    if (!existing) {
      throw new Error(`Community with id ${id} not found`);
    }
    const updated: Community = { ...existing, ...updates };
    this.communities.set(id, updated);
    return updated;
  }

  async deleteCommunity(id: number): Promise<void> {
    if (!this.communities.has(id)) {
      throw new Error(`Community with id ${id} not found`);
    }
    this.communities.delete(id);
  }

  async bulkCreateCommunities(insertCommunities: InsertCommunity[]): Promise<Community[]> {
    const communities = [];
    for (const insertCommunity of insertCommunities) {
      const community = await this.createCommunity(insertCommunity);
      communities.push(community);
    }
    return communities;
  }

  async getSpecialists(): Promise<Specialist[]> {
    return Array.from(this.specialists.values());
  }

  async getSpecialist(id: number): Promise<Specialist | undefined> {
    return this.specialists.get(id);
  }

  async createSpecialist(insertSpecialist: InsertSpecialist): Promise<Specialist> {
    const id = this.currentSpecialistId++;
    const specialist: Specialist = { 
      ...insertSpecialist, 
      id,
      assignedCommunities: Array.isArray(insertSpecialist.assignedCommunities) 
        ? insertSpecialist.assignedCommunities 
        : [],
      addresses: Array.isArray(insertSpecialist.addresses) 
        ? insertSpecialist.addresses 
        : [],
    };
    this.specialists.set(id, specialist);
    return specialist;
  }

  async updateSpecialist(id: number, updates: Partial<InsertSpecialist>): Promise<Specialist> {
    const existing = this.specialists.get(id);
    if (!existing) {
      throw new Error(`Specialist with id ${id} not found`);
    }
    const updated: Specialist = { ...existing, ...updates };
    this.specialists.set(id, updated);
    return updated;
  }

  async deleteSpecialist(id: number): Promise<void> {
    if (!this.specialists.has(id)) {
      throw new Error(`Specialist with id ${id} not found`);
    }
    this.specialists.delete(id);
  }

  async bulkCreateSpecialists(insertSpecialists: InsertSpecialist[]): Promise<Specialist[]> {
    const specialists = [];
    for (const insertSpecialist of insertSpecialists) {
      const specialist = await this.createSpecialist(insertSpecialist);
      specialists.push(specialist);
    }
    return specialists;
  }

  async searchCommunities(query: string): Promise<Community[]> {
    const allCommunities = Array.from(this.communities.values());
    const lowercaseQuery = query.toLowerCase();
    
    return allCommunities.filter(community => 
      community.name.toLowerCase().includes(lowercaseQuery) ||
      community.address.toLowerCase().includes(lowercaseQuery) ||
      community.city.toLowerCase().includes(lowercaseQuery) ||
      community.state.toLowerCase().includes(lowercaseQuery) ||
      community.specialistName?.toLowerCase().includes(lowercaseQuery)
    );
  }

  async filterCommunities(filters: {
    state?: string;
    careLevel?: string;
    brand?: string;
  }): Promise<Community[]> {
    const allCommunities = Array.from(this.communities.values());
    
    return allCommunities.filter(community => {
      if (filters.state && filters.state !== "all" && community.state !== filters.state) {
        return false;
      }
      
      if (filters.careLevel && filters.careLevel !== "all" && !community.careTypes.includes(filters.careLevel)) {
        return false;
      }
      
      if (filters.brand && filters.brand !== "all" && community.brand !== filters.brand) {
        return false;
      }
      
      return true;
    });
  }

  // Floor plan methods
  async getFloorPlans(communityId: number): Promise<FloorPlan[]> {
    const allFloorPlans = Array.from(this.floorPlans.values());
    return allFloorPlans.filter(fp => fp.communityId === communityId);
  }

  async getFloorPlan(id: number): Promise<FloorPlan | undefined> {
    return this.floorPlans.get(id);
  }

  async createFloorPlan(insertFloorPlan: InsertFloorPlan): Promise<FloorPlan> {
    const id = this.currentFloorPlanId++;
    const floorPlan: FloorPlan = { 
      ...insertFloorPlan, 
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.floorPlans.set(id, floorPlan);
    return floorPlan;
  }

  async updateFloorPlan(id: number, updates: Partial<InsertFloorPlan>): Promise<FloorPlan> {
    const existing = this.floorPlans.get(id);
    if (!existing) {
      throw new Error(`Floor plan with id ${id} not found`);
    }
    const updated: FloorPlan = { 
      ...existing, 
      ...updates,
      updatedAt: new Date(),
    };
    this.floorPlans.set(id, updated);
    return updated;
  }

  async deleteFloorPlan(id: number): Promise<void> {
    if (!this.floorPlans.has(id)) {
      throw new Error(`Floor plan with id ${id} not found`);
    }
    this.floorPlans.delete(id);
  }

  async clearAllData(): Promise<void> {
    this.communities.clear();
    this.specialists.clear();
    this.floorPlans.clear();
    this.currentCommunityId = 1;
    this.currentSpecialistId = 1;
    this.currentFloorPlanId = 1;
  }
}



export const storage = new DatabaseStorage();
