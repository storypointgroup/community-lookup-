import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, X, Phone, MapPin, Clock, DollarSign, Home, Users } from "lucide-react";
import type { Community } from "@shared/schema";

interface CommunityDetailModalProps {
  community: Community | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CommunityDetailModal({ community, open, onOpenChange }: CommunityDetailModalProps) {
  if (!community) return null;

  const renderYesNo = (value: string | null | undefined) => {
    if (!value) return <span className="text-muted-foreground">N/A</span>;
    if (value === 'Y' || value === 'Yes') return <Check className="h-4 w-4 text-green-600" />;
    if (value === 'N' || value === 'No') return <X className="h-4 w-4 text-red-600" />;
    return <span>{value}</span>;
  };

  const renderValue = (value: string | null | undefined) => {
    if (!value || value === '—' || value === 'N/A') return <span className="text-muted-foreground">Not available</span>;
    return <span>{value}</span>;
  };

  const formatPrice = (price: string | null | undefined) => {
    if (!price || price === '—' || price === 'N/A') return 'N/A';
    if (price.startsWith('$')) return price;
    return `$${price}`;
  };

  // Determine which care types are offered
  const careTypes = [];
  if (community.offersAA === 'Y' || community.offersAA === 'Yes') careTypes.push('Active Adult');
  if (community.offersIL === 'Y' || community.offersIL === 'Yes') careTypes.push('Independent Living');
  if (community.offersEL === 'Y' || community.offersEL === 'Yes') careTypes.push('Enhanced Living');
  if (community.offersAL === 'Y' || community.offersAL === 'Yes') careTypes.push('Assisted Living');
  if (community.offersMC === 'Y' || community.offersMC === 'Yes') careTypes.push('Memory Care');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">{community.propertyName || community.name}</DialogTitle>
          <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <MapPin className="h-4 w-4" />
              {community.city}, {community.state} {community.zipCode}
            </span>
            {community.phoneNumber && (
              <span className="flex items-center gap-1">
                <Phone className="h-4 w-4" />
                {community.phoneNumber}
              </span>
            )}
          </div>
          <div className="flex gap-2 mt-3">
            {careTypes.map(type => (
              <Badge key={type} variant="secondary">{type}</Badge>
            ))}
          </div>
        </DialogHeader>

        <Tabs defaultValue="overview" className="mt-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="pricing">Pricing</TabsTrigger>
            <TabsTrigger value="units">Units</TabsTrigger>
            <TabsTrigger value="amenities">Amenities</TabsTrigger>
            <TabsTrigger value="care">Care</TabsTrigger>
            <TabsTrigger value="details">Details</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="grid gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Basic Information</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium">Community Type</p>
                    <p className="text-sm text-muted-foreground">{renderValue(community.communityType)}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Community Specialist</p>
                    <p className="text-sm text-muted-foreground">{renderValue(community.communitySpecialist)}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Address</p>
                    <p className="text-sm text-muted-foreground">{community.streetAddress || community.propertyAddress}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Timezone</p>
                    <p className="text-sm text-muted-foreground">{renderValue(community.timezone)}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Whereabouts</p>
                    <p className="text-sm text-muted-foreground">{renderValue(community.whereabouts)}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Opened</p>
                    <p className="text-sm text-muted-foreground">{renderValue(community.opened)}</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Fees</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium">Community Fee</p>
                    <p className="text-sm text-muted-foreground">{formatPrice(community.communityFee)}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Second Person Fee</p>
                    <p className="text-sm text-muted-foreground">{formatPrice(community.secondPersonFee)}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Pet Fee</p>
                    <p className="text-sm text-muted-foreground">{formatPrice(community.petFee)}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Garage Fee</p>
                    <p className="text-sm text-muted-foreground">
                      {(community.garageAvailable === 'Y' || community.garageAvailable === 'Yes') ? formatPrice(community.garageFee) : 'Not available'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Carport Fee</p>
                    <p className="text-sm text-muted-foreground">
                      {(community.carportAvailable === 'Y' || community.carportAvailable === 'Yes') ? formatPrice(community.carportFee) : 'Not available'}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Medicaid Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-sm font-medium">Medicaid Accepted</p>
                    <p className="text-sm text-muted-foreground">
                      {community.medicaidAccepted || 'Not specified'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Medicaid Waiver</p>
                    <div className="flex items-center gap-2 mt-1">
                      {renderYesNo(community.medicaidWaiver)}
                      <span className="text-sm text-muted-foreground">
                        {!community.medicaidWaiver ? 'N/A' : 
                         (community.medicaidWaiver === 'Y' || community.medicaidWaiver === 'Yes') ? 'Yes' : 'No'}
                      </span>
                    </div>
                  </div>
                  {community.medicaidSpecifics && (
                    <div>
                      <p className="text-sm font-medium">Medicaid Specifics</p>
                      <p className="text-sm text-muted-foreground mt-1">{community.medicaidSpecifics}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="pricing">
            <div className="grid gap-4">
              {(community.offersAA === 'Y' || community.offersAA === 'Yes') && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Active Adult Pricing</CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium">Base Pricing</p>
                      <p className="text-sm text-muted-foreground">{formatPrice(community.aaPricing)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Studio Apt</p>
                      <p className="text-sm text-muted-foreground">{formatPrice(community.aaStudioApt)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">1BR Apt</p>
                      <p className="text-sm text-muted-foreground">{formatPrice(community.aa1brApt)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">2BR/2BTH Apt</p>
                      <p className="text-sm text-muted-foreground">{formatPrice(community.aa2br2bthApt)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Villa 1BR</p>
                      <p className="text-sm text-muted-foreground">{formatPrice(community.aaVilla1br)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Villa 2BR</p>
                      <p className="text-sm text-muted-foreground">{formatPrice(community.aaVilla2br)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Villa 3BR</p>
                      <p className="text-sm text-muted-foreground">{formatPrice(community.aaVilla3br)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Villa 4BR</p>
                      <p className="text-sm text-muted-foreground">{formatPrice(community.aaVilla4br)}</p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {(community.offersIL === 'Y' || community.offersIL === 'Yes') && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Independent Living Pricing</CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium">Base Pricing</p>
                      <p className="text-sm text-muted-foreground">{formatPrice(community.ilPricing)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Studio</p>
                      <p className="text-sm text-muted-foreground">{formatPrice(community.ilStudio)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">1BR</p>
                      <p className="text-sm text-muted-foreground">{formatPrice(community.il1br)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">2BR/1BTH</p>
                      <p className="text-sm text-muted-foreground">{formatPrice(community.il2br1bth)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">2BR/1.5BTH</p>
                      <p className="text-sm text-muted-foreground">{formatPrice(community.il2br15bth)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">2BR/2BTH</p>
                      <p className="text-sm text-muted-foreground">{formatPrice(community.il2br2bth)}</p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {(community.offersEL === 'Y' || community.offersEL === 'Yes') && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Enhanced Living Pricing</CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium">Base Pricing</p>
                      <p className="text-sm text-muted-foreground">{formatPrice(community.elPricing)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Studio</p>
                      <p className="text-sm text-muted-foreground">{formatPrice(community.elStudio)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">1BR</p>
                      <p className="text-sm text-muted-foreground">{formatPrice(community.el1br)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">2BR</p>
                      <p className="text-sm text-muted-foreground">{formatPrice(community.el2br)}</p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {(community.offersAL === 'Y' || community.offersAL === 'Yes') && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Assisted Living Pricing</CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium">Base Pricing</p>
                      <p className="text-sm text-muted-foreground">{formatPrice(community.alPricing)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Companion</p>
                      <p className="text-sm text-muted-foreground">{formatPrice(community.alCompanion)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Studio</p>
                      <p className="text-sm text-muted-foreground">{formatPrice(community.alStudio)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">1BR</p>
                      <p className="text-sm text-muted-foreground">{formatPrice(community.al1br)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">2BR</p>
                      <p className="text-sm text-muted-foreground">{formatPrice(community.al2br)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Care Price Range</p>
                      <p className="text-sm text-muted-foreground">{renderValue(community.alCarePriceRange)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Care Levels</p>
                      <p className="text-sm text-muted-foreground">{renderValue(community.alCareLevels)}</p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {(community.offersMC === 'Y' || community.offersMC === 'Yes') && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Memory Care Pricing</CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium">Base Pricing</p>
                      <p className="text-sm text-muted-foreground">{formatPrice(community.mcPricing)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Companion</p>
                      <p className="text-sm text-muted-foreground">{formatPrice(community.mcCompanion)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Studio</p>
                      <p className="text-sm text-muted-foreground">{formatPrice(community.mcStudio)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">1BR</p>
                      <p className="text-sm text-muted-foreground">{formatPrice(community.mc1br)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Care Price Range</p>
                      <p className="text-sm text-muted-foreground">{renderValue(community.mcCarePriceRange)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Care Levels</p>
                      <p className="text-sm text-muted-foreground">{renderValue(community.mcCareLevels)}</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="units">
            <div className="grid gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Unit Counts</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium">Total Units</p>
                    <p className="text-sm text-muted-foreground">{renderValue(community.unitCount)}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Active Adult</p>
                    <p className="text-sm text-muted-foreground">{renderValue(community.aaCount)}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Independent Living</p>
                    <p className="text-sm text-muted-foreground">{renderValue(community.ilCount)}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Enhanced Living</p>
                    <p className="text-sm text-muted-foreground">{renderValue(community.elCount)}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Assisted Living</p>
                    <p className="text-sm text-muted-foreground">{renderValue(community.alCount)}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Memory Care</p>
                    <p className="text-sm text-muted-foreground">{renderValue(community.mcCount)}</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Square Footage</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {(community.offersAA === 'Y' || community.offersAA === 'Yes') && (
                    <div>
                      <p className="text-sm font-semibold mb-2">Active Adult</p>
                      <div className="grid grid-cols-2 gap-2 ml-4">
                        {community.aaStudioAptSqFt && <div className="text-sm">Studio Apt: {community.aaStudioAptSqFt} sq ft</div>}
                        {community.aa1brAptSqFt && <div className="text-sm">1BR Apt: {community.aa1brAptSqFt} sq ft</div>}
                        {community.aa2br2bthAptSqFt && <div className="text-sm">2BR/2BTH Apt: {community.aa2br2bthAptSqFt} sq ft</div>}
                        {community.villa1brSqFt && <div className="text-sm">Villa 1BR: {community.villa1brSqFt} sq ft</div>}
                        {community.villa2brSqFt && <div className="text-sm">Villa 2BR: {community.villa2brSqFt} sq ft</div>}
                        {community.villa3brSqFt && <div className="text-sm">Villa 3BR: {community.villa3brSqFt} sq ft</div>}
                        {community.villa4brSqFt && <div className="text-sm">Villa 4BR: {community.villa4brSqFt} sq ft</div>}
                      </div>
                    </div>
                  )}
                  {(community.offersIL === 'Y' || community.offersIL === 'Yes') && (
                    <div>
                      <p className="text-sm font-semibold mb-2">Independent Living</p>
                      <div className="grid grid-cols-2 gap-2 ml-4">
                        {community.ilStudioSqFt && <div className="text-sm">Studio: {community.ilStudioSqFt} sq ft</div>}
                        {community.il1brSqFt && <div className="text-sm">1BR: {community.il1brSqFt} sq ft</div>}
                        {community.il2br1bthSqFt && <div className="text-sm">2BR/1BTH: {community.il2br1bthSqFt} sq ft</div>}
                        {community.il2br15bthSqFt && <div className="text-sm">2BR/1.5BTH: {community.il2br15bthSqFt} sq ft</div>}
                        {community.il2br2bthSqFt && <div className="text-sm">2BR/2BTH: {community.il2br2bthSqFt} sq ft</div>}
                      </div>
                    </div>
                  )}
                  {(community.offersEL === 'Y' || community.offersEL === 'Yes') && (
                    <div>
                      <p className="text-sm font-semibold mb-2">Enhanced Living</p>
                      <div className="grid grid-cols-2 gap-2 ml-4">
                        {community.elStudioSqFt && <div className="text-sm">Studio: {community.elStudioSqFt} sq ft</div>}
                        {community.el1brSqFt && <div className="text-sm">1BR: {community.el1brSqFt} sq ft</div>}
                        {community.el2brSqFt && <div className="text-sm">2BR: {community.el2brSqFt} sq ft</div>}
                      </div>
                    </div>
                  )}
                  {(community.offersAL === 'Y' || community.offersAL === 'Yes') && (
                    <div>
                      <p className="text-sm font-semibold mb-2">Assisted Living</p>
                      <div className="grid grid-cols-2 gap-2 ml-4">
                        {community.alCompanionSqFt && <div className="text-sm">Companion: {community.alCompanionSqFt} sq ft</div>}
                        {community.alStudioSqFt && <div className="text-sm">Studio: {community.alStudioSqFt} sq ft</div>}
                        {community.al1brSqFt && <div className="text-sm">1BR: {community.al1brSqFt} sq ft</div>}
                        {community.al2brSqFt && <div className="text-sm">2BR: {community.al2brSqFt} sq ft</div>}
                      </div>
                    </div>
                  )}
                  {(community.offersMC === 'Y' || community.offersMC === 'Yes') && (
                    <div>
                      <p className="text-sm font-semibold mb-2">Memory Care</p>
                      <div className="grid grid-cols-2 gap-2 ml-4">
                        {community.mcSemiPrivateSqFt && <div className="text-sm">Semi Private: {community.mcSemiPrivateSqFt} sq ft</div>}
                        {community.mcStudioSqFt && <div className="text-sm">Studio: {community.mcStudioSqFt} sq ft</div>}
                        {community.mc1brSqFt && <div className="text-sm">1BR: {community.mc1brSqFt} sq ft</div>}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="amenities">
            <div className="grid gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Building Features</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium">Number of Floors</p>
                    <p className="text-sm text-muted-foreground">{renderValue(community.numberOfFloors)}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Elevators</p>
                    <p className="text-sm text-muted-foreground">{renderValue(community.elevators) || 'None'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Emergency Response Pendant</p>
                    <p className="text-sm text-muted-foreground">{renderValue(community.emergencyResponsePendant) || 'Not available'}</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Kitchen & Dining</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium">Full Kitchen</p>
                    <p className="text-sm text-muted-foreground">
                      {community.fullKitchen ? community.fullKitchen : 'Not available'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Kitchenette</p>
                    <p className="text-sm text-muted-foreground">
                      {community.kitchenette ? community.kitchenette : 'Not available'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">All Meals Included</p>
                    <p className="text-sm text-muted-foreground">
                      {community.allMealsIncluded ? community.allMealsIncluded : 'Not specified'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Additional Meal Plan</p>
                    <div className="flex items-center gap-2 mt-1">
                      {renderYesNo(community.additionalMealPlanAvailable)}
                      {community.additionalMealPlanCost && (
                        <span className="text-sm text-muted-foreground">{formatPrice(community.additionalMealPlanCost)}</span>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Meals by Care Type</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium">Active Adult Meals</p>
                    <p className="text-sm text-muted-foreground">
                      {community.mealsIncludedAA || 'Not specified'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Independent Living Meals</p>
                    <p className="text-sm text-muted-foreground">
                      {community.mealsIncludedIL || 'Not specified'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Enhanced Living Meals</p>
                    <p className="text-sm text-muted-foreground">
                      {community.mealsIncludedEL || 'Not specified'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Assisted Living Meals</p>
                    <p className="text-sm text-muted-foreground">
                      {community.mealsIncludedAL || 'Not specified'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Memory Care Meals</p>
                    <p className="text-sm text-muted-foreground">
                      {community.mealsIncludedMC || 'Not specified'}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Laundry Services</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium">Personal & Linen Services</p>
                    <p className="text-sm text-muted-foreground">
                      {community.personalAndLinenLaundryServicesIncluded || 'Not specified'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Linen Services Only</p>
                    <p className="text-sm text-muted-foreground">
                      {community.linenServicesOnly || 'Not specified'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Laundry In Unit</p>
                    <p className="text-sm text-muted-foreground">
                      {community.laundryInUnit || 'Not specified'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Public Laundry Facilities</p>
                    <p className="text-sm text-muted-foreground">
                      {community.publicLaundryFacilities || 'Not specified'}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Other Amenities</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium">Shuttle Service</p>
                    <p className="text-sm text-muted-foreground">{renderValue(community.shuttle) || 'Not available'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Smoking Allowed</p>
                    <div className="flex items-center gap-2 mt-1">
                      {renderYesNo(community.smokingAllowed)}
                      <span className="text-sm text-muted-foreground">{(community.smokingAllowed === 'Y' || community.smokingAllowed === 'Yes') ? 'Yes' : 'No'}</span>
                    </div>
                  </div>
                  {community.smokingAreas && (
                    <div>
                      <p className="text-sm font-medium">Smoking Areas</p>
                      <p className="text-sm text-muted-foreground">{community.smokingAreas}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-medium">Balcony/Patio Available</p>
                    <div className="flex items-center gap-2 mt-1">
                      {renderYesNo(community.balconyOrPatioAvailable)}
                      <span className="text-sm text-muted-foreground">{(community.balconyOrPatioAvailable === 'Y' || community.balconyOrPatioAvailable === 'Yes') ? 'Yes' : 'No'}</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Balcony/Patio Type</p>
                    <p className="text-sm text-muted-foreground">{renderValue(community.balconyOrPatio)}</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="care">
            <div className="grid gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Care Services</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium">Private Duty Home Care</p>
                    <p className="text-sm text-muted-foreground">{renderValue(community.privateDutyHomeCare) || 'Not available'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Skilled Home Care Therapy</p>
                    <p className="text-sm text-muted-foreground">{renderValue(community.skilledHomeCareTherapy) || 'Not available'}</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="details">
            <div className="grid gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Lease Terms</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium">Month to Month Lease</p>
                    <div className="flex items-center gap-2 mt-1">
                      {renderYesNo(community.monthToMonthLeaseTerms)}
                      <span className="text-sm text-muted-foreground">{(community.monthToMonthLeaseTerms === 'Y' || community.monthToMonthLeaseTerms === 'Yes') ? 'Available' : 'Not available'}</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Month to Month Details</p>
                    <p className="text-sm text-muted-foreground">{renderValue(community.monthToMonth) || 'Not specified'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">12 Month Lease Terms</p>
                    <div className="flex items-center gap-2 mt-1">
                      {renderYesNo(community.twelveMonthLeaseTerms)}
                      <span className="text-sm text-muted-foreground">{(community.twelveMonthLeaseTerms === 'Y' || community.twelveMonthLeaseTerms === 'Yes') ? 'Available' : 'Not available'}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Parking</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium">Garage Available</p>
                    <div className="flex items-center gap-2 mt-1">
                      {renderYesNo(community.garageAvailable)}
                      <span className="text-sm text-muted-foreground">{(community.garageAvailable === 'Y' || community.garageAvailable === 'Yes') ? 'Yes' : 'No'}</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Carport Available</p>
                    <div className="flex items-center gap-2 mt-1">
                      {renderYesNo(community.carportAvailable)}
                      <span className="text-sm text-muted-foreground">{(community.carportAvailable === 'Y' || community.carportAvailable === 'Yes') ? 'Yes' : 'No'}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}