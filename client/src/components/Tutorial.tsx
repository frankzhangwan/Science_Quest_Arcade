import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Gamepad2, Map, Swords, FlaskConical, ShoppingBag,
  Rocket, ArrowLeft, ArrowRight, X, Sparkles, MessageSquare
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "@/lib/i18n";

interface TutorialProps {
  onComplete: () => void;
}

const STEP_ICONS = [Sparkles, Gamepad2, Map, Swords, FlaskConical, ShoppingBag, MessageSquare, Rocket];
const STEP_GRADIENTS = [
  "from-purple-600 to-blue-600",
  "from-blue-500 to-cyan-500",
  "from-cyan-500 to-emerald-500",
  "from-red-500 to-orange-500",
  "from-emerald-500 to-teal-500",
  "from-amber-500 to-yellow-500",
  "from-pink-500 to-rose-500",
  "from-purple-500 to-pink-500",
];
const STEP_KEYS = ["welcome", "arcade", "worlds", "bosses", "lab", "shop", "feedback", "ready"];

export default function Tutorial({ onComplete }: TutorialProps) {
  const [step, setStep] = useState(0);
  const { t } = useTranslation();

  const steps = STEP_KEYS.map((key, i) => ({
    title: t(`tutorial.${key}`),
    description: t(`tutorial.${key}Desc`),
    icon: STEP_ICONS[i],
    gradient: STEP_GRADIENTS[i],
  }));

  const currentStep = steps[step];
  const StepIcon = currentStep.icon;
  const isLast = step === steps.length - 1;

  return (
    <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" data-testid="tutorial-overlay">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-lg"
      >
        <Card className="border-0 overflow-hidden shadow-2xl">
          <div className={`bg-gradient-to-br ${currentStep.gradient} p-8 text-white text-center relative`}>
            <Button
              variant="ghost"
              size="sm"
              onClick={onComplete}
              className="absolute top-3 right-3 text-white/70 hover:text-white hover:bg-white/10 h-8 w-8 p-0"
              data-testid="button-skip-tutorial"
            >
              <X className="w-4 h-4" />
            </Button>

            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
                  className="w-20 h-20 rounded-2xl bg-white/20 flex items-center justify-center mx-auto mb-4 backdrop-blur-sm"
                >
                  <StepIcon className="w-10 h-10" />
                </motion.div>
                <h2 className="text-2xl font-black mb-2" data-testid="text-tutorial-title">{currentStep.title}</h2>
                <p className="text-white/85 leading-relaxed">{currentStep.description}</p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="p-6 bg-card">
            <div className="flex items-center justify-center gap-1.5 mb-5">
              {steps.map((_, i) => (
                <div
                  key={i}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    i === step ? "w-8 bg-primary" : i < step ? "w-2 bg-primary/40" : "w-2 bg-muted"
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center justify-between gap-3">
              <Button
                variant="ghost"
                onClick={() => setStep(s => s - 1)}
                disabled={step === 0}
                className="gap-1.5 font-semibold"
                data-testid="button-tutorial-prev"
              >
                <ArrowLeft className="w-4 h-4" /> {t("tutorial.prev")}
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={onComplete}
                className="text-muted-foreground text-xs"
                data-testid="button-tutorial-skip"
              >
                {t("tutorial.skip")}
              </Button>

              {isLast ? (
                <Button
                  onClick={onComplete}
                  className="gap-1.5 font-bold"
                  data-testid="button-tutorial-finish"
                >
                  <Rocket className="w-4 h-4" /> {t("tutorial.finish")}
                </Button>
              ) : (
                <Button
                  onClick={() => setStep(s => s + 1)}
                  className="gap-1.5 font-semibold"
                  data-testid="button-tutorial-next"
                >
                  {t("tutorial.next")} <ArrowRight className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
