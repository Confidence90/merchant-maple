import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { usersApi } from "@/services/usersApi";

import LoginForm from '@/components/auth/login/LoginForm';
import SignupForm from '@/components/auth/login/SignupForm';
export default function Login() {
  const navigate = useNavigate();
  const { toast: uiToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [lastRequestTime, setLastRequestTime] = useState(0);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string | undefined>>({});
  const [rememberMe, setRememberMe] = useState(false);
  const rememberMeRef = useRef(rememberMe);

  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const [signupData, setSignupData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    password2: "",
    country_code: "+223",
    phone: "",
    location: "",
    is_seller: false,
    shop_name: "",
  });

  const [showPassword, setShowPassword] = useState({
    password: false,
    password2: false,
  });

  const [passwordStrength, setPasswordStrength] = useState({
    width: "0%",
    color: "bg-gray-200",
    requirements: {
      length: false,
      number: false,
      special: false,
      uppercase: false,
      lowercase: false,
    },
  });

  const [touched, setTouched] = useState({});
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [isSellerRegistration, setIsSellerRegistration] = useState(false);

  const CITY_CHOICES = [
    "Bamako", "Sikasso", "Kayes", "Mopti", "Ségou", "Gao", 
    "Tombouctou", "Kidal", "Koutiala", "San", "Kita", "Bougouni",
    "Nioro du Sahel", "Nara", "Banamba", "Kolondiéba", "Yorosso",
    "Bla", "Markala", "Bandiagara", "Diré", "Goundam", "Douentza",
    "Ténenkou", "Macina", "Niono", "Ké-Macina", "Sokolo", "Yélimané",
    "Diéma", "Kéniéba", "Bafoulabé", "Oussoubidiagna", "Kangaba",
    "Kati", "Koulikoro", "Ménaka", "Ansongo", "Bourèm", "Tessalit"
  ].sort();

  const validations = {
    first_name: {
      pattern: /^[a-zA-ZÀ-ÿ\s'-]+$/,
      message: "Le prénom ne doit contenir que des lettres, espaces, tirets et apostrophes"
    },
    last_name: {
      pattern: /^[a-zA-ZÀ-ÿ\s'-]+$/,
      message: "Le nom ne doit contenir que des lettres, espaces, tirets et apostrophes"
    },
    email: {
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      message: "Format d'email invalide"
    },
    phone: {
      pattern: /^\d+$/,
      message: "Le téléphone ne doit contenir que des chiffres"
    }
  };

  // Mettre à jour la référence rememberMe
  useEffect(() => {
    rememberMeRef.current = rememberMe;
  }, [rememberMe]);

  // Gestion de la connexion Google
  const handleLoginWithGoogle = useCallback(async (response) => {
  try {
    await usersApi.loginWithGoogle(response.credential, rememberMeRef.current);

    uiToast({
      title: "Connexion réussie",
      description: "Connexion avec Google réussie !",
    });

    navigate("/");
  } catch {
    uiToast({
      title: "Erreur",
      description: "Échec de la connexion avec Google",
      variant: "destructive",
    });
  }
}, [navigate]);

  // Initialisation Google Sign-In
  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    const win = window as any;
    if (win.google && clientId) {
      win.google.accounts.id.initialize({
        client_id: clientId,
        callback: handleLoginWithGoogle,
      });
      win.google.accounts.id.renderButton(
        document.getElementById("signInDiv"),
        { theme: "outline", size: "large", text: "signin", width: 190 }
      );
    }
  }, [handleLoginWithGoogle]);

  // Gestion de la connexion
  const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();

  const now = Date.now();
  if (now - lastRequestTime < 2000) {
    setFieldErrors({ general: "Veuillez patienter avant de réessayer" });
    return;
  }
  setLastRequestTime(now);

  const { email, password } = loginData;
  if (!email || !password) {
    setFieldErrors({ general: "Veuillez remplir tous les champs obligatoires" });
    return;
  }

  setLoading(true);
  setFieldErrors({});

  try {
    await usersApi.login(loginData, rememberMe);

    uiToast({
      title: "Connexion réussie",
      description: "Vous êtes maintenant connecté",
    });

    navigate("/");
  } catch (error: any) {
    const status = error?.response?.status;
    if (status === 401 || status === 400) {
      setFieldErrors({ general: "Email ou mot de passe incorrect" });
    } else if (status === 403) {
      setFieldErrors({ general: "Compte non activé. Vérifiez vos emails." });
    } else if (status === 429) {
      setFieldErrors({ general: "Trop de tentatives. Veuillez patienter." });
    } else {
      setFieldErrors({ general: "Erreur lors de la connexion." });
    }
  } finally {
    setLoading(false);
  }
};

  // Gestion de l'inscription
  const handleSellerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const isSeller = e.target.checked;
    setSignupData(prev => ({ ...prev, is_seller: isSeller }));
    setIsSellerRegistration(isSeller);
    
    if (isSeller) {
      uiToast({
        title: "Information",
        description: "Vous allez être redirigé vers la configuration vendeur après inscription",
      });
    }
  };

  const validateField = (name: string, value: string) => {
    if (!validations[name as keyof typeof validations]) return null;
    
    if (name === "phone") {
      if (!/^\d*$/.test(value)) {
        return "Seuls les chiffres sont autorisés";
      }
      if (value && value.length < 8) {
        return "Le numéro doit contenir au moins 8 chiffres";
      }
      return null;
    }

    if (name === "email") {
      if (value && !validations.email.pattern.test(value)) {
        return "Format d'email invalide (ex: exemple@domaine.com)";
      }
      return null;
    }

    const validation = validations[name as keyof typeof validations];
    if (value && !validation.pattern.test(value)) {
      return validation.message;
    }
    return null;
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
  };

  const handleSignupChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    let fieldValue = value;
    if (name === "phone") {
      fieldValue = value.replace(/\D/g, "");
    }
    
    if (name === "first_name" || name === "last_name") {
      fieldValue = value.replace(/[^a-zA-ZÀ-ÿ\s'-]/g, "");
    }

    setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    
    const finalValue = type === "checkbox" ? (e.target as HTMLInputElement).checked : fieldValue;
    
    if (name !== "is_seller") {
      setSignupData((prev) => ({ ...prev, [name]: finalValue }));
    }

    const error = validateField(name, finalValue as string);
    if (error) {
      setFieldErrors(prev => ({ ...prev, [name]: error }));
    }

    if (name === "password") {
      checkPasswordStrength(finalValue as string);
    }
  };

  const checkPasswordStrength = (password: string) => {
    let strength = 0;
    const requirements = {
      length: password.length >= 8,
      number: /[0-9]/.test(password),
      special: /[!@#$%^&*]/.test(password),
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
    };

    Object.values(requirements).forEach(req => {
      if (req) strength += 20;
    });

    let color;
    if (strength <= 20) color = "bg-red-500";
    else if (strength <= 40) color = "bg-orange-500";
    else if (strength <= 60) color = "bg-yellow-500";
    else if (strength <= 80) color = "bg-blue-500";
    else color = "bg-green-500";

    setPasswordStrength({ width: `${strength}%`, color, requirements });
  };

  const togglePasswordVisibility = (field: string) => {
    setShowPassword({ ...showPassword, [field]: !showPassword[field] });
  };

  const validateSignupForm = () => {
    const errors: any = {};
    
    if (!signupData.first_name.trim()) errors.first_name = "Le prénom est obligatoire";
    else if (validateField("first_name", signupData.first_name)) errors.first_name = validateField("first_name", signupData.first_name);
    
    if (!signupData.last_name.trim()) errors.last_name = "Le nom est obligatoire";
    else if (validateField("last_name", signupData.last_name)) errors.last_name = validateField("last_name", signupData.last_name);
    
    if (!signupData.email.trim()) errors.email = "L'email est obligatoire";
    else if (validateField("email", signupData.email)) errors.email = validateField("email", signupData.email);
    
    if (!signupData.phone.trim()) errors.phone = "Le téléphone est obligatoire";
    else if (validateField("phone", signupData.phone)) errors.phone = validateField("phone", signupData.phone);
    else if (signupData.phone.length < 8) errors.phone = "Le numéro doit contenir au moins 8 chiffres";
    
    if (!signupData.password) errors.password = "Le mot de passe est obligatoire";
    else if (signupData.password.length < 8) errors.password = "Le mot de passe doit contenir au moins 8 caractères";
    
    if (!signupData.password2) errors.password2 = "Veuillez confirmer le mot de passe";
    else if (signupData.password !== signupData.password2) errors.password2 = "Les mots de passe ne correspondent pas";

    if (!signupData.location) errors.location = "Veuillez sélectionner votre ville";

    return errors;
  };

const checkEmailExists = async (email: string): Promise<boolean> => {
  try {
    return await usersApi.checkEmailExists(email);
  } catch {
    return false;
  }
};

const handleSignup = async (e: React.FormEvent) => {
  e.preventDefault();

  if (!termsAccepted) {
    uiToast({
      title: "Erreur",
      description: "Veuillez accepter les conditions générales",
      variant: "destructive",
    });
    return;
  }

  const formErrors = validateSignupForm();
  if (Object.keys(formErrors).length > 0) {
    setFieldErrors(formErrors);
    uiToast({
      title: "Erreur",
      description: "Veuillez corriger les erreurs dans le formulaire",
      variant: "destructive",
    });
    return;
  }

  const emailExists = await checkEmailExists(signupData.email);
  if (emailExists) {
    uiToast({
      title: "Email déjà utilisé",
      description: "Cet email est déjà associé à un compte. Essayez de vous connecter.",
      variant: "destructive",
    });
    return;
  }

  setLoading(true);

  try {
    const payload = {
      first_name: signupData.first_name.trim(),
      last_name: signupData.last_name.trim(),
      email: signupData.email.trim().toLowerCase(),
      password: signupData.password,
      password2: signupData.password2,
      country_code: signupData.country_code,
      phone: signupData.phone.trim(),
      location: signupData.location?.trim() || "",
      shop_name: signupData.shop_name?.trim() || "",
      is_seller: signupData.is_seller,
    };

    const response = await usersApi.signup(payload);

    localStorage.setItem("registrationEmail", signupData.email);

    if (signupData.is_seller) {
      localStorage.setItem("is_seller_registration", "true");
      localStorage.setItem(
        "pending_seller_data",
        JSON.stringify({
          first_name: signupData.first_name.trim(),
          last_name: signupData.last_name.trim(),
          email: signupData.email.trim().toLowerCase(),
          phone: signupData.phone.trim(),
          location: signupData.location.trim(),
          shop_name: signupData.shop_name.trim(),
        })
      );

      navigate(`/verify-email?email=${encodeURIComponent(signupData.email)}&type=seller`);
      uiToast({
        title: "Succès",
        description: "Code OTP envoyé! Validez votre email pour configurer votre boutique",
      });
    } else {
      navigate(`/verify-email?email=${encodeURIComponent(signupData.email)}`);
      uiToast({
        title: "Succès",
        description: response.message || "Compte créé avec succès",
      });
    }
  } catch (error: any) {
    const errorMessage =
      error?.response?.data?.error ||
      error?.response?.data?.message ||
      "Une erreur est survenue lors de la création du compte";

    uiToast({
      title: "Erreur",
      description: errorMessage,
      variant: "destructive",
    });

    if (error?.response?.data?.errors) {
      setFieldErrors(error.response.data.errors);
    }
  } finally {
    setLoading(false);
  }
};

  const handleLoginChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setLoginData((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: undefined, general: undefined }));
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-2xl shadow-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Espace Vendeur</CardTitle>
          <CardDescription>Connectez-vous ou créez votre compte</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Connexion</TabsTrigger>
              <TabsTrigger value="signup">Inscription</TabsTrigger>
            </TabsList>

            <LoginForm
              fieldErrors={fieldErrors}
              handleLogin={handleLogin}
              handleLoginChange={handleLoginChange}
              loading={loading}
              loginData={loginData}
              rememberMe={rememberMe}
              setRememberMe={setRememberMe}
            />

            <SignupForm
              CITY_CHOICES={CITY_CHOICES}
              fieldErrors={fieldErrors}
              handleBlur={handleBlur}
              handleSignup={handleSignup}
              handleSignupChange={handleSignupChange}
              isSellerRegistration={isSellerRegistration}
              loading={loading}
              passwordStrength={passwordStrength}
              setTermsAccepted={setTermsAccepted}
              showPassword={showPassword}
              signupData={signupData}
              termsAccepted={termsAccepted}
              togglePasswordVisibility={togglePasswordVisibility}
            />
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}