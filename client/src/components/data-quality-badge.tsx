import { Badge } from "@/components/ui/badge";
import { AlertCircle, CheckCircle, Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface DataQualityBadgeProps {
  community: any;
}

export function DataQualityBadge({ community }: DataQualityBadgeProps) {
  const getMissingFields = () => {
    const missing: string[] = [];
    
    // Basic info check
    if (!community.propertyName) missing.push('Property Name');
    if (!community.streetAddress) missing.push('Street Address');
    if (!community.phoneNumber) missing.push('Phone Number');
    
    // Care type pricing check
    if (community.offersAA === 'Yes' && !community.aaPricing) missing.push('AA Pricing');
    if (community.offersIL === 'Yes' && !community.ilPricing) missing.push('IL Pricing');
    if (community.offersAL === 'Yes' && !community.alPricing) missing.push('AL Pricing');
    if (community.offersMC === 'Yes' && !community.mcPricing) missing.push('MC Pricing');
    
    return missing;
  };
  
  const missingFields = getMissingFields();
  const completeness = Math.round(((10 - missingFields.length) / 10) * 100);
  
  if (completeness === 100) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger>
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300">
              <CheckCircle className="w-3 h-3 mr-1" />
              Complete
            </Badge>
          </TooltipTrigger>
          <TooltipContent>
            <p>All required data is present</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }
  
  if (completeness >= 80) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger>
            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-300">
              <Info className="w-3 h-3 mr-1" />
              {completeness}% Complete
            </Badge>
          </TooltipTrigger>
          <TooltipContent>
            <p>Missing: {missingFields.join(', ')}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }
  
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger>
          <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-300">
            <AlertCircle className="w-3 h-3 mr-1" />
            {completeness}% Complete
          </Badge>
        </TooltipTrigger>
        <TooltipContent>
          <p>Missing: {missingFields.join(', ')}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}