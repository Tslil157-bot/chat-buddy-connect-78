import { Accessibility } from "lucide-react";
import { Link } from "react-router-dom";

const AccessibilityButton = () => (
  <Link
    to="/accessibility"
    aria-label="הצהרת נגישות"
    title="הצהרת נגישות"
    className="fixed bottom-4 left-4 z-50 w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-float hover:scale-110 transition-transform duration-200"
  >
    <Accessibility className="w-6 h-6" />
  </Link>
);

export default AccessibilityButton;
