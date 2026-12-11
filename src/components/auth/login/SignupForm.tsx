import { Button } from '@/components/ui/button';
import { FaCheck, FaEye, FaEyeSlash, FaSpinner, FaStore } from 'react-icons/fa';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { TabsContent } from '@/components/ui/tabs';

interface SignupFormProps {
  CITY_CHOICES: string[];
  fieldErrors: Record<string, string>;
  handleBlur: (e: React.FocusEvent<HTMLInputElement>) => void;
  handleSignup: (e: React.FormEvent) => Promise<void>;
  handleSignupChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  isSellerRegistration: boolean;
  loading: boolean;
  passwordStrength: { width: string; color: string; requirements: { length: boolean; number: boolean; special: boolean; uppercase: boolean; lowercase: boolean; }; };
  setTermsAccepted: React.Dispatch<React.SetStateAction<boolean>>;
  showPassword: { password: boolean; password2: boolean; };
  signupData: { first_name: string; last_name: string; email: string; password: string; password2: string; country_code: string; phone: string; location: string; is_seller: boolean; shop_name: string; };
  termsAccepted: boolean;
  togglePasswordVisibility: (field: string) => void;
}

export default function SignupForm({ CITY_CHOICES, fieldErrors, handleBlur, handleSignup, handleSignupChange, isSellerRegistration, loading, passwordStrength, setTermsAccepted, showPassword, signupData, termsAccepted, togglePasswordVisibility }: SignupFormProps) {
  return (
    <TabsContent value="signup">
      {isSellerRegistration && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg flex items-center">
          <FaStore className="mr-2 text-blue-600" />
          <span className="text-sm font-medium">
            Inscription vendeur - Vous serez redirigé vers la configuration de votre boutique
          </span>
        </div>
      )}
    
      <form onSubmit={handleSignup} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="firstName">Prénom</Label>
            <Input
              id="firstName"
              name="first_name"
              placeholder="Prénom"
              value={signupData.first_name}
              onChange={handleSignupChange}
              onBlur={handleBlur}
              className={fieldErrors.first_name ? "border-red-500" : ""}
              required
            />
            {fieldErrors.first_name && <p className="text-red-500 text-sm">{fieldErrors.first_name}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="lastName">Nom</Label>
            <Input
              id="lastName"
              name="last_name"
              placeholder="Nom"
              value={signupData.last_name}
              onChange={handleSignupChange}
              onBlur={handleBlur}
              className={fieldErrors.last_name ? "border-red-500" : ""}
              required
            />
            {fieldErrors.last_name && <p className="text-red-500 text-sm">{fieldErrors.last_name}</p>}
          </div>
        </div>
    
        <div className="space-y-2">
          <Label htmlFor="signup-email">Email</Label>
          <Input
            id="signup-email"
            type="email"
            name="email"
            placeholder="votre@email.com"
            value={signupData.email}
            onChange={handleSignupChange}
            onBlur={handleBlur}
            className={fieldErrors.email ? "border-red-500" : ""}
            required
          />
          {fieldErrors.email && <p className="text-red-500 text-sm">{fieldErrors.email}</p>}
        </div>
    
        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="country_code">Indicatif</Label>
            <select
              id="country_code"
              name="country_code"
              value={signupData.country_code}
              onChange={handleSignupChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-200"
            >
              <option value="+223">Mali (+223)</option>
              <option value="+221">Sénégal (+221)</option>
              <option value="+226">Burkina Faso (+226)</option>
              <option value="+225">Côte d'Ivoire (+225)</option>
            </select>
          </div>
          <div className="col-span-2 space-y-2">
            <Label htmlFor="phone">Téléphone</Label>
            <Input
              id="phone"
              type="tel"
              name="phone"
              placeholder="77777777"
              value={signupData.phone}
              onChange={handleSignupChange}
              onBlur={handleBlur}
              className={fieldErrors.phone ? "border-red-500" : ""}
              required
            />
            {fieldErrors.phone && <p className="text-red-500 text-sm">{fieldErrors.phone}</p>}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="location">Localisation (Ville)</Label>
          <select
            id="location"
            name="location"
            value={signupData.location}
            onChange={handleSignupChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-200"
            required
          >
            <option value="">Sélectionnez une ville</option>
            {CITY_CHOICES.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
          {fieldErrors.location && <p className="text-red-500 text-sm">{fieldErrors.location}</p>}
        </div>
        <div className="space-y-2">
            <Label htmlFor="shop_name">Nom de la boutique</Label>
            <Input
              id="shop_name"
              name="shop_name"
              placeholder="Nom de la boutique"
              value={signupData.shop_name}
              onChange={handleSignupChange}
              onBlur={handleBlur}
              className={fieldErrors.shop_name ? "border-red-500" : ""}
              required
            />
            {fieldErrors.shop_name && <p className="text-red-500 text-sm">{fieldErrors.shop_name}</p>}
          </div>
            </div>
        <div className="space-y-2">
          <Label htmlFor="signup-password">Mot de passe</Label>
          <div className="relative">
            <Input
              id="signup-password"
              type={showPassword.password ? "text" : "password"}
              name="password"
              placeholder="••••••••"
              value={signupData.password}
              onChange={handleSignupChange}
              onBlur={handleBlur}
              className={fieldErrors.password ? "border-red-500" : ""}
              required
            />
            <button
              type="button"
              className="absolute right-3 top-3 text-gray-500 hover:text-gray-700 transition"
              onClick={() => togglePasswordVisibility("password")}
            >
              {showPassword.password ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>
          {fieldErrors.password && <p className="text-red-500 text-sm">{fieldErrors.password}</p>}
          
          {signupData.password && (
            <div className="mt-2">
              <div className="flex mb-1">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-full rounded-full transition-all duration-300 ${passwordStrength.color}`} 
                    style={{ width: passwordStrength.width }}
                  ></div>
                </div>
              </div>
              <div className="text-xs text-gray-500 grid grid-cols-2 gap-1">
                <span className="inline-flex items-center">
                  {passwordStrength.requirements.length ? (
                    <FaCheck className="text-green-500 mr-1 text-xs" />
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-gray-300 mr-1"></span>
                  )}
                  8+ caractères
                </span>
                <span className="inline-flex items-center">
                  {passwordStrength.requirements.number ? (
                    <FaCheck className="text-green-500 mr-1 text-xs" />
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-gray-300 mr-1"></span>
                  )}
                  Chiffre
                </span>
                <span className="inline-flex items-center">
                  {passwordStrength.requirements.special ? (
                    <FaCheck className="text-green-500 mr-1 text-xs" />
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-gray-300 mr-1"></span>
                  )}
                  Caractère spécial
                </span>
                <span className="inline-flex items-center">
                  {passwordStrength.requirements.uppercase ? (
                    <FaCheck className="text-green-500 mr-1 text-xs" />
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-gray-300 mr-1"></span>
                  )}
                  Majuscule
                </span>
              </div>
            </div>
          )}
        </div>
    
        <div className="space-y-2">
          <Label htmlFor="confirm-password">Confirmer le mot de passe</Label>
          <div className="relative">
            <Input
              id="confirm-password"
              type={showPassword.password2 ? "text" : "password"}
              name="password2"
              placeholder="••••••••"
              value={signupData.password2}
              onChange={handleSignupChange}
              onBlur={handleBlur}
              className={
                fieldErrors.password2 
                  ? "border-red-500" 
                  : signupData.password2 && signupData.password === signupData.password2 
                    ? "border-green-500" 
                    : ""
              }
              required
            />
            <button
              type="button"
              className="absolute right-10 top-3 text-gray-500 hover:text-gray-700 transition"
              onClick={() => togglePasswordVisibility("password2")}
            >
              {showPassword.password2 ? <FaEyeSlash /> : <FaEye />}
            </button>
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              {signupData.password2 && signupData.password === signupData.password2 && !fieldErrors.password2 && (
                <FaCheck className="text-green-500" />
              )}
            </div>
          </div>
          {fieldErrors.password2 && <p className="text-red-500 text-sm">{fieldErrors.password2}</p>}
        </div>
    
        <div className="space-y-3">
          <div className="flex items-start">
            <div className="flex items-center h-5">
              <input
                type="checkbox"
                id="terms"
                required
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
              />
            </div>
            <div className="ml-3 text-sm">
              <label htmlFor="terms" className="text-gray-700">
                J'accepte les conditions générales et la politique de confidentialité
              </label>
            </div>
          </div>
    
          
        </div>
    
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? (
            <>
              <FaSpinner className="animate-spin mr-2" />
              Création du compte...
            </>
          ) : (
            "Créer mon compte"
          )}
        </Button>
      </form>
    </TabsContent>
  );
}
