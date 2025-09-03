import { pgTable, text, serial, integer, boolean, json, real, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { relations } from "drizzle-orm";
import { z } from "zod";

export const communities = pgTable("communities", {
  id: serial("id").primaryKey(),
  
  // Basic Community Info - exact CSV columns
  propertyName: text("property_name"),
  streetAddress: text("street_address"),
  city: text("city"),
  state: text("state"),
  zipCode: text("zip_code"),
  propertyAddress: text("property_address"),
  phoneNumber: text("phone_number"), 
  communitySpecialist: text("community_specialist"),
  timezone: text("timezone"),
  
  // Offers fields
  offersAA: text("offers_aa"),
  offersIL: text("offers_il"),
  offersEL: text("offers_el"),
  offersAL: text("offers_al"),
  offersMC: text("offers_mc"),
  communityType: text("community_type"),
  
  // AA Pricing & Units
  aaPricing: text("aa_pricing"),
  aaStudioApt: text("aa_studio_apt"),
  aa1brApt: text("aa_1br_apt"),
  aa2br2bthApt: text("aa_2br_2bth_apt"),
  aaVilla1br: text("aa_villa_1br"),
  aaVilla2br: text("aa_villa_2br"),
  aaVilla3br: text("aa_villa_3br"),
  aaVilla4br: text("aa_villa_4br"),
  
  // IL Pricing & Units
  ilPricing: text("il_pricing"),
  ilStudio: text("il_studio"),
  il1br: text("il_1br"),
  il2br1bth: text("il_2br_1bth"),
  il2br15bth: text("il_2br_1_5bth"),
  il2br2bth: text("il_2br_2bth"),
  
  // EL Pricing & Units
  elPricing: text("el_pricing"),
  elStudio: text("el_studio"),
  el1br: text("el_1br"),
  el2br: text("el_2br"),
  
  // AL Pricing & Units
  alPricing: text("al_pricing"),
  alCompanion: text("al_companion"),
  alStudio: text("al_studio"),
  al1br: text("al_1br"),
  al2br: text("al_2br"),
  alCarePriceRange: text("al_care_price_range"),
  alCareLevels: text("al_care_levels"),
  
  // MC Pricing & Units
  mcPricing: text("mc_pricing"),
  mcCompanion: text("mc_companion"),
  mcStudio: text("mc_studio"),
  mc1br: text("mc_1br"),
  mcCarePriceRange: text("mc_care_price_range"),
  mcCareLevels: text("mc_care_levels"),
  
  // Square Footage - AA
  aaStudioAptSqFt: text("aa_studio_apt_sq_ft"),
  aa1brAptSqFt: text("aa_1br_apt_sq_ft"),
  aa2br2bthAptSqFt: text("aa_2br_2bth_apt_sq_ft"),
  villa1brSqFt: text("villa_1br_sq_ft"),
  villa2brSqFt: text("villa_2br_sq_ft"),
  villa3brSqFt: text("villa_3br_sq_ft"),
  villa4brSqFt: text("villa_4br_sq_ft"),
  
  // Square Footage - IL
  ilStudioSqFt: text("il_studio_sq_ft"),
  il1brSqFt: text("il_1br_sq_ft"),
  il2br1bthSqFt: text("il_2br_1bth_sq_ft"),
  il2br15bthSqFt: text("il_2br_1_5bth_sq_ft"),
  il2br2bthSqFt: text("il_2br_2bth_sq_ft"),
  
  // Square Footage - EL
  elStudioSqFt: text("el_studio_sq_ft"),
  el1brSqFt: text("el_1br_sq_ft"),
  el2brSqFt: text("el_2br_sq_ft"),
  
  // Square Footage - AL
  alCompanionSqFt: text("al_companion_sq_ft"),
  alStudioSqFt: text("al_studio_sq_ft"),
  al1brSqFt: text("al_1br_sq_ft"),
  al2brSqFt: text("al_2br_sq_ft"),
  
  // Square Footage - MC
  mcSemiPrivateSqFt: text("mc_semi_private_sq_ft"),
  mcStudioSqFt: text("mc_studio_sq_ft"),
  mc1brSqFt: text("mc_1br_sq_ft"),
  
  // Fees
  communityFee: text("community_fee"),
  secondPersonFee: text("second_person_fee"),
  petFee: text("pet_fee"),
  garageAvailable: text("garage_available"),
  garageFee: text("garage_fee"),
  carportAvailable: text("carport_available"),
  carportFee: text("carport_fee"),
  
  // Medicaid
  medicaidAccepted: text("medicaid_accepted"),
  medicaidWaiver: text("medicaid_waiver"),
  medicaidSpecifics: text("medicaid_specifics"),
  
  // Unit Counts
  unitCount: text("unit_count"),
  aaCount: text("aa_count"),
  ilCount: text("il_count"),
  elCount: text("el_count"),
  alCount: text("al_count"),
  mcCount: text("mc_count"),
  
  // Building Details
  opened: text("opened"),
  numberOfFloors: text("number_of_floors"),
  elevators: text("elevators"),
  emergencyResponsePendant: text("emergency_response_pendant"),
  
  // Kitchen & Meals
  fullKitchen: text("full_kitchen"),
  kitchenette: text("kitchenette"),
  mealsIncludedAA: text("meals_included_aa"),
  mealsIncludedIL: text("meals_included_il"),
  mealsIncludedEL: text("meals_included_el"),
  mealsIncludedAL: text("meals_included_al"),
  mealsIncludedMC: text("meals_included_mc"),
  allMealsIncluded: text("all_meals_included"),
  additionalMealPlanAvailable: text("additional_meal_plan_available"),
  additionalMealPlanCost: text("additional_meal_plan_cost"),
  
  // Laundry Services
  personalAndLinenLaundryServicesIncluded: text("personal_and_linen_laundry_services_included"),
  linenServicesOnly: text("linen_services_only"),
  laundryInUnit: text("laundry_in_unit"),
  publicLaundryFacilities: text("public_laundry_facilities"),
  
  // Transportation & Amenities
  shuttle: text("shuttle"),
  smokingAllowed: text("smoking_allowed"),
  smokingAreas: text("smoking_areas"),
  balconyOrPatioAvailable: text("balcony_or_patio_available"),
  balconyOrPatio: text("balcony_or_patio"),
  
  // Care Services
  privateDutyHomeCare: text("private_duty_home_care"),
  skilledHomeCareTherapy: text("skilled_home_care_therapy"),
  
  // Lease Terms
  monthToMonthLeaseTerms: text("month_to_month_lease_terms"),
  monthToMonth: text("month_to_month"),
  twelveMonthLeaseTerms: text("twelve_month_lease_terms"),
  
  // Location
  whereabouts: text("whereabouts"),
  latitude: text("latitude"),
  longitude: text("longitude"),
  geocodedAt: date("geocoded_at"),
  
  // Legacy compatibility fields (for frontend compatibility)
  name: text("name"),
  address: text("address"),
  specialistName: text("specialist_name"),
  careTypes: json("care_types").$type<string[]>().default([]),
  pricing: json("pricing").$type<Record<string, string>>().default({}),
  squareFootage: json("square_footage").$type<Record<string, string>>().default({}),
  brand: text("brand"),
});

export const specialists = pgTable("specialists", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  assignedCommunities: json("assigned_communities").$type<string[]>().notNull().default([]),
  addresses: json("addresses").$type<string[]>().notNull().default([]),
});

export const floorPlans = pgTable("floor_plans", {
  id: serial("id").primaryKey(),
  communityId: integer("community_id").notNull().references(() => communities.id, { onDelete: "cascade" }),
  name: text("name").notNull(), // e.g., "Windsor Floor Plan"
  bedrooms: integer("bedrooms").notNull(),
  bathrooms: real("bathrooms").notNull(), // 1.5, 2.5, etc.
  squareFootage: integer("square_footage"),
  careLevel: text("care_level").notNull(), // "Independent Living", "Assisted Living", etc.
  basePrice: text("base_price"), // Monthly base price
  entryFee: text("entry_fee"),
  availability: text("availability"), // "Available", "Waitlist", "Unavailable"
  description: text("description"),
  createdAt: date("created_at").defaultNow(),
  updatedAt: date("updated_at").defaultNow(),
});

// Relations
export const communitiesRelations = relations(communities, ({ many }) => ({
  floorPlans: many(floorPlans),
}));

export const floorPlansRelations = relations(floorPlans, ({ one }) => ({
  community: one(communities, {
    fields: [floorPlans.communityId],
    references: [communities.id],
  }),
}));

// Insert schemas
export const insertCommunitySchema = createInsertSchema(communities).omit({
  id: true,
});

export const insertSpecialistSchema = createInsertSchema(specialists).omit({
  id: true,
});

export const insertFloorPlanSchema = createInsertSchema(floorPlans).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type Community = typeof communities.$inferSelect & {
  // Additional fields from CSV
  whereabouts?: string | null;
  numberOfFloors?: string | null;
  elevators?: string | null;
  totalUnits?: string | null;
  ilUnits?: string | null;
  alUnits?: string | null;
  mcUnits?: string | null;
  medicaidAccepted?: string | null;
  diningOptions?: string | null;
  serviceLevels?: string | null;
  shuttle?: string | null;
  shuttleHours?: string | null;
  shuttleDistance?: string | null;
  shuttleDestinations?: string | null;
  smokingAllowed?: string | null;
  smokingArea?: string | null;
  laundryInUnit?: string | null;
  publicLaundryMachines?: string | null;
  laundryRoomHours?: string | null;
  pool?: string | null;
  fitnessCenter?: string | null;
  library?: string | null;
  theater?: string | null;
  salon?: string | null;
  leasingTerms?: string | null;
  monthToMonth?: string | null;
  twelveMonth?: string | null;
  frontDeskHours?: string | null;
  laurusCorsoOnSite?: string | null;
  ilAddOnServices?: string | null;
  hoyerLiftAccepted?: string | null;
  twoPersonAssistAccepted?: string | null;
  specialDietsAccepted?: string | null;
  yearOpened?: string | null;
  buildingLayout?: string | null;
  numberOfElevators?: string | null;
  garages?: string | null;
  carports?: string | null;
  numberOfAcres?: string | null;
  emergencyResponse?: string | null;
  individualHeatingCooling?: string | null;
  balconyPatio?: string | null;
  closetSpace?: string | null;
  cableInternetPhone?: string | null;
  kitchenInfo?: string | null;
  mealsIncluded?: string | null;
};
export type InsertCommunity = z.infer<typeof insertCommunitySchema>;
export type Specialist = typeof specialists.$inferSelect;
export type InsertSpecialist = z.infer<typeof insertSpecialistSchema>;
export type FloorPlan = typeof floorPlans.$inferSelect;
export type InsertFloorPlan = z.infer<typeof insertFloorPlanSchema>;
