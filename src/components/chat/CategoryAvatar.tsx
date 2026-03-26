import { motion } from "framer-motion";

// Static imports for all category avatars - default
import restaurantAvatar from "@/assets/avatars/restaurant.png";
import beautyAvatar from "@/assets/avatars/beauty.png";
import gymAvatar from "@/assets/avatars/gym.png";
import lawyerAvatar from "@/assets/avatars/lawyer.png";
import dentalAvatar from "@/assets/avatars/dental.png";
import cleaningAvatar from "@/assets/avatars/cleaning.png";
import garageAvatar from "@/assets/avatars/garage.png";
import realestateAvatar from "@/assets/avatars/realestate.png";
import photographerAvatar from "@/assets/avatars/photographer.png";
import petsAvatar from "@/assets/avatars/pets.png";
import flowersAvatar from "@/assets/avatars/flowers.png";
import travelAvatar from "@/assets/avatars/travel.png";
import fashionAvatar from "@/assets/avatars/fashion.png";
import electronicsAvatar from "@/assets/avatars/electronics.png";
import furnitureAvatar from "@/assets/avatars/furniture.png";
import babyAvatar from "@/assets/avatars/baby.png";
import insuranceAvatar from "@/assets/avatars/insurance.png";
import hotelAvatar from "@/assets/avatars/hotel.png";
import fruitsAvatar from "@/assets/avatars/fruits.png";
import jewelryAvatar from "@/assets/avatars/jewelry.png";
import ambulanceAvatar from "@/assets/avatars/ambulance.png";
import generalAvatar from "@/assets/avatars/general.png";

// Variant imports - male
import restaurantMale from "@/assets/avatars/restaurant-male.png";
import beautyMale from "@/assets/avatars/beauty-male.png";
import gymMale from "@/assets/avatars/gym-male.png";
import lawyerMale from "@/assets/avatars/lawyer-male.png";
import dentalMale from "@/assets/avatars/dental-male.png";
import cleaningMale from "@/assets/avatars/cleaning-male.png";
import garageMale from "@/assets/avatars/garage-male.png";
import realestateMale from "@/assets/avatars/realestate-male.png";
import photographerMale from "@/assets/avatars/photographer-male.png";
import petsMale from "@/assets/avatars/pets-male.png";
import flowersMale from "@/assets/avatars/flowers-male.png";
import travelMale from "@/assets/avatars/travel-male.png";
import fashionMale from "@/assets/avatars/fashion-male.png";
import electronicsMale from "@/assets/avatars/electronics-male.png";
import furnitureMale from "@/assets/avatars/furniture-male.png";
import babyMale from "@/assets/avatars/baby-male.png";
import insuranceMale from "@/assets/avatars/insurance-male.png";
import hotelMale from "@/assets/avatars/hotel-male.png";
import fruitsMale from "@/assets/avatars/fruits-male.png";
import jewelryMale from "@/assets/avatars/jewelry-male.png";
import ambulanceMale from "@/assets/avatars/ambulance-male.png";
import generalMale from "@/assets/avatars/general-male.png";

// Variant imports - female
import restaurantFemale from "@/assets/avatars/restaurant-female.png";
import beautyFemale from "@/assets/avatars/beauty-female.png";
import gymFemale from "@/assets/avatars/gym-female.png";
import lawyerFemale from "@/assets/avatars/lawyer-female.png";
import dentalFemale from "@/assets/avatars/dental-female.png";
import cleaningFemale from "@/assets/avatars/cleaning-female.png";
import garageFemale from "@/assets/avatars/garage-female.png";
import realestateFemale from "@/assets/avatars/realestate-female.png";
import photographerFemale from "@/assets/avatars/photographer-female.png";
import petsFemale from "@/assets/avatars/pets-female.png";
import flowersFemale from "@/assets/avatars/flowers-female.png";
import travelFemale from "@/assets/avatars/travel-female.png";
import fashionFemale from "@/assets/avatars/fashion-female.png";
import electronicsFemale from "@/assets/avatars/electronics-female.png";
import furnitureFemale from "@/assets/avatars/furniture-female.png";
import babyFemale from "@/assets/avatars/baby-female.png";
import insuranceFemale from "@/assets/avatars/insurance-female.png";
import hotelFemale from "@/assets/avatars/hotel-female.png";
import fruitsFemale from "@/assets/avatars/fruits-female.png";
import jewelryFemale from "@/assets/avatars/jewelry-female.png";
import ambulanceFemale from "@/assets/avatars/ambulance-female.png";
import generalFemale from "@/assets/avatars/general-female.png";

// Variant imports - young
import restaurantYoung from "@/assets/avatars/restaurant-young.png";
import beautyYoung from "@/assets/avatars/beauty-young.png";
import gymYoung from "@/assets/avatars/gym-young.png";
import lawyerYoung from "@/assets/avatars/lawyer-young.png";
import dentalYoung from "@/assets/avatars/dental-young.png";
import garageYoung from "@/assets/avatars/garage-young.png";
import realestateYoung from "@/assets/avatars/realestate-young.png";

// Variant imports - classic
import restaurantClassic from "@/assets/avatars/restaurant-classic.png";
import beautyClassic from "@/assets/avatars/beauty-classic.png";
import gymClassic from "@/assets/avatars/gym-classic.png";
import lawyerClassic from "@/assets/avatars/lawyer-classic.png";
import dentalClassic from "@/assets/avatars/dental-classic.png";
import garageClassic from "@/assets/avatars/garage-classic.png";
import realestateClassic from "@/assets/avatars/realestate-classic.png";

// Default avatar map (backward compatible)
export const avatarMap: Record<string, string> = {
  restaurant: restaurantAvatar,
  beauty: beautyAvatar,
  cosmetics: beautyAvatar,
  gym: gymAvatar,
  lawyer: lawyerAvatar,
  dental: dentalAvatar,
  cleaning: cleaningAvatar,
  garage: garageAvatar,
  realestate: realestateAvatar,
  photographer: photographerAvatar,
  pets: petsAvatar,
  flowers: flowersAvatar,
  travel: travelAvatar,
  fashion: fashionAvatar,
  shoes: fashionAvatar,
  headcovers: fashionAvatar,
  electronics: electronicsAvatar,
  cellular: electronicsAvatar,
  "digital-signature-system": electronicsAvatar,
  furniture: furnitureAvatar,
  baby: babyAvatar,
  insurance: insuranceAvatar,
  hotel: hotelAvatar,
  fruits: fruitsAvatar,
  jewelry: jewelryAvatar,
  ambulance: ambulanceAvatar,
  general: generalAvatar,
};

// Variant labels in Hebrew
export const variantLabels: Record<string, string> = {
  default: "ברירת מחדל",
  male: "גבר",
  female: "אישה",
  young: "צעיר/ה",
  classic: "קלאסי",
};

// All variants per category
export const avatarVariants: Record<string, Record<string, string>> = {
  restaurant: { default: restaurantAvatar, male: restaurantMale, female: restaurantFemale, young: restaurantYoung, classic: restaurantClassic },
  beauty: { default: beautyAvatar, male: beautyMale, female: beautyFemale, young: beautyYoung, classic: beautyClassic },
  gym: { default: gymAvatar, male: gymMale, female: gymFemale, young: gymYoung, classic: gymClassic },
  lawyer: { default: lawyerAvatar, male: lawyerMale, female: lawyerFemale, young: lawyerYoung, classic: lawyerClassic },
  dental: { default: dentalAvatar, male: dentalMale, female: dentalFemale, young: dentalYoung, classic: dentalClassic },
  cleaning: { default: cleaningAvatar, male: cleaningMale, female: cleaningFemale },
  garage: { default: garageAvatar, male: garageMale, female: garageFemale, young: garageYoung, classic: garageClassic },
  realestate: { default: realestateAvatar, male: realestateMale, female: realestateFemale, young: realestateYoung, classic: realestateClassic },
  photographer: { default: photographerAvatar, male: photographerMale, female: photographerFemale },
  pets: { default: petsAvatar, male: petsMale, female: petsFemale },
  flowers: { default: flowersAvatar, male: flowersMale, female: flowersFemale },
  travel: { default: travelAvatar, male: travelMale, female: travelFemale },
  fashion: { default: fashionAvatar, male: fashionMale, female: fashionFemale },
  electronics: { default: electronicsAvatar, male: electronicsMale, female: electronicsFemale },
  furniture: { default: furnitureAvatar, male: furnitureMale, female: furnitureFemale },
  baby: { default: babyAvatar, male: babyMale, female: babyFemale },
  insurance: { default: insuranceAvatar, male: insuranceMale, female: insuranceFemale },
  hotel: { default: hotelAvatar, male: hotelMale, female: hotelFemale },
  fruits: { default: fruitsAvatar, male: fruitsMale, female: fruitsFemale },
  jewelry: { default: jewelryAvatar, male: jewelryMale, female: jewelryFemale },
  ambulance: { default: ambulanceAvatar, male: ambulanceMale, female: ambulanceFemale },
  general: { default: generalAvatar, male: generalMale, female: generalFemale },
};

export function getAvatarUrl(businessType: string, variant: string = "default"): string {
  const variants = avatarVariants[businessType] || avatarVariants.general;
  return variants[variant] || variants.default || generalAvatar;
}

export function getVariantsForType(businessType: string): { key: string; label: string; src: string }[] {
  const variants = avatarVariants[businessType] || avatarVariants.general;
  return Object.entries(variants).map(([key, src]) => ({
    key,
    label: variantLabels[key] || key,
    src,
  }));
}

interface CategoryAvatarProps {
  businessType: string;
  variant?: string;
  size?: number;
  className?: string;
  emphasis?: "default" | "hero";
}

const CategoryAvatar = ({ businessType, variant = "default", size = 80, className = "", emphasis = "default" }: CategoryAvatarProps) => {
  const avatarSrc = getAvatarUrl(businessType, variant);
  const isHero = emphasis === "hero";

  return (
    <motion.div
      className={`overflow-visible shrink-0 relative ${className}`}
      style={{
        width: size,
        height: size,
      }}
      animate={{
        y: isHero ? [0, -6, 0, -3, 0] : [0, -3, 0, -1, 0],
        scale: isHero ? [1, 1.07, 1, 1.03, 1] : [1, 1.03, 1, 1.01, 1],
      }}
      transition={{
        duration: isHero ? 3.2 : 4,
        repeat: Infinity,
        ease: "easeInOut",
        times: [0, 0.25, 0.5, 0.75, 1],
      }}
    >
      {/* Subtle glow behind avatar */}
      {isHero && (
        <motion.div
          className="absolute rounded-full"
          style={{
            width: size * 0.7,
            height: size * 0.7,
            left: '50%',
            top: '60%',
            transform: 'translate(-50%, -50%)',
            background: 'radial-gradient(circle, rgba(124, 58, 237, 0.3) 0%, transparent 70%)',
            filter: 'blur(12px)',
          }}
          animate={{
            opacity: [0.4, 0.8, 0.4],
            scale: [0.9, 1.1, 0.9],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      )}
      <img
        src={avatarSrc}
        alt="נציג שירות"
        width={size}
        height={size}
        loading="lazy"
        className="w-full h-full object-contain relative z-10 drop-shadow-lg"
      />
    </motion.div>
  );
};

export default CategoryAvatar;
