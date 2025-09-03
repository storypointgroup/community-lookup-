import { Phone, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Community } from "@shared/schema";
import { DataQualityBadge } from "./data-quality-badge";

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

  const formatPrice = (price: string | number) => {
    if (!price || price === '—' || price === 'None') return null;
    const priceStr = price.toString();
    return priceStr.startsWith('$') ? priceStr : `$${priceStr}`;
  };

  const getPricingEntries = () => {
    // Use rangePricing for community cards (shows price ranges by care level)
    const rangePricing = (community as any).rangePricing || {};
    return Object.entries(rangePricing)
      .filter(([key, value]) => 
        value && value.toString().trim() !== '' && value.toString().trim() !== '—' && value.toString().trim() !== 'None'
      );
  };

  return (
    <div className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow border border-gray-200">
      <div className="p-6">
        {/* Header */}
        <div className="mb-4">
          <div className="flex items-start justify-between mb-1">
            <h3 className="text-lg font-semibold text-gray-900">
              {community.name}
            </h3>
            <DataQualityBadge community={community} />
          </div>
          <p className="text-sm text-gray-600 mb-2 flex items-start">
            <span>{community.address}</span>
          </p>
          
          {/* Care Types */}
          <div className="flex items-center flex-wrap gap-1 mb-3">
            {community.careTypes?.map((careType) => (
              <Badge
                key={careType}
                className={`${getCareTypeBadgeColor(careType)} text-xs font-medium`}
              >
                {careType}
              </Badge>
            ))}
          </div>

          {/* Phone Number */}
          {community.phoneNumber && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Phone className="w-3.5 h-3.5" />
              <span className="font-medium">{community.phoneNumber}</span>
            </div>
          )}
        </div>

        {/* Pricing Information */}
        {getPricingEntries().length > 0 && (
          <div className="mb-4 bg-gray-50 rounded-lg p-3">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Price Ranges</h4>
            <div className="space-y-1">
              {getPricingEntries().map(([key, value]) => {
                const formattedPrice = formatPrice(value.toString());
                if (!formattedPrice) return null;
                return (
                  <div key={key} className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">{key}:</span>
                    <span className="font-semibold text-gray-900">{formattedPrice}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Fees */}
        {(community.communityFee || community.secondPersonFee) && (
          <div className="mb-4 border-t pt-3">
            <div className="space-y-1">
              {community.communityFee && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">Community Fee:</span>
                  <span className="font-medium">{formatPrice(community.communityFee) || community.communityFee}</span>
                </div>
              )}
              {community.secondPersonFee && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">Second Person Fee:</span>
                  <span className="font-medium">{formatPrice(community.secondPersonFee) || community.secondPersonFee}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Community Specialist */}
        {community.specialistName && (
          <div className="mb-4 p-3 bg-blue-50 rounded-lg">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-blue-600" />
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
        <div className="flex gap-2">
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