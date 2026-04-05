import { useState } from "react";
import { Accessibility, X, ZoomIn, ZoomOut, MousePointer2, Pause, Play, Link2, Type } from "lucide-react";

const AccessibilityButton = () => {
  const [open, setOpen] = useState(false);
  const [fontSize, setFontSize] = useState(100);
  const [highContrast, setHighContrast] = useState(false);
  const [highlightLinks, setHighlightLinks] = useState(false);
  const [bigCursor, setBigCursor] = useState(false);
  const [pauseAnimations, setPauseAnimations] = useState(false);
  const [readableFont, setReadableFont] = useState(false);

  const changeFontSize = (delta: number) => {
    const next = Math.max(80, Math.min(150, fontSize + delta));
    setFontSize(next);
    document.documentElement.style.fontSize = `${next}%`;
  };

  const toggleHighContrast = () => {
    const next = !highContrast;
    setHighContrast(next);
    document.documentElement.classList.toggle("a11y-high-contrast", next);
  };

  const toggleHighlightLinks = () => {
    const next = !highlightLinks;
    setHighlightLinks(next);
    document.documentElement.classList.toggle("a11y-highlight-links", next);
  };

  const toggleBigCursor = () => {
    const next = !bigCursor;
    setBigCursor(next);
    document.documentElement.classList.toggle("a11y-big-cursor", next);
  };

  const togglePauseAnimations = () => {
    const next = !pauseAnimations;
    setPauseAnimations(next);
    document.documentElement.classList.toggle("a11y-pause-animations", next);
  };

  const toggleReadableFont = () => {
    const next = !readableFont;
    setReadableFont(next);
    document.documentElement.classList.toggle("a11y-readable-font", next);
  };

  const resetAll = () => {
    setFontSize(100);
    document.documentElement.style.fontSize = "";
    setHighContrast(false);
    setHighlightLinks(false);
    setBigCursor(false);
    setPauseAnimations(false);
    setReadableFont(false);
    document.documentElement.classList.remove(
      "a11y-high-contrast",
      "a11y-highlight-links",
      "a11y-big-cursor",
      "a11y-pause-animations",
      "a11y-readable-font"
    );
  };

  const items = [
    { label: "הגדלת טקסט", icon: ZoomIn, onClick: () => changeFontSize(10), active: fontSize > 100 },
    { label: "הקטנת טקסט", icon: ZoomOut, onClick: () => changeFontSize(-10), active: fontSize < 100 },
    { label: "ניגודיות גבוהה", icon: Type, onClick: toggleHighContrast, active: highContrast },
    { label: "הדגשת קישורים", icon: Link2, onClick: toggleHighlightLinks, active: highlightLinks },
    { label: "סמן גדול", icon: MousePointer2, onClick: toggleBigCursor, active: bigCursor },
    { label: pauseAnimations ? "הפעל אנימציות" : "עצור אנימציות", icon: pauseAnimations ? Play : Pause, onClick: togglePauseAnimations, active: pauseAnimations },
    { label: "גופן קריא", icon: Type, onClick: toggleReadableFont, active: readableFont },
  ];

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        aria-label="תפריט נגישות"
        title="תפריט נגישות"
        className="fixed bottom-4 left-4 z-50 w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-float hover:scale-110 transition-transform duration-200"
      >
        {open ? <X className="w-6 h-6" /> : <Accessibility className="w-6 h-6" />}
      </button>

      {open && (
        <div
          className="fixed bottom-20 left-4 z-50 w-64 bg-card border border-border rounded-2xl shadow-float p-4 space-y-2"
          dir="rtl"
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-foreground">תפריט נגישות</h3>
            <button
              onClick={resetAll}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              איפוס
            </button>
          </div>

          {items.map((item) => (
            <button
              key={item.label}
              onClick={item.onClick}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                item.active
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-foreground hover:bg-muted/50"
              }`}
            >
              <item.icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          ))}

          <a
            href="/accessibility"
            className="block text-center text-xs text-muted-foreground hover:text-primary mt-3 pt-3 border-t border-border transition-colors"
          >
            הצהרת נגישות מלאה
          </a>
        </div>
      )}
    </>
  );
};

export default AccessibilityButton;
