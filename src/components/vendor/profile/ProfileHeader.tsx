import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { useToast } from '@/hooks/use-toast';
import VendorKYCForm from '@/components/vendor/VendorKYCForm';
import { vendorProfileApi, type VendorProfileData, type VendorStatus } from '@/services/vendorProfileApi';

interface ProfileHeaderProps {
  activateVendor: () => Promise<void>;
  loadVendorData: () => Promise<void>;
  profileData: VendorProfileData;
  setVendorStatus: React.Dispatch<React.SetStateAction<VendorStatus>>;
  toast: ReturnType<typeof useToast>['toast'];
  vendorStatus: VendorStatus;
}

export default function ProfileHeader({ activateVendor, loadVendorData, profileData, setVendorStatus, toast, vendorStatus }: ProfileHeaderProps) {
  return (
    <div>
      <h1 className="text-3xl font-bold text-foreground mb-2">Profil boutique</h1>
      <p className="text-muted-foreground">
        {vendorStatus?.is_seller 
          ? "Gérez les informations complètes de votre boutique" 
          : "Complétez votre profil pour devenir vendeur"}
      </p>
      
      {/* Statut vendeur */}
      {vendorStatus && (
        <div className="mt-4 p-4 bg-muted rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Statut vendeur:</p>
              <p className="text-sm text-muted-foreground">
                {vendorStatus.is_seller 
                  ? "✅ Vendeur actif" 
                  : vendorStatus.has_vendor_profile 
                    ? "📝 Profil en cours de complétion" 
                    : "❌ Pas encore de profil vendeur"}
              </p>
            </div>
            {!vendorStatus.is_seller && vendorStatus.has_vendor_profile && profileData.is_completed && (
              <Button onClick={activateVendor}>
                Activer le statut vendeur
              </Button>
            )}
          </div>
        </div>
      )}
      {/* KYC obligatoire */}
      {/* Section KYC - Afficher SI requires_kyc est vrai OU SI verification_status est 'pending' */}
    {/* Section KYC - Logique complète */}
    {(vendorStatus?.requires_kyc || profileData?.verification_status) && (
    <Card className="shadow-md mt-6">
    <CardHeader>
    <CardTitle>📋 Vérification d'identité (KYC)</CardTitle>
    </CardHeader>
    <CardContent>
    {profileData?.verification_status === 'verified' ? (
      // KYC validé
      <div className="space-y-4">
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center">
            <span className="text-green-600">✅</span>
            <span className="ml-2 font-medium">Votre KYC est validé</span>
          </div>
          <p className="text-sm text-green-700 mt-2">
            Votre compte vendeur est entièrement vérifié et activé.
          </p>
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span>Score de confiance :</span>
            <span className="font-semibold">{profileData?.kyc_confidence_score || 0}/100</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Statut :</span>
            <Badge variant="default" className="bg-green-500 hover:bg-green-600 text-white">
              ✅ Vérifié
            </Badge>
          </div>
        </div>
      </div>
    ) : profileData?.verification_status === 'rejected' ? (
      // KYC rejeté
      <div className="space-y-4">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <span className="text-red-600">❌</span>
            <span className="ml-2 font-medium">Votre KYC a été rejeté</span>
          </div>
          <p className="text-sm text-red-700 mt-2">
            Votre dossier KYC nécessite des corrections. Veuillez contacter le support.
          </p>
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span>Score de confiance :</span>
            <span className="font-semibold">{profileData?.kyc_confidence_score || 0}/100</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Statut :</span>
            <Badge variant="destructive">
              ❌ Rejeté
            </Badge>
          </div>
        </div>
      </div>
    ) : (
      // KYC non validé (pending ou vide) - Afficher le formulaire
      <div className="space-y-4">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center">
            <span className="text-blue-600">📋</span>
            <span className="ml-2 font-medium">
              {profileData?.verification_status === 'pending' 
                ? 'Votre KYC est en cours de vérification' 
                : 'Vérification requise'}
            </span>
          </div>
          <p className="text-sm text-blue-700 mt-2">
            {profileData?.verification_status === 'pending' 
              ? 'Nos équipes examinent vos documents. Vous serez notifié par email dès que votre compte sera vérifié.'
              : 'Pour activer votre compte vendeur, vous devez soumettre vos documents d\'identité.'}
          </p>
        </div>
        
        {/* Afficher le formulaire seulement si le KYC n'a pas encore été soumis */}
        {(!profileData?.verification_status || profileData?.verification_status === 'pending') && (
          <VendorKYCForm
            accountType={profileData?.account_type}
            onSuccess={async () => {
              const status = await vendorProfileApi.checkVendorStatus();
              setVendorStatus(status);
              // Recharger le profil
              loadVendorData();
              toast({
                title: "KYC soumis",
                description: "Votre dossier est en cours de vérification.",
              });
            }}
          />
        )}
      </div>
    )}
    </CardContent>
    </Card>
    )}
    </div>
  );
}
