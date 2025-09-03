import { Heart, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Community } from "@shared/schema";

interface CommunityCardProps {
  community: Community;
  onViewDetails: (community: Community) => void;
  onContact: (community: Community) => void;
}

export function CommunityCard({ community, onViewDetails, onContact }: CommunityCardProps) {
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

  const getPricingEntries = () => {
    // Use rangePricing for community cards (shows price ranges by care level)
    return Object.entries(community.rangePricing || {})
      .filter(([key, value]) => 
        value && value.toString().trim() !== '' && value.toString().trim() !== '—' && value.toString().trim() !== 'None'
      )
      .slice(0, 3);
  };



  return (
    <div className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow border border-gray-200">
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              {community.name}
            </h3>
            <p className="text-sm text-gray-600 mb-2">
              {community.address}
            </p>
            <div className="flex items-center space-x-2 mb-3">
              {community.careTypes.map((careType) => (
                <Badge
                  key={careType}
                  className={`${getCareTypeBadgeColor(careType)} text-xs font-medium`}
                >
                  {careType}
                </Badge>
              ))}
            </div>
          </div>
          <div className="flex flex-col space-y-1">
            <button className="text-gray-400 hover:text-gray-600 transition-colors">
              <Heart className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Phone Number */}
        {community.phoneNumber && (
          <div className="mb-3">
            <div className="flex items-center space-x-2 text-sm">
              <span className="text-gray-600">Phone:</span>
              <span className="font-medium">{community.phoneNumber}</span>
            </div>
          </div>
        )}

        {/* Pricing Information */}
        {getPricingEntries().length > 0 && (
          <div className="mb-3">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Pricing</h4>
            <div className="space-y-1 text-sm">
              {getPricingEntries().map(([key, value]) => (
                <div key={key} className="flex justify-between">
                  <span className="text-gray-600">{key}:</span>
                  <span className="font-medium">{value.toString().startsWith('$') ? value : `$${value}`}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Fees */}
        {(community.communityFee || community.secondPersonFee) && (
          <div className="mb-3">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Fees</h4>
            <div className="space-y-1 text-sm">
              {community.communityFee && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Community Fee:</span>
                  <span className="font-medium">{community.communityFee}</span>
                </div>
              )}
              {community.secondPersonFee && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Second Person Fee:</span>
                  <span className="font-medium">{community.secondPersonFee}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Community Specialist */}
        {community.specialistName && (
          <div className="mb-4 p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-2">
              <User className="w-4 h-4 text-primary" />
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {community.specialistName}
                </p>
                <p className="text-xs text-gray-600">Community Specialist</p>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex space-x-2">
          <Button
            onClick={() => onViewDetails(community)}
            className="flex-1 bg-primary hover:bg-primary/90 text-white"
          >
            View Details
          </Button>
          <Button
            onClick={() => onContact(community)}
            variant="outline"
            className="px-4"
          >
            Contact
          </Button>
        </div>
      </div>
    </div>
  );
}
