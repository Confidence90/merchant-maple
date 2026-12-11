import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TabsContent } from '@/components/ui/tabs';
import type { VendorProfileData } from '@/services/vendorProfileApi';

interface AdditionalInfoTabProps {
  handleInputChange: (field: keyof VendorProfileData | string, value: string | boolean) => void;
  profileData: VendorProfileData;
}

export default function AdditionalInfoTab({ handleInputChange, profileData }: AdditionalInfoTabProps) {
  return (
    <TabsContent value="complementaires" className="space-y-6 mt-6">
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle>Informations complémentaires</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <Label className="text-base font-medium">Avez-vous une boutique existante ?</Label>
            <RadioGroup 
              value={profileData.has_existing_shop} 
              onValueChange={(value) => handleInputChange('has_existing_shop', value)}
              className="mt-3"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="yes" id="shop-yes" />
                <Label htmlFor="shop-yes">Oui</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="no" id="shop-no" />
                <Label htmlFor="shop-no">Non</Label>
              </div>
            </RadioGroup>
          </div>
    
          <div>
            <Label htmlFor="vendor_type" className="text-base font-medium">
              Type de vendeur
            </Label>
            <Select value={profileData.vendor_type} onValueChange={(value) => handleInputChange('vendor_type', value)}>
              <SelectTrigger className="mt-3">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="retailer">Détaillant</SelectItem>
                <SelectItem value="wholesaler">Grossiste</SelectItem>
                <SelectItem value="manufacturer">Fabricant</SelectItem>
                <SelectItem value="distributor">Distributeur</SelectItem>
                <SelectItem value="individual">Particulier</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
    </TabsContent>
  );
}
