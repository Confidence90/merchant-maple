import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TabsContent } from '@/components/ui/tabs';
import type { VendorProfileData } from '@/services/vendorProfileApi';

interface ShippingTabProps {
  handleInputChange: (field: keyof VendorProfileData | string, value: string | boolean) => void;
  profileData: VendorProfileData;
}

export default function ShippingTab({ handleInputChange, profileData }: ShippingTabProps) {
  return (
    <TabsContent value="expedition" className="space-y-6 mt-6">
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle>Informations d'expédition</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="shipping_zone">Zone d'expédition</Label>
            <Select value={profileData.shipping_zone} onValueChange={(value) => handleInputChange('shipping_zone', value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Bamako">Bamako</SelectItem>
                <SelectItem value="Ségou">Ségou</SelectItem>
                <SelectItem value="Koulikoro">Koulikoro</SelectItem>
                <SelectItem value="Mali">Tout le Mali</SelectItem>
              </SelectContent>
            </Select>
          </div>
    
          <div className="space-y-4">
            <h3 className="font-semibold">Adresse d'expédition</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="shipping_address_line1">Adresse ligne 1</Label>
                <Input 
                  id="shipping_address_line1" 
                  value={profileData.shipping_address_line1}
                  onChange={(e) => handleInputChange('shipping_address_line1', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="shipping_address_line2">Adresse ligne 2</Label>
                <Input 
                  id="shipping_address_line2" 
                  value={profileData.shipping_address_line2}
                  onChange={(e) => handleInputChange('shipping_address_line2', e.target.value)}
                />
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="shipping_city">Ville</Label>
                <Input 
                  id="shipping_city" 
                  value={profileData.shipping_city}
                  onChange={(e) => handleInputChange('shipping_city', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="shipping_state">Région</Label>
                <Input 
                  id="shipping_state" 
                  value={profileData.shipping_state}
                  onChange={(e) => handleInputChange('shipping_state', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="shipping_zip">Code postal</Label>
                <Input 
                  id="shipping_zip" 
                  value={profileData.shipping_zip}
                  onChange={(e) => handleInputChange('shipping_zip', e.target.value)}
                />
              </div>
            </div>
          </div>
    
          <div className="space-y-4">
            <h3 className="font-semibold">Adresse de retour</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="return_address_line1">Adresse ligne 1</Label>
                <Input 
                  id="return_address_line1" 
                  value={profileData.return_address_line1}
                  onChange={(e) => handleInputChange('return_address_line1', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="return_address_line2">Adresse ligne 2</Label>
                <Input 
                  id="return_address_line2" 
                  value={profileData.return_address_line2}
                  onChange={(e) => handleInputChange('return_address_line2', e.target.value)}
                />
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="return_city">Ville</Label>
                <Input 
                  id="return_city" 
                  value={profileData.return_city}
                  onChange={(e) => handleInputChange('return_city', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="return_state">Région</Label>
                <Input 
                  id="return_state" 
                  value={profileData.return_state}
                  onChange={(e) => handleInputChange('return_state', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="return_zip">Code postal</Label>
                <Input 
                  id="return_zip" 
                  value={profileData.return_zip}
                  onChange={(e) => handleInputChange('return_zip', e.target.value)}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </TabsContent>
  );
}
