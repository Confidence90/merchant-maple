import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { TabsContent } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import type { VendorProfileData } from '@/services/vendorProfileApi';

interface PoliciesTabProps {
  handleInputChange: (field: keyof VendorProfileData | string, value: string | boolean) => void;
  profileData: VendorProfileData;
}

export default function PoliciesTab({ handleInputChange, profileData }: PoliciesTabProps) {
  return (
    <TabsContent value="politiques" className="space-y-6 mt-6">
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle>Politiques</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="return_policy">Politique de retour</Label>
            <Textarea
              id="return_policy"
              value={(profileData as any).return_policy || ''}
              onChange={(e) => handleInputChange('return_policy', e.target.value)}
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="shipping_policy">Politique de livraison</Label>
            <Textarea
              id="shipping_policy"
              value={(profileData as any).shipping_policy || ''}
              onChange={(e) => handleInputChange('shipping_policy', e.target.value)}
              rows={3}
            />
          </div>
        </CardContent>
      </Card>
    </TabsContent>
  );
}
