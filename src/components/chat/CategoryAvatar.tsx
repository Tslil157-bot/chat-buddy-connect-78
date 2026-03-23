import { motion } from "framer-motion";

// Static imports for all category avatars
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

export function getAvatarUrl(businessType: string): string {
  return avatarMap[businessType] || generalAvatar;
}

interface CategoryAvatarProps {
  businessType: string;
  size?: number;
  className?: string;
}

const CategoryAvatar = ({ businessType, size = 36, className = "" }: CategoryAvatarProps) => {
  const avatarSrc = getAvatarUrl(businessType);

  return (
    <motion.div
      className={`rounded-full overflow-hidden shrink-0 ${className}`}
      style={{
        width: size,
        height: size,
        boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
        border: "2px solid rgba(255,255,255,0.8)",
      }}
      animate={{
        y: [0, -2, 0],
      }}
      transition={{
        duration: 3,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    >
      <img
        src={avatarSrc}
        alt="נציג שירות"
        width={size}
        height={size}
        loading="lazy"
        className="w-full h-full object-cover"
      />
    </motion.div>
  );
};

export default CategoryAvatar;
