import { X, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Community } from "@shared/schema";

interface CommunityDetailModalProps {
  community: Community | null;
  isOpen: boolean;
  onClose: () => void;
  onContact: (community: Community) => void;
}

export function CommunityDetailModal({ 
  community, 
  isOpen, 
  onClose, 
  onContact 
}: CommunityDetailModalProps) {
  if (!isOpen || !community) return null;

  const getCareTypeBadgeColor = (careType: string) => {
    switch (careType) {
      case "IL": return "bg-blue-100 text-blue-800";
      case "AL": return "bg-green-100 text-green-800";
      case "MC": return "bg-purple-100 text-purple-800";
      case "AA": return "bg-amber-100 text-amber-800";
      case "EL": return "bg-cyan-100 text-cyan-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-screen overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Community Details</h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          
          {/* Community Header */}
          <div className="mb-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-2">{community.name}</h3>
            <p className="text-gray-600 mb-4">{community.address}</p>
            <div className="flex items-center space-x-2">
              {community.careTypes.map((careType) => (
                <Badge
                  key={careType}
                  className={`${getCareTypeBadgeColor(careType)} text-sm font-medium`}
                >
                  {careType}
                </Badge>
              ))}
            </div>
          </div>

          {/* Detailed Information Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Pricing Details */}
            {(() => {
              const availableRangePricing = Object.entries(community.rangePricing || {}).filter(([key, value]) => 
                value && value.toString().trim() !== '' && value.toString().trim() !== '—' && value.toString().trim() !== 'None'
              );
              const availableDetailedPricing = Object.entries(community.pricing).filter(([key, value]) => 
                value && value.toString().trim() !== '' && value.toString().trim() !== '—' && value.toString().trim() !== 'None'
              );
              
              return (availableRangePricing.length > 0 || availableDetailedPricing.length > 0) && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-3">Pricing Information</h4>
                  <div className="space-y-4">
                    {/* Range Pricing by Care Level */}
                    {availableRangePricing.length > 0 && (
                      <div>
                        <h5 className="text-sm font-medium text-gray-700 mb-2">Pricing by Care Level</h5>
                        <div className="space-y-2">
                          {availableRangePricing.map(([key, value]) => (
                            <div key={key} className="flex justify-between items-center">
                              <span className="text-sm text-gray-600">{key}:</span>
                              <span className="font-medium">{value.toString().startsWith('$') ? value : `$${value}`}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {/* Detailed Unit Pricing */}
                    {availableDetailedPricing.length > 0 && (
                      <div>
                        <h5 className="text-sm font-medium text-gray-700 mb-2">Detailed Unit Pricing</h5>
                        <div className="space-y-2">
                          {availableDetailedPricing.map(([key, value]) => (
                            <div key={key} className="flex justify-between items-center">
                              <span className="text-sm text-gray-600">{key}:</span>
                              <span className="font-medium">{value.toString().startsWith('$') ? value : `$${value}`}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* Square Footage */}
            {(() => {
              const availableSquareFootage = Object.entries(community.squareFootage).filter(([key, value]) => 
                value && value.toString().trim() !== '' && value.toString().trim() !== '—' && value.toString().trim() !== 'None'
              );
              return availableSquareFootage.length > 0 && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-3">Square Footage</h4>
                  <div className="space-y-3">
                    {availableSquareFootage.map(([key, value]) => (
                      <div key={key} className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">{key}:</span>
                        <span className="font-medium">{value} sq ft</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* Additional Information */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-semibold text-gray-900 mb-3">Additional Information</h4>
              <div className="space-y-2">
                {community.phoneNumber && (
                  <div>
                    <span className="text-sm text-gray-600">Phone:</span>
                    <span className="font-medium ml-2">{community.phoneNumber}</span>
                  </div>
                )}
                {community.timezone && (
                  <div>
                    <span className="text-sm text-gray-600">Timezone:</span>
                    <span className="font-medium ml-2">{community.timezone}</span>
                  </div>
                )}
                {community.communityFee && (
                  <div>
                    <span className="text-sm text-gray-600">Community Fee:</span>
                    <span className="font-medium ml-2">{community.communityFee}</span>
                  </div>
                )}
                {community.petFee && (
                  <div>
                    <span className="text-sm text-gray-600">Pet Policy:</span>
                    <span className="font-medium ml-2">{community.petFee}</span>
                  </div>
                )}
                {community.secondPersonFee && (
                  <div>
                    <span className="text-sm text-gray-600">Second Person Fee:</span>
                    <span className="font-medium ml-2">{community.secondPersonFee}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Operational Details */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-semibold text-gray-900 mb-3">Operational Details</h4>
              <div className="space-y-2">
                {community.shuttle && (
                  <div>
                    <span className="text-sm text-gray-600">Shuttle:</span>
                    <span className="font-medium ml-2">{community.shuttle}</span>
                  </div>
                )}
                {community.smoking && (
                  <div>
                    <span className="text-sm text-gray-600">Smoking:</span>
                    <span className="font-medium ml-2">{community.smoking}</span>
                  </div>
                )}
                {community.balconyPatio && (
                  <div>
                    <span className="text-sm text-gray-600">Balcony/Patio:</span>
                    <span className="font-medium ml-2">{community.balconyPatio}</span>
                  </div>
                )}
                {community.laundryFacilities && (
                  <div>
                    <span className="text-sm text-gray-600">Laundry:</span>
                    <span className="font-medium ml-2">{community.laundryFacilities}</span>
                  </div>
                )}
                {community.mealsIncluded && (
                  <div>
                    <span className="text-sm text-gray-600">Meals Included:</span>
                    <span className="font-medium ml-2">{community.mealsIncluded}</span>
                  </div>
                )}
                {community.emergencyResponse && (
                  <div>
                    <span className="text-sm text-gray-600">Emergency Response:</span>
                    <span className="font-medium ml-2">{community.emergencyResponse}</span>
                  </div>
                )}
                {community.leasingTerms && (
                  <div>
                    <span className="text-sm text-gray-600">Leasing Terms:</span>
                    <span className="font-medium ml-2">{community.leasingTerms}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Location Details */}
            {community.whereabouts && (
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-3">Location Details</h4>
                <p className="text-sm text-gray-700">{community.whereabouts}</p>
              </div>
            )}

            {/* Capacity Information */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-semibold text-gray-900 mb-3">Capacity Information</h4>
              <div className="grid grid-cols-2 gap-4">
                {community.unitCount && (
                  <div>
                    <span className="text-sm text-gray-600">Total Units:</span>
                    <span className="font-medium ml-2">{community.unitCount}</span>
                  </div>
                )}
                {community.ilCount && (
                  <div>
                    <span className="text-sm text-gray-600">IL Units:</span>
                    <span className="font-medium ml-2">{community.ilCount}</span>
                  </div>
                )}
                {community.alCount && (
                  <div>
                    <span className="text-sm text-gray-600">AL Units:</span>
                    <span className="font-medium ml-2">{community.alCount}</span>
                  </div>
                )}
                {community.mcCount && (
                  <div>
                    <span className="text-sm text-gray-600">MC Units:</span>
                    <span className="font-medium ml-2">{community.mcCount}</span>
                  </div>
                )}
                {community.yearOpened && (
                  <div>
                    <span className="text-sm text-gray-600">Year Opened:</span>
                    <span className="font-medium ml-2">{community.yearOpened}</span>
                  </div>
                )}
                {community.numberOfFloors && (
                  <div>
                    <span className="text-sm text-gray-600">Floors:</span>
                    <span className="font-medium ml-2">{community.numberOfFloors}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Community Specialist */}
            {community.specialistName && (
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-3">Community Specialist</h4>
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{community.specialistName}</p>
                    <p className="text-sm text-gray-600">Community Specialist</p>
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  <Button
                    onClick={() => onContact(community)}
                    className="w-full bg-primary hover:bg-primary/90 text-white"
                  >
                    Contact Specialist
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full"
                  >
                    View Other Communities
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
