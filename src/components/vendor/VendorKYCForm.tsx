import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { vendorApi } from "@/services/vendorApi";
import { extractApiErrors } from "@/lib/apiErrors";

/** Noms des champs du backend → libellés du formulaire. */
const FIELD_LABELS: Record<string, string> = {
  id_type: "Type de document",
  id_number: "Numéro du document",
  id_front_image: "Face avant",
  id_back_image: "Face arrière",
  selfie_with_id: "Selfie avec document",
  proof_of_address: "Justificatif de domicile",
  business_registration: "Enregistrement de l’entreprise",
  account_type: "Type de compte",
};

type AccountType = "individual" | "company";

interface VendorKYCFormProps {
  accountType?: AccountType;
  onSuccess?: () => void;
}

export default function VendorKYCForm({ accountType = "individual", onSuccess }: VendorKYCFormProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [idType, setIdType] = useState<"carte-identite" | "passeport" | "permis-conduire">("carte-identite");
  const [idNumber, setIdNumber] = useState("");
  const [idFront, setIdFront] = useState<File | null>(null);
  const [idBack, setIdBack] = useState<File | null>(null);
  const [selfie, setSelfie] = useState<File | null>(null);
  const [proofAddress, setProofAddress] = useState<File | null>(null);
  const [businessRegistration, setBusinessRegistration] = useState<File | null>(null);

  const validate = () => {
    if (!idNumber || !idFront || !selfie) {
      toast({
        title: "Champs manquants",
        description: "Veuillez fournir au minimum le numéro d'identité, la face avant et le selfie.",
        variant: "destructive",
      });
      return false;
    }

    if (accountType === "company" && !businessRegistration) {
      toast({
        title: "Document manquant",
        description: "Le document d’enregistrement de l’entreprise est obligatoire.",
        variant: "destructive",
      });
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    setLoading(true);
    setFieldErrors({});
    try {
      await vendorApi.submitKYC({
        id_type: idType,
        id_number: idNumber,
        id_front: idFront!,
        id_back: idBack || undefined,
        selfie_with_id: selfie!,
        proof_of_address: proofAddress || undefined,
        business_registration: businessRegistration || undefined,
      });

      toast({
        title: "KYC envoyé",
        description: "Vos documents sont en cours de vérification.",
      });

      onSuccess?.();
    } catch (err) {
      const { message, fields } = extractApiErrors(err, FIELD_LABELS, "Échec de l’envoi du KYC");
      setFieldErrors(fields);
      toast({
        title: "Documents refusés",
        description: <span className="whitespace-pre-line">{message}</span>,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle>Vérification d’identité (KYC)</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label>Type de document</Label>
          <Select value={idType} onValueChange={(v) => setIdType(v as typeof idType)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="carte-identite">Carte d'identité</SelectItem>
              <SelectItem value="passeport">Passeport</SelectItem>
              <SelectItem value="permis-conduire">Permis de conduire</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Numéro du document</Label>
          <Input value={idNumber} onChange={(e) => setIdNumber(e.target.value)} />
          <FieldError message={fieldErrors.id_number} />
        </div>

        <FileInput label="Document – Face avant *" onChange={setIdFront} error={fieldErrors.id_front_image} />
        <FileInput label="Document – Face arrière (optionnel)" onChange={setIdBack} error={fieldErrors.id_back_image} />
        <FileInput label="Selfie avec document *" onChange={setSelfie} error={fieldErrors.selfie_with_id} />
        <FileInput label="Justificatif de domicile (optionnel)" onChange={setProofAddress} error={fieldErrors.proof_of_address} />

        {accountType === "company" && (
          <FileInput
            label="Document d’enregistrement de l’entreprise *"
            onChange={setBusinessRegistration}
            error={fieldErrors.business_registration}
          />
        )}

        <Button onClick={handleSubmit} disabled={loading} className="w-full">
          {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
          Envoyer le KYC
        </Button>
      </CardContent>
    </Card>
  );
}

function FieldError({ message }: { message?: string }) {
  return message ? <p className="text-sm text-destructive">{message}</p> : null;
}

function FileInput({ label, onChange, error }: { label: string; onChange: (file: File | null) => void; error?: string }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Input
        type="file"
        accept="image/*,.pdf"
        onChange={(e) => onChange(e.target.files?.[0] || null)}
        aria-invalid={!!error}
        className={error ? "border-destructive" : undefined}
      />
      <FieldError message={error} />
    </div>
  );
}
