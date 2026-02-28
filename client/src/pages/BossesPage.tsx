import { useState, useRef, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Swords, CloudLightning, Zap, Bug, Shield, Star, ArrowLeft,
  Heart, Trophy, Play, Sparkles, Target, CheckCircle, XCircle, Timer,
  FlaskConical, Orbit, Lock, Crown, Moon, Cpu, Mountain, Settings, Gem,
  Waves, Flame, Snowflake, TreePine
} from "lucide-react";
import { BOSS_BATTLES } from "@/lib/gameData";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import type { BossBattle, BossMutation } from "@shared/schema";
import { motion, AnimatePresence } from "framer-motion";

const ICON_MAP: Record<string, any> = {
  CloudLightning, Zap, Bug, FlaskConical, Orbit, Shield, Crown, Timer, Star, Moon, Cpu, Mountain, Settings, Waves, Flame, Snowflake, TreePine,
};

interface BossPageProps {
  onAddXP: (amount: number) => void;
  onAddCoins: (amount: number) => void;
  onEarnBadge: (badgeId: string) => void;
  onDefeatBoss: (bossId: string) => void;
  bossesDefeated: Record<string, number>;
  yearLevel: number;
  xp?: number;
  badges?: string[];
  totalGamesPlayed?: number;
}

type BossQ = { question: string; options: string[]; correct: number; explanation: string };

const BOSS_QUESTIONS_BY_YEAR: Record<string, Record<number, BossQ[]>> = {
  "chaos-storm": {
    5: [
      { question: "What makes rain fall from clouds?", options: ["Wind blows it down", "Water drops get too heavy", "The Sun pushes them", "Clouds pop"], correct: 1, explanation: "When water droplets in clouds get heavy enough, gravity pulls them down as rain!" },
      { question: "What is a thunderstorm?", options: ["A loud wind", "A storm with thunder and lightning", "A snowstorm", "Heavy fog"], correct: 1, explanation: "Thunderstorms have lightning, thunder, heavy rain, and sometimes hail!" },
      { question: "What shape are most raindrops?", options: ["Star shaped", "Round like a ball", "Shaped like a hamburger bun", "Square"], correct: 2, explanation: "Raindrops are actually shaped like small hamburger buns due to air resistance!" },
      { question: "What is thunder?", options: ["Clouds bumping", "Sound from lightning", "Wind noise", "Rain hitting ground"], correct: 1, explanation: "Thunder is the sound made when lightning rapidly heats the air!" },
      { question: "Where does rain come from?", options: ["Space", "Oceans and lakes evaporating", "Underground", "Mountains"], correct: 1, explanation: "Water evaporates from oceans and lakes, forms clouds, then falls as rain!" },
      { question: "Clouds are made of tiny...", options: ["Cotton", "Water droplets", "Dust", "Ice cream"], correct: 1, explanation: "Clouds are made of billions of tiny water droplets or ice crystals!" },
    ],
    7: [
      { question: "What causes thunder during a storm?", options: ["Wind speed", "Lightning heating air rapidly", "Cloud collision", "Rain impact"], correct: 1, explanation: "Lightning superheats air to 30,000K, causing rapid expansion!" },
      { question: "Low pressure systems usually bring...", options: ["Clear skies", "Stormy weather", "Dry air", "Cold only"], correct: 1, explanation: "Low pressure allows air to rise, forming clouds and storms!" },
      { question: "How do you weaken a hurricane?", options: ["Add heat", "Move it over cold water", "Increase wind", "Add rain"], correct: 1, explanation: "Hurricanes need warm water - cold water cuts their energy supply!" },
      { question: "The eye of a hurricane is...", options: ["The strongest part", "Calm and clear", "Very rainy", "Invisible"], correct: 1, explanation: "The eye is surprisingly calm while walls around it rage!" },
      { question: "Tornadoes are measured on the...", options: ["Richter scale", "Enhanced Fujita scale", "Beaufort scale", "pH scale"], correct: 1, explanation: "The Enhanced Fujita (EF) scale rates tornado damage 0-5!" },
      { question: "What three things make a thunderstorm?", options: ["Wind, rain, snow", "Moisture, lift, instability", "Heat, cold, pressure", "Clouds, sun, moon"], correct: 1, explanation: "Moisture + lifting force + unstable air = thunderstorm recipe!" },
      { question: "What is the dew point?", options: ["Boiling temperature", "Temperature where air becomes saturated", "Freezing point of rain", "Air density"], correct: 1, explanation: "The dew point is when air can't hold more moisture and condensation begins!" },
      { question: "Cumulonimbus clouds produce...", options: ["Light rain", "Thunderstorms", "Snow only", "Fog"], correct: 1, explanation: "Cumulonimbus are massive storm clouds that bring thunder and lightning!" },
    ],
    9: [
      { question: "The Coriolis effect causes storms to...", options: ["Stop moving", "Rotate due to Earth's spin", "Move upward", "Disappear"], correct: 1, explanation: "Earth's rotation deflects moving air, causing storm systems to rotate!" },
      { question: "What is a mesocyclone?", options: ["A small bicycle", "A rotating updraft in a supercell", "A gentle breeze", "An ocean current"], correct: 1, explanation: "Mesocyclones are rotating updrafts that can spawn tornadoes!" },
      { question: "Atmospheric pressure is measured in...", options: ["Newtons", "Hectopascals/millibars", "Watts", "Lumens"], correct: 1, explanation: "Atmospheric pressure uses hectopascals (hPa) or millibars (mb)!" },
      { question: "An occluded front forms when...", options: ["Warm air rises", "A cold front overtakes a warm front", "All fronts merge", "Wind stops"], correct: 1, explanation: "Occlusion occurs when a fast-moving cold front catches and lifts a warm front!" },
      { question: "The Saffir-Simpson scale measures hurricane...", options: ["Size", "Sustained wind speed", "Rainfall", "Temperature"], correct: 1, explanation: "Saffir-Simpson categorizes hurricanes by sustained wind speed (Cat 1-5)!" },
      { question: "Latent heat released during condensation...", options: ["Cools storms", "Fuels storm intensification", "Has no effect", "Creates fog only"], correct: 1, explanation: "Condensation releases latent heat energy, which intensifies storm updrafts!" },
      { question: "What drives global atmospheric circulation?", options: ["Moon gravity", "Unequal solar heating", "Ocean tides", "Volcanic activity"], correct: 1, explanation: "The Sun heats equatorial regions more than poles, driving global wind patterns!" },
      { question: "Wind shear can...", options: ["Strengthen all storms", "Weaken hurricanes by tilting them", "Create rain", "Stop all wind"], correct: 1, explanation: "Wind shear disrupts hurricane structure by tilting and tearing apart the vortex!" },
    ],
  },
  "dr-blackout": {
    5: [
      { question: "What do you need to make a light bulb work?", options: ["Just a bulb", "A battery, wires, and bulb", "Just water", "A magnet"], correct: 1, explanation: "You need a complete circuit with a battery, wires, and a bulb!" },
      { question: "Which of these conducts electricity?", options: ["Rubber", "Metal", "Plastic", "Wood"], correct: 1, explanation: "Metals like copper and iron are great conductors of electricity!" },
      { question: "A switch controls electricity by...", options: ["Making it louder", "Opening or closing a circuit", "Adding water", "Changing color"], correct: 1, explanation: "A switch opens (breaks) or closes (completes) a circuit!" },
      { question: "What does a battery provide?", options: ["Water", "Electrical energy", "Sound", "Light only"], correct: 1, explanation: "Batteries store and provide electrical energy to power devices!" },
      { question: "Electricity flows through...", options: ["Air easily", "Wires in a circuit", "Glass", "Paper"], correct: 1, explanation: "Electricity flows through conductors like metal wires!" },
      { question: "What happens if a wire is broken?", options: ["More power", "Circuit stops working", "It gets brighter", "Nothing"], correct: 1, explanation: "A broken wire breaks the circuit, stopping electricity from flowing!" },
    ],
    7: [
      { question: "What happens if you add more batteries in series?", options: ["Less power", "More voltage", "Less light", "Nothing"], correct: 1, explanation: "Batteries in series add their voltages together!" },
      { question: "A fuse protects a circuit by...", options: ["Adding power", "Melting to break the circuit", "Increasing speed", "Making noise"], correct: 1, explanation: "Fuses melt when too much current flows, breaking the circuit safely!" },
      { question: "Which material conducts electricity best?", options: ["Wood", "Rubber", "Copper", "Glass"], correct: 2, explanation: "Copper is an excellent conductor used in most wires!" },
      { question: "Ohm's Law states V = ...", options: ["I + R", "I x R", "I / R", "I - R"], correct: 1, explanation: "Voltage = Current x Resistance (V = IR)!" },
      { question: "In parallel circuits, each branch gets...", options: ["Less voltage", "Same voltage", "No voltage", "Double voltage"], correct: 1, explanation: "Each branch in parallel gets the full voltage!" },
      { question: "To restore power, you need a ___ circuit.", options: ["Open", "Broken", "Closed", "Empty"], correct: 2, explanation: "Current only flows in a closed, complete circuit!" },
      { question: "Static electricity is caused by...", options: ["Moving water", "Charge buildup from friction", "Magnets", "Gravity"], correct: 1, explanation: "Rubbing materials transfers electrons, building up charge!" },
      { question: "What unit measures resistance?", options: ["Amps", "Volts", "Ohms", "Watts"], correct: 2, explanation: "Resistance is measured in Ohms (named after Georg Ohm)!" },
    ],
    9: [
      { question: "In a series circuit, total resistance equals...", options: ["R1 × R2", "R1 + R2 + R3...", "R1 / R2", "1/R1 + 1/R2"], correct: 1, explanation: "Series resistances simply add together: Rtotal = R1 + R2 + R3!" },
      { question: "Kirchhoff's current law states that...", options: ["Current is constant", "Current entering a junction equals current leaving", "Voltage drops", "Power increases"], correct: 1, explanation: "At any junction, the sum of currents in equals the sum of currents out!" },
      { question: "What is the power equation?", options: ["P = V × I", "P = V + I", "P = V / I", "P = V - I"], correct: 0, explanation: "Power (Watts) = Voltage × Current (P = VI)!" },
      { question: "AC current differs from DC because it...", options: ["Is stronger", "Changes direction periodically", "Only flows in copper", "Needs no circuit"], correct: 1, explanation: "Alternating current reverses direction many times per second!" },
      { question: "What is electrical potential difference?", options: ["Current flow", "Energy transferred per unit charge", "Resistance", "Power output"], correct: 1, explanation: "Potential difference (voltage) is the energy transferred per coulomb of charge!" },
      { question: "A semiconductor has conductivity between...", options: ["Gas and liquid", "Conductor and insulator", "Hot and cold", "Light and dark"], correct: 1, explanation: "Semiconductors like silicon have properties between conductors and insulators!" },
      { question: "Electromagnetic induction produces...", options: ["Heat only", "An electric current from a changing magnetic field", "Sound", "Light only"], correct: 1, explanation: "Moving a magnet through a coil induces an electric current - the basis of generators!" },
      { question: "A transformer changes...", options: ["Current to resistance", "AC voltage levels", "DC to AC", "Frequency"], correct: 1, explanation: "Transformers step AC voltage up or down using electromagnetic induction!" },
    ],
  },
  "mutation-master": {
    5: [
      { question: "What makes you look like your parents?", options: ["Food you eat", "Genes you inherit", "Your clothes", "Your school"], correct: 1, explanation: "You inherit genes from your parents that determine many of your traits!" },
      { question: "Where are genes found?", options: ["In your food", "Inside your cells", "In the air", "In water"], correct: 1, explanation: "Genes are found inside every cell in your body, on chromosomes!" },
      { question: "Animals of the same species can look...", options: ["Exactly the same", "Different from each other", "Like robots", "Like plants"], correct: 1, explanation: "Even siblings look different because of genetic variation!" },
      { question: "Baby animals get traits from...", options: ["Friends", "Both parents", "Only mother", "The Sun"], correct: 1, explanation: "Baby animals inherit a mix of genes from both their mother and father!" },
      { question: "Your eye color is decided by...", options: ["What you eat", "Your genes", "The weather", "Your age"], correct: 1, explanation: "Eye color is determined by the genes you inherited from your parents!" },
      { question: "What is DNA?", options: ["A type of food", "Instructions in your cells", "A vitamin", "A medicine"], correct: 1, explanation: "DNA contains the instructions that make you who you are!" },
    ],
    7: [
      { question: "A mutation is a change in...", options: ["Weather", "DNA sequence", "Gravity", "Temperature"], correct: 1, explanation: "Mutations are changes in the DNA code!" },
      { question: "Which mutation is harmless?", options: ["All are harmful", "Silent mutations", "None exist", "All are helpful"], correct: 1, explanation: "Silent mutations don't change the protein - they're neutral!" },
      { question: "What corrects DNA copying errors?", options: ["White blood cells", "DNA repair enzymes", "Antibodies", "Red blood cells"], correct: 1, explanation: "Special enzymes proofread and fix DNA during copying!" },
      { question: "Genes are sections of DNA that code for...", options: ["Colors only", "Proteins", "Sounds", "Temperature"], correct: 1, explanation: "Genes contain instructions for making specific proteins!" },
      { question: "Genetic variation helps species by...", options: ["Making them identical", "Helping them adapt", "Stopping evolution", "Nothing"], correct: 1, explanation: "Variation means some individuals survive changes better!" },
      { question: "How many chromosomes do humans have?", options: ["23", "46", "12", "100"], correct: 1, explanation: "Humans have 46 chromosomes (23 pairs)!" },
      { question: "What is a dominant trait?", options: ["A weak trait", "A trait that shows when one copy is present", "A hidden trait", "A random trait"], correct: 1, explanation: "Dominant traits only need one copy of the allele to appear!" },
      { question: "DNA stands for...", options: ["Dino Nucleic Acid", "Deoxyribonucleic Acid", "Double Natural Acid", "Direct Nucleus Atom"], correct: 1, explanation: "DNA = Deoxyribonucleic Acid, the molecule of life!" },
    ],
    9: [
      { question: "A frameshift mutation is caused by...", options: ["Substitution", "Insertion or deletion of bases", "Duplication", "Nothing"], correct: 1, explanation: "Insertions or deletions shift the reading frame, changing all downstream amino acids!" },
      { question: "Epigenetics involves changes in...", options: ["DNA sequence", "Gene expression without altering DNA", "Chromosome number", "Species type"], correct: 1, explanation: "Epigenetic changes modify how genes are read without changing the DNA itself!" },
      { question: "Polyploidy is...", options: ["Loss of chromosomes", "Having extra complete sets of chromosomes", "A type of protein", "Gene deletion"], correct: 1, explanation: "Polyploid organisms have more than two complete sets of chromosomes!" },
      { question: "CRISPR-Cas9 is used for...", options: ["Cooking", "Precise gene editing", "Exercise", "Painting"], correct: 1, explanation: "CRISPR-Cas9 is a revolutionary tool that can precisely cut and edit DNA sequences!" },
      { question: "A point mutation changes...", options: ["Entire chromosomes", "A single nucleotide base", "All genes", "Cell shape"], correct: 1, explanation: "Point mutations change just one nucleotide base in the DNA sequence!" },
      { question: "Meiosis produces cells with...", options: ["Double chromosomes", "Half the chromosome number", "Same chromosomes", "No DNA"], correct: 1, explanation: "Meiosis produces gametes (sex cells) with half the normal chromosome number!" },
      { question: "Codominance means...", options: ["One trait dominates", "Both alleles are fully expressed", "Neither shows", "Genes disappear"], correct: 1, explanation: "In codominance, both alleles are fully expressed - like AB blood type!" },
      { question: "Crossing over during meiosis increases...", options: ["Chromosome number", "Genetic diversity", "Cell size", "Mutation rate"], correct: 1, explanation: "Crossing over swaps gene segments between chromosomes, increasing genetic variation!" },
    ],
  },
  "professor-meltdown": {
    5: [
      { question: "What are the three states of matter?", options: ["Hot, cold, warm", "Solid, liquid, gas", "Big, medium, small", "Red, blue, green"], correct: 1, explanation: "Everything around us is either a solid, liquid, or gas!" },
      { question: "What happens when ice melts?", options: ["It disappears", "It turns into water", "It gets bigger", "It turns to gas"], correct: 1, explanation: "When ice melts, it changes from solid to liquid water!" },
      { question: "Mixing colors is like mixing...", options: ["Sounds", "Chemicals", "Numbers", "Letters"], correct: 1, explanation: "Mixing things together can create something new - just like in chemistry!" },
      { question: "Water boils when it gets...", options: ["Cold enough", "Hot enough", "Shaken", "Frozen"], correct: 1, explanation: "Water boils at 100°C when it gets hot enough to turn into steam!" },
      { question: "Vinegar tastes...", options: ["Sweet", "Sour (acidic)", "Salty", "Spicy"], correct: 1, explanation: "Vinegar is an acid, which is why it tastes sour!" },
      { question: "What happens when you mix baking soda and vinegar?", options: ["Nothing", "It fizzes and bubbles", "It freezes", "It glows"], correct: 1, explanation: "Baking soda (a base) reacts with vinegar (an acid) to make bubbles of CO2!" },
    ],
    7: [
      { question: "What happens when you mix an acid and a base?", options: ["Explosion", "Neutralization reaction", "Nothing", "It freezes"], correct: 1, explanation: "Acids + bases neutralize each other, producing salt and water!" },
      { question: "The pH scale measures...", options: ["Temperature", "How acidic or basic something is", "Weight", "Color"], correct: 1, explanation: "pH ranges from 0 (very acidic) to 14 (very basic), 7 is neutral!" },
      { question: "What state of matter has no fixed shape or volume?", options: ["Solid", "Liquid", "Gas", "Plasma"], correct: 2, explanation: "Gases expand to fill any container - no fixed shape or volume!" },
      { question: "Rust is an example of...", options: ["Physical change", "Chemical reaction", "Freezing", "Melting"], correct: 1, explanation: "Rust forms when iron reacts with oxygen - a chemical change!" },
      { question: "What gas do we breathe out?", options: ["Oxygen", "Nitrogen", "Carbon dioxide", "Helium"], correct: 2, explanation: "We exhale carbon dioxide (CO2) as a waste product of respiration!" },
      { question: "An exothermic reaction...", options: ["Absorbs heat", "Releases heat", "Has no effect", "Creates light only"], correct: 1, explanation: "Exothermic reactions release energy as heat - like fire!" },
      { question: "The smallest particle of an element is...", options: ["A molecule", "An atom", "A cell", "An electron"], correct: 1, explanation: "Atoms are the building blocks of all elements!" },
      { question: "Baking soda and vinegar produce...", options: ["Oxygen", "Carbon dioxide gas", "Hydrogen", "Nothing"], correct: 1, explanation: "This classic reaction produces CO2 gas - that's the fizz!" },
    ],
    9: [
      { question: "What determines the rate of a chemical reaction?", options: ["Color", "Activation energy", "Product mass", "Container shape"], correct: 1, explanation: "Activation energy is the minimum energy needed for a reaction to occur!" },
      { question: "Le Chatelier's principle describes...", options: ["Gravity", "How equilibrium shifts when disturbed", "Atomic structure", "Light refraction"], correct: 1, explanation: "When a system at equilibrium is disturbed, it shifts to counteract the change!" },
      { question: "The mole is defined as...", options: ["A small animal", "6.022 × 10²³ particles", "1 gram of substance", "1 liter of gas"], correct: 1, explanation: "One mole contains Avogadro's number (6.022 × 10²³) of particles!" },
      { question: "In a redox reaction, oxidation involves...", options: ["Gaining electrons", "Losing electrons", "Gaining protons", "No change"], correct: 1, explanation: "Oxidation Is Loss, Reduction Is Gain (OIL RIG) - of electrons!" },
      { question: "An endothermic reaction...", options: ["Releases heat", "Absorbs heat from surroundings", "Creates light", "Has no energy change"], correct: 1, explanation: "Endothermic reactions absorb energy, causing surroundings to cool down!" },
      { question: "Isotopes differ in their number of...", options: ["Protons", "Neutrons", "Electrons", "Photons"], correct: 1, explanation: "Isotopes are atoms of the same element with different numbers of neutrons!" },
      { question: "What is the limiting reagent?", options: ["The excess chemical", "The reactant that runs out first", "The catalyst", "The product"], correct: 1, explanation: "The limiting reagent is completely consumed first, determining the maximum product!" },
      { question: "Electronegativity measures an atom's ability to...", options: ["Repel protons", "Attract shared electrons", "Emit light", "Release heat"], correct: 1, explanation: "Electronegativity describes how strongly an atom attracts bonding electrons!" },
    ],
  },
  "gravity-king": {
    5: [
      { question: "What makes things fall down?", options: ["Wind", "Gravity", "Magnets", "Sound"], correct: 1, explanation: "Gravity is the force that pulls everything toward the ground!" },
      { question: "What keeps us on the Earth?", options: ["Glue", "Gravity", "Air", "The ground is sticky"], correct: 1, explanation: "Earth's gravity pulls us toward its center, keeping us on the surface!" },
      { question: "Which falls faster: a feather or a ball?", options: ["Feather", "Ball (because of air)", "They're the same", "Neither falls"], correct: 1, explanation: "A ball falls faster in air because the feather has more air resistance!" },
      { question: "The Moon goes around the Earth because of...", options: ["Ropes", "Gravity", "Wind", "Magic"], correct: 1, explanation: "Earth's gravity keeps the Moon orbiting around us!" },
      { question: "If you drop a ball, it...", options: ["Flies up", "Falls down", "Stays still", "Goes sideways"], correct: 1, explanation: "Gravity pulls the ball downward toward the center of the Earth!" },
      { question: "On the Moon, you would...", options: ["Be heavier", "Float away", "Jump much higher", "Be exactly the same"], correct: 2, explanation: "The Moon has less gravity, so you could jump about 6 times higher!" },
    ],
    7: [
      { question: "What keeps planets orbiting the Sun?", options: ["Magnets", "Gravity", "Wind", "Light"], correct: 1, explanation: "The Sun's gravitational pull keeps planets in their orbits!" },
      { question: "Objects fall at the same rate regardless of...", options: ["Shape", "Color", "Mass (in vacuum)", "Temperature"], correct: 2, explanation: "In a vacuum, all objects fall at the same rate regardless of mass!" },
      { question: "What is the unit of force?", options: ["Watts", "Newtons", "Ohms", "Hertz"], correct: 1, explanation: "Force is measured in Newtons, named after Sir Isaac Newton!" },
      { question: "Newton's first law is about...", options: ["Acceleration", "Inertia", "Gravity only", "Energy"], correct: 1, explanation: "Objects at rest stay at rest, moving objects keep moving - that's inertia!" },
      { question: "Weight is different from mass because...", options: ["They're the same", "Weight depends on gravity", "Mass changes location", "Weight is always more"], correct: 1, explanation: "Weight = mass x gravity. You'd weigh less on the Moon but have the same mass!" },
      { question: "Terminal velocity is when...", options: ["You stop moving", "Air resistance equals gravity", "Speed doubles", "You reach space"], correct: 1, explanation: "At terminal velocity, drag force equals gravitational force - no more acceleration!" },
      { question: "Which has more gravity?", options: ["Moon", "Mars", "Jupiter", "Mercury"], correct: 2, explanation: "Jupiter is massive - its gravity is 2.4 times Earth's!" },
      { question: "An object in free fall experiences...", options: ["No gravity", "Weightlessness", "Double weight", "Negative gravity"], correct: 1, explanation: "In free fall, everything falls together creating the sensation of weightlessness!" },
    ],
    9: [
      { question: "Newton's law of gravitation: F = ...", options: ["ma", "Gm1m2/r²", "½mv²", "mgh"], correct: 1, explanation: "Gravitational force = G × m1 × m2 / r² where G is the gravitational constant!" },
      { question: "Gravitational field strength at Earth's surface is...", options: ["1 N/kg", "9.8 N/kg", "100 N/kg", "0 N/kg"], correct: 1, explanation: "g ≈ 9.8 N/kg (or m/s²) at Earth's surface!" },
      { question: "Escape velocity from Earth is approximately...", options: ["100 m/s", "1,000 m/s", "11,200 m/s", "300,000 m/s"], correct: 2, explanation: "You need about 11.2 km/s to escape Earth's gravitational pull!" },
      { question: "Kepler's third law relates orbital period to...", options: ["Mass only", "Semi-major axis cubed", "Velocity", "Temperature"], correct: 1, explanation: "T² ∝ a³: the square of the period is proportional to the cube of the orbital radius!" },
      { question: "Gravitational potential energy equals...", options: ["½mv²", "mgh", "Fd", "P×t"], correct: 1, explanation: "GPE = mass × gravitational field strength × height (mgh)!" },
      { question: "A geostationary orbit has a period of...", options: ["1 hour", "12 hours", "24 hours", "1 year"], correct: 2, explanation: "Geostationary satellites orbit in exactly 24 hours, matching Earth's rotation!" },
      { question: "Tidal forces are caused by...", options: ["Wind", "Differential gravitational pull", "Earthquakes", "Temperature"], correct: 1, explanation: "Tides occur because gravity varies with distance - stronger on the near side!" },
      { question: "What is a Lagrange point?", options: ["A black hole", "Where gravitational forces balance", "A star", "A comet"], correct: 1, explanation: "Lagrange points are positions where gravitational forces of two bodies create equilibrium!" },
    ],
  },
  "plague-lord": {
    5: [
      { question: "What keeps you from getting sick?", options: ["Sleeping all day", "Your immune system", "Eating candy", "Staying still"], correct: 1, explanation: "Your immune system is your body's defense team against germs!" },
      { question: "Why should you wash your hands?", options: ["To look nice", "To remove germs", "To get wet", "No reason"], correct: 1, explanation: "Washing hands removes germs that can make you sick!" },
      { question: "What are germs?", options: ["Tiny pets", "Tiny living things that can make you sick", "Dust", "Seeds"], correct: 1, explanation: "Germs are tiny organisms like bacteria and viruses that can cause illness!" },
      { question: "A vaccine helps your body...", options: ["Grow taller", "Learn to fight specific germs", "Run faster", "Sleep better"], correct: 1, explanation: "Vaccines teach your body to recognize and fight specific diseases!" },
      { question: "Your skin protects you by...", options: ["Being pretty", "Keeping germs out", "Making you warm", "Holding bones"], correct: 1, explanation: "Your skin is a barrier that stops most germs from getting inside your body!" },
      { question: "When you sneeze, you should...", options: ["Share it", "Cover your mouth", "Nothing", "Run away"], correct: 1, explanation: "Covering sneezes stops germs from spreading to other people!" },
    ],
    7: [
      { question: "White blood cells fight...", options: ["Hunger", "Pathogens", "Gravity", "Heat"], correct: 1, explanation: "White blood cells are your immune system's warriors against germs!" },
      { question: "Vaccines work by...", options: ["Killing all germs", "Teaching your immune system to recognize threats", "Adding vitamins", "Removing blood"], correct: 1, explanation: "Vaccines train your immune system with weakened or inactive pathogens!" },
      { question: "Bacteria are ___ organisms.", options: ["Multi-celled", "Single-celled", "Not living", "Plant"], correct: 1, explanation: "Most bacteria are single-celled microorganisms!" },
      { question: "Antibiotics treat ___ infections.", options: ["Viral", "Bacterial", "All", "None"], correct: 1, explanation: "Antibiotics only work against bacteria, NOT viruses!" },
      { question: "The body's first defense against germs is...", options: ["Medicine", "Skin", "Bones", "Brain"], correct: 1, explanation: "Your skin is the first barrier preventing pathogens from entering!" },
      { question: "Viruses need ___ to reproduce.", options: ["Water", "A host cell", "Sunlight", "Soil"], correct: 1, explanation: "Viruses hijack host cells to make copies of themselves!" },
      { question: "Fever helps fight infection by...", options: ["Cooling the body", "Making germs grow", "Slowing pathogen growth", "Nothing useful"], correct: 2, explanation: "Higher body temperature slows down many pathogens and boosts immune response!" },
      { question: "Antibodies are shaped like...", options: ["Circles", "Y-shaped proteins", "Squares", "Triangles"], correct: 1, explanation: "Antibodies are Y-shaped proteins that lock onto specific antigens!" },
    ],
    9: [
      { question: "The complement system enhances...", options: ["Digestion", "Pathogen destruction by marking them", "Bone growth", "Vision"], correct: 1, explanation: "Complement proteins mark pathogens for destruction and create pores in their membranes!" },
      { question: "T-cells mature in the...", options: ["Bone marrow", "Thymus", "Liver", "Spleen"], correct: 1, explanation: "T-cells develop in the bone marrow but mature in the thymus gland!" },
      { question: "Herd immunity requires...", options: ["Everyone vaccinated", "A high percentage of immune individuals", "No vaccines", "Isolation"], correct: 1, explanation: "When enough people are immune, the disease can't spread easily - protecting everyone!" },
      { question: "Antibiotic resistance happens because...", options: ["Antibiotics expire", "Bacteria evolve through natural selection", "Doctors are wrong", "Viruses change"], correct: 1, explanation: "Overuse of antibiotics selects for resistant bacteria - a major global health threat!" },
      { question: "MHC molecules present...", options: ["Vitamins", "Antigens to T-cells", "Hormones", "Nutrients"], correct: 1, explanation: "Major Histocompatibility Complex molecules display antigens for T-cell recognition!" },
      { question: "B-cells produce...", options: ["Red blood cells", "Antibodies", "Platelets", "Hormones"], correct: 1, explanation: "B-cells differentiate into plasma cells that produce specific antibodies!" },
      { question: "An autoimmune disease occurs when...", options: ["Immune system is weak", "Immune system attacks own cells", "Virus enters", "Bacteria multiply"], correct: 1, explanation: "Autoimmune diseases happen when the immune system mistakenly targets the body's own tissues!" },
      { question: "Phagocytosis is the process of...", options: ["Cell division", "Cells engulfing and digesting pathogens", "DNA replication", "Protein synthesis"], correct: 1, explanation: "Phagocytes engulf pathogens, trapping them in vesicles and destroying them with enzymes!" },
    ],
  },
  "the-void": {
    5: [
      { question: "Which planet is closest to the Sun?", options: ["Earth", "Mercury", "Venus", "Mars"], correct: 1, explanation: "Mercury is the closest planet to the Sun!" },
      { question: "The Sun is a...", options: ["Planet", "Star", "Moon", "Comet"], correct: 1, explanation: "Our Sun is a star - a ball of hot, glowing gas!" },
      { question: "How many planets are in our solar system?", options: ["7", "8", "9", "10"], correct: 1, explanation: "There are 8 planets in our solar system!" },
      { question: "What makes the Moon glow at night?", options: ["Its own light", "Reflected sunlight", "Electricity", "Magic"], correct: 1, explanation: "The Moon reflects light from the Sun - it doesn't make its own light!" },
      { question: "Earth spins on its...", options: ["Equator", "Axis", "Orbit", "Side"], correct: 1, explanation: "Earth rotates on an imaginary line called its axis!" },
      { question: "A year on Earth is about...", options: ["100 days", "365 days", "200 days", "500 days"], correct: 1, explanation: "It takes about 365 days for Earth to orbit the Sun!" },
    ],
    7: [
      { question: "What force keeps planets orbiting the Sun?", options: ["Magnetism", "Gravity", "Friction", "Wind"], correct: 1, explanation: "Gravity from the Sun keeps all planets in their orbits!" },
      { question: "A light year measures...", options: ["Time", "Distance", "Speed", "Brightness"], correct: 1, explanation: "A light year is the distance light travels in one year - about 9.46 trillion km!" },
      { question: "Which planet has the Great Red Spot?", options: ["Mars", "Jupiter", "Saturn", "Neptune"], correct: 1, explanation: "Jupiter's Great Red Spot is a giant storm bigger than Earth!" },
      { question: "Stars are mainly made of...", options: ["Rock", "Water", "Hydrogen and helium", "Iron"], correct: 2, explanation: "Stars are mostly hydrogen and helium gas undergoing nuclear fusion!" },
      { question: "A black hole is formed when...", options: ["A planet explodes", "A massive star collapses", "Two galaxies collide", "Light disappears"], correct: 1, explanation: "Black holes form when massive stars collapse under their own gravity!" },
      { question: "The Milky Way is a...", options: ["Planet", "Star", "Galaxy", "Nebula"], correct: 2, explanation: "The Milky Way is our galaxy - home to billions of stars!" },
      { question: "What causes tides on Earth?", options: ["Wind", "The Moon's gravity", "Earthquakes", "Temperature"], correct: 1, explanation: "The Moon's gravitational pull causes ocean tides!" },
      { question: "A supernova is...", options: ["A new star", "An exploding star", "A planet", "A comet"], correct: 1, explanation: "A supernova is a massive stellar explosion at the end of a star's life!" },
    ],
    9: [
      { question: "What is the Schwarzschild radius?", options: ["A star's size", "The event horizon boundary of a black hole", "A planet's orbit", "Light speed"], correct: 1, explanation: "The Schwarzschild radius defines the event horizon - beyond which nothing escapes!" },
      { question: "Cosmic microwave background radiation is evidence of...", options: ["Aliens", "The Big Bang", "Dark matter", "Solar flares"], correct: 1, explanation: "CMB is residual radiation from the early universe, supporting the Big Bang theory!" },
      { question: "Dark energy is thought to cause...", options: ["Gravity", "Accelerating expansion of the universe", "Star formation", "Black holes"], correct: 1, explanation: "Dark energy drives the accelerating expansion of the universe!" },
      { question: "What is stellar nucleosynthesis?", options: ["Star birth", "Elements being formed inside stars", "Star death", "Galaxy formation"], correct: 1, explanation: "Nucleosynthesis is the process of creating new elements through nuclear fusion in stars!" },
      { question: "A neutron star is incredibly...", options: ["Light", "Dense", "Cold", "Large"], correct: 1, explanation: "A teaspoon of neutron star material would weigh billions of tonnes!" },
      { question: "Redshift in galaxies indicates they are...", options: ["Getting hotter", "Moving away from us", "Getting closer", "Spinning faster"], correct: 1, explanation: "Redshift occurs when light wavelengths stretch as objects move away - evidence of expanding universe!" },
      { question: "General relativity describes gravity as...", options: ["A force between masses", "Curvature of spacetime", "Electromagnetic waves", "Quantum tunneling"], correct: 1, explanation: "Einstein's general relativity describes gravity as the warping of spacetime by mass!" },
      { question: "What are gravitational waves?", options: ["Ocean waves", "Ripples in spacetime", "Sound waves", "Light waves"], correct: 1, explanation: "Gravitational waves are ripples in spacetime caused by accelerating massive objects!" },
    ],
  },
  "professor-paradox": {
    5: [
      { question: "What makes things fall down?", options: ["Wind", "Gravity", "Magnets", "Rain"], correct: 1, explanation: "Gravity is the force that pulls everything toward the ground!" },
      { question: "Which is faster: light or sound?", options: ["Sound", "They're the same", "Light", "Neither moves"], correct: 2, explanation: "Light is much faster than sound - that's why you see lightning before hearing thunder!" },
      { question: "What do clocks measure?", options: ["Distance", "Weight", "Time", "Speed"], correct: 2, explanation: "Clocks measure time - seconds, minutes, and hours!" },
      { question: "A day is how long Earth takes to...", options: ["Orbit the Sun", "Spin once", "Cool down", "Heat up"], correct: 1, explanation: "One day is one complete rotation of Earth on its axis!" },
      { question: "Does time pass the same for everyone?", options: ["Always yes", "Scientists say no!", "Only at night", "Only in space"], correct: 1, explanation: "Einstein discovered that time can pass differently depending on speed and gravity!" },
      { question: "Speed is measured in...", options: ["Kilograms", "Meters per second", "Liters", "Degrees"], correct: 1, explanation: "Speed tells us how far something travels in a certain amount of time!" },
    ],
    7: [
      { question: "Einstein's special relativity says that as you move faster...", options: ["Time speeds up", "Time slows down", "Time stops", "Nothing changes"], correct: 1, explanation: "Time dilation means time passes slower for objects moving at very high speeds!" },
      { question: "The speed of light is approximately...", options: ["300 km/s", "300,000 km/s", "3,000 km/s", "30,000 km/s"], correct: 1, explanation: "Light travels at about 300,000 km per second - the cosmic speed limit!" },
      { question: "What is inertia?", options: ["A type of energy", "An object's resistance to change in motion", "A force", "A measurement"], correct: 1, explanation: "Inertia means objects keep doing what they're doing unless a force acts on them!" },
      { question: "Newton's First Law is also called the Law of...", options: ["Gravity", "Inertia", "Acceleration", "Reaction"], correct: 1, explanation: "Newton's First Law (Law of Inertia): objects at rest stay at rest, moving objects keep moving!" },
      { question: "Acceleration measures the change in...", options: ["Mass", "Velocity over time", "Position", "Weight"], correct: 1, explanation: "Acceleration = change in velocity / time. It tells us how quickly speed changes!" },
      { question: "What is a reference frame?", options: ["A picture frame", "A viewpoint for measuring motion", "A type of lens", "A mirror"], correct: 1, explanation: "A reference frame is a perspective from which you observe and measure motion!" },
      { question: "E = mc² means energy equals...", options: ["Mass times speed", "Mass times speed of light squared", "Mass plus light", "Nothing"], correct: 1, explanation: "Einstein's famous equation shows mass can be converted to enormous amounts of energy!" },
      { question: "Time dilation has been proven by...", options: ["Theory only", "Atomic clocks on fast planes", "Guessing", "Magic"], correct: 1, explanation: "Atomic clocks on jets run slightly slower than identical clocks on the ground!" },
    ],
    9: [
      { question: "In special relativity, what is the Lorentz factor?", options: ["A constant", "γ = 1/√(1-v²/c²)", "Mass × acceleration", "E/mc²"], correct: 1, explanation: "The Lorentz factor γ describes how much time dilation and length contraction occur at speed v!" },
      { question: "The twin paradox involves...", options: ["Identical twins aging differently due to relative motion", "Twins having same DNA", "Time travel", "Parallel universes"], correct: 0, explanation: "The twin paradox shows a traveling twin ages less than the stationary one - confirmed by relativity!" },
      { question: "Gravitational time dilation means time runs slower near...", options: ["Light sources", "Massive objects", "Magnets", "Vacuums"], correct: 1, explanation: "Stronger gravitational fields cause time to pass more slowly - GPS satellites must account for this!" },
      { question: "What is spacetime?", options: ["Just space", "A 4-dimensional fabric combining space and time", "Only time", "A theory"], correct: 1, explanation: "Spacetime is the 4D continuum (3 space + 1 time) that forms the fabric of our universe!" },
      { question: "Length contraction means that at high speeds...", options: ["Objects get heavier", "Objects appear shorter in direction of motion", "Objects glow", "Nothing changes"], correct: 1, explanation: "Objects moving at near light speed appear contracted along their direction of motion!" },
      { question: "The principle of equivalence states that...", options: ["All forces are equal", "Gravity and acceleration are indistinguishable", "Mass equals weight", "Time is constant"], correct: 1, explanation: "Einstein's equivalence principle: you can't tell the difference between gravity and acceleration!" },
      { question: "What is a wormhole theoretically?", options: ["A type of black hole", "A shortcut through spacetime", "A fast particle", "A galaxy"], correct: 1, explanation: "Wormholes are theoretical tunnels connecting distant points in spacetime!" },
      { question: "Time reversal symmetry in physics means...", options: ["We can go back in time", "Fundamental laws work the same forwards and backwards", "Clocks can reverse", "Nothing"], correct: 1, explanation: "Most fundamental physics equations are time-reversible, but entropy makes time's arrow forward!" },
    ],
  },
  "king-element": {
    5: [
      { question: "Everything is made of tiny things called...", options: ["Bugs", "Atoms", "Stars", "Dots"], correct: 1, explanation: "Atoms are the tiny building blocks that make up everything around us!" },
      { question: "What is the symbol for water?", options: ["W", "H2O", "O2", "CO2"], correct: 1, explanation: "Water is H2O - two hydrogen atoms and one oxygen atom!" },
      { question: "Gold is a type of...", options: ["Rock", "Element", "Compound", "Liquid"], correct: 1, explanation: "Gold (Au) is a chemical element - it can't be broken down further!" },
      { question: "How many elements are there?", options: ["About 10", "About 50", "Over 100", "About 500"], correct: 2, explanation: "There are 118 known elements on the periodic table!" },
      { question: "The air we breathe has mostly...", options: ["Oxygen", "Nitrogen", "Carbon dioxide", "Helium"], correct: 1, explanation: "About 78% of air is nitrogen, with 21% oxygen!" },
      { question: "Iron is used to make...", options: ["Water", "Steel", "Glass", "Wood"], correct: 1, explanation: "Iron is mixed with carbon to make strong steel!" },
    ],
    7: [
      { question: "What determines an element's identity?", options: ["Mass", "Number of protons", "Color", "Temperature"], correct: 1, explanation: "The atomic number (number of protons) defines which element an atom is!" },
      { question: "Noble gases are special because they...", options: ["Are radioactive", "Rarely react with other elements", "Glow always", "Are liquid"], correct: 1, explanation: "Noble gases have full outer electron shells, making them very stable and unreactive!" },
      { question: "The periodic table is organized by...", options: ["Weight only", "Atomic number", "Color", "Discovery date"], correct: 1, explanation: "Elements are arranged by atomic number (number of protons) in the periodic table!" },
      { question: "Metals generally...", options: ["Don't conduct electricity", "Conduct heat and electricity", "Are gases", "Are brittle"], correct: 1, explanation: "Metals are good conductors of heat and electricity due to their free electrons!" },
      { question: "An ion is formed when an atom...", options: ["Splits in half", "Gains or loses electrons", "Changes color", "Melts"], correct: 1, explanation: "Ions form when atoms gain electrons (negative ions) or lose them (positive ions)!" },
      { question: "Hydrogen is the...", options: ["Heaviest element", "Lightest element", "Rarest element", "Most colorful element"], correct: 1, explanation: "Hydrogen has just 1 proton - it's the lightest and simplest element!" },
      { question: "Which element is a liquid at room temperature?", options: ["Iron", "Mercury", "Gold", "Oxygen"], correct: 1, explanation: "Mercury (Hg) is the only metal that's liquid at room temperature!" },
      { question: "Alloys are...", options: ["Pure elements", "Mixtures of metals", "Types of gas", "Forms of light"], correct: 1, explanation: "Alloys like steel (iron + carbon) and bronze (copper + tin) are metal mixtures!" },
    ],
    9: [
      { question: "Electron configuration determines...", options: ["Mass", "Chemical behavior and bonding", "Color", "Melting point only"], correct: 1, explanation: "How electrons are arranged in shells determines how an element reacts and bonds!" },
      { question: "Transition metals can form...", options: ["Only one type of ion", "Multiple oxidation states", "No bonds", "Only gases"], correct: 1, explanation: "Transition metals have variable oxidation states due to their d-orbital electrons!" },
      { question: "Lanthanides and actinides are called...", options: ["Noble metals", "Inner transition metals", "Alkaline metals", "Halogens"], correct: 1, explanation: "These f-block elements are the inner transition metals at the bottom of the periodic table!" },
      { question: "Electronegativity increases...", options: ["Down a group", "Left to right across a period", "With atomic mass", "Randomly"], correct: 1, explanation: "Electronegativity generally increases across a period as nuclear charge increases!" },
      { question: "Ionization energy is the energy needed to...", options: ["Melt a metal", "Remove an electron from an atom", "Break a bond", "Fuse atoms"], correct: 1, explanation: "First ionization energy removes the outermost electron from a gaseous atom!" },
      { question: "Metallic bonding involves...", options: ["Shared electron pairs", "A sea of delocalized electrons", "Ionic transfer", "Covalent bonds only"], correct: 1, explanation: "In metals, electrons are delocalized and shared among all atoms - like a 'sea' of electrons!" },
      { question: "Radioactive decay produces...", options: ["Only light", "Alpha, beta, or gamma radiation", "Sound waves", "Nothing"], correct: 1, explanation: "Unstable isotopes decay by emitting alpha particles, beta particles, or gamma rays!" },
      { question: "What is the aufbau principle?", options: ["Atoms are round", "Electrons fill lowest energy orbitals first", "Protons attract neutrons", "Elements combine randomly"], correct: 1, explanation: "The aufbau principle states electrons occupy the lowest available energy levels first!" },
    ],
  },
  "tecton-the-shaker": {
    5: [
      { question: "What is the outer layer of the Earth called?", options: ["Core", "Crust", "Mantle", "Atmosphere"], correct: 1, explanation: "The crust is the thin outer layer we live on!" },
      { question: "What causes earthquakes?", options: ["Wind", "Moving tectonic plates", "Rain", "The Moon"], correct: 1, explanation: "Earthquakes happen when tectonic plates shift and release energy!" },
      { question: "A volcano erupts when...", options: ["It rains", "Hot rock (magma) rises up", "Wind blows", "The ground freezes"], correct: 1, explanation: "Volcanoes erupt when hot magma from deep underground pushes to the surface!" },
      { question: "What are tectonic plates?", options: ["Dinner plates", "Giant pieces of Earth's crust", "Clouds", "Ocean waves"], correct: 1, explanation: "Tectonic plates are huge slabs of rock that make up Earth's surface!" },
      { question: "Mountains form when plates...", options: ["Separate", "Push together", "Spin around", "Disappear"], correct: 1, explanation: "When plates collide, rock is pushed upward to form mountains!" },
      { question: "The center of the Earth is called the...", options: ["Crust", "Mantle", "Core", "Surface"], correct: 2, explanation: "The core is the super-hot center of the Earth!" },
    ],
    7: [
      { question: "The theory of plate tectonics explains...", options: ["Weather patterns", "How Earth's crust moves", "Star formation", "Ocean tides"], correct: 1, explanation: "Plate tectonics describes how Earth's lithospheric plates move and interact!" },
      { question: "A convergent boundary is where plates...", options: ["Move apart", "Move together", "Slide past", "Stay still"], correct: 1, explanation: "At convergent boundaries, plates collide - forming mountains or subduction zones!" },
      { question: "The Richter scale measures...", options: ["Wind speed", "Earthquake magnitude", "Temperature", "Rainfall"], correct: 1, explanation: "The Richter scale measures the energy released by earthquakes!" },
      { question: "Pangaea was...", options: ["A dinosaur", "A supercontinent", "An ocean", "A volcano"], correct: 1, explanation: "Pangaea was the supercontinent that broke apart ~200 million years ago!" },
      { question: "Seismic waves travel through...", options: ["Only water", "Earth's interior", "Only air", "Space"], correct: 1, explanation: "Seismic waves from earthquakes travel through Earth's layers!" },
      { question: "The Ring of Fire is...", options: ["A song", "A zone of frequent earthquakes and volcanoes", "A star", "A desert"], correct: 1, explanation: "The Ring of Fire circles the Pacific Ocean with most of Earth's volcanoes!" },
      { question: "Lava is magma that has...", options: ["Cooled down", "Reached the surface", "Turned to ice", "Evaporated"], correct: 1, explanation: "Magma is called lava once it erupts onto Earth's surface!" },
      { question: "A transform boundary is where plates...", options: ["Collide head-on", "Move apart", "Slide past each other", "Stack up"], correct: 2, explanation: "Transform boundaries have plates grinding sideways past each other!" },
    ],
    9: [
      { question: "P-waves are...", options: ["Surface waves", "Primary compressional waves", "Slow waves", "Water waves"], correct: 1, explanation: "P-waves (primary) are the fastest seismic waves, compressing rock as they travel!" },
      { question: "S-waves cannot travel through...", options: ["Solids", "Liquids", "Rocks", "Mountains"], correct: 1, explanation: "S-waves (secondary/shear) cannot pass through liquids like Earth's outer core!" },
      { question: "Subduction occurs when...", options: ["Plates move apart", "One plate slides under another", "Plates stop moving", "Mountains erode"], correct: 1, explanation: "Subduction happens when a denser plate dives beneath a lighter one!" },
      { question: "The asthenosphere is...", options: ["Solid and rigid", "Partially molten and flows slowly", "Made of gas", "The outer crust"], correct: 1, explanation: "The asthenosphere is a semi-fluid layer that allows tectonic plates to float and move!" },
      { question: "Convection currents in the mantle...", options: ["Cool the core", "Drive plate movement", "Create weather", "Form clouds"], correct: 1, explanation: "Heat-driven convection currents in the mantle are the engine behind plate tectonics!" },
      { question: "A hotspot volcano forms...", options: ["At plate boundaries only", "Over a mantle plume, often mid-plate", "In the atmosphere", "At the poles"], correct: 1, explanation: "Hotspot volcanos form over stationary mantle plumes - like Hawaii!" },
      { question: "Moment magnitude scale (Mw) measures...", options: ["Wind force", "Total energy released by an earthquake", "Ocean depth", "Plate speed"], correct: 1, explanation: "Mw measures the total seismic energy released, replacing the Richter scale for large quakes!" },
      { question: "Isostasy describes how...", options: ["Wind flows", "Earth's crust floats on denser mantle", "Water evaporates", "Magnets work"], correct: 1, explanation: "Isostasy is the gravitational equilibrium between the crust and mantle!" },
    ],
  },
  "nebula-queen": {
    5: [
      { question: "The Sun is a...", options: ["Planet", "Star", "Moon", "Comet"], correct: 1, explanation: "Our Sun is a star - a huge ball of hot, glowing gas!" },
      { question: "Stars look tiny because they are...", options: ["Actually small", "Very far away", "Made of ice", "Hiding"], correct: 1, explanation: "Stars are actually huge but look tiny because they're incredibly far away!" },
      { question: "What makes stars shine?", options: ["Electricity", "Fire", "Nuclear reactions", "Moonlight"], correct: 2, explanation: "Stars shine because of nuclear fusion reactions in their cores!" },
      { question: "A group of stars that makes a pattern is called a...", options: ["Galaxy", "Constellation", "Nebula", "Comet"], correct: 1, explanation: "Constellations are patterns of stars we see in the night sky!" },
      { question: "The biggest stars are called...", options: ["Baby stars", "Supergiants", "Comets", "Planets"], correct: 1, explanation: "Supergiant stars are the largest stars - some are bigger than our entire solar system!" },
      { question: "Our galaxy is called the...", options: ["Andromeda", "Milky Way", "Stardust", "Big Galaxy"], correct: 1, explanation: "We live in the Milky Way galaxy with hundreds of billions of stars!" },
    ],
    7: [
      { question: "A nebula is...", options: ["A planet", "A cloud of gas and dust in space", "A type of star", "An asteroid"], correct: 1, explanation: "Nebulae are massive clouds of gas and dust where stars are born!" },
      { question: "Stars are mainly made of...", options: ["Rock and metal", "Hydrogen and helium", "Water and ice", "Carbon and oxygen"], correct: 1, explanation: "Stars are primarily hydrogen and helium, fusing hydrogen into helium for energy!" },
      { question: "A red giant star is...", options: ["Very young", "An old, expanding star", "The smallest type", "A planet"], correct: 1, explanation: "Red giants are aging stars that have expanded hugely as they run low on fuel!" },
      { question: "When a massive star explodes, it's called a...", options: ["Nova", "Supernova", "Black hole", "Comet"], correct: 1, explanation: "A supernova is the spectacular explosion of a massive star at end of life!" },
      { question: "A light-year measures...", options: ["Time", "Distance", "Brightness", "Temperature"], correct: 1, explanation: "A light-year is the distance light travels in one year - about 9.46 trillion km!" },
      { question: "The color of a star tells us its...", options: ["Age only", "Temperature", "Size only", "Distance"], correct: 1, explanation: "Blue stars are hottest, red stars are coolest - color reveals temperature!" },
      { question: "Nuclear fusion in stars combines...", options: ["Oxygen atoms", "Hydrogen into helium", "Iron into gold", "Water molecules"], correct: 1, explanation: "Stars fuse hydrogen nuclei into helium, releasing enormous energy!" },
      { question: "A white dwarf is...", options: ["A type of planet", "The remnant core of a dead star", "A young star", "A galaxy"], correct: 1, explanation: "White dwarfs are the dense, fading remnants of stars like our Sun!" },
    ],
    9: [
      { question: "The Hertzsprung-Russell diagram plots stars by...", options: ["Size and color", "Luminosity and temperature", "Mass and distance", "Age and speed"], correct: 1, explanation: "The H-R diagram shows the relationship between stars' luminosity and temperature!" },
      { question: "A neutron star is formed when...", options: ["Gas clouds collapse", "A massive star's core collapses after supernova", "Two planets collide", "A black hole explodes"], correct: 1, explanation: "Neutron stars form when a supernova crushes the core into incredibly dense matter!" },
      { question: "Stellar nucleosynthesis creates...", options: ["Only hydrogen", "Elements heavier than helium", "Dark matter", "Planets"], correct: 1, explanation: "Stars forge heavier elements through fusion - we are literally made of star stuff!" },
      { question: "The Chandrasekhar limit is approximately...", options: ["1.4 solar masses", "10 solar masses", "100 solar masses", "0.1 solar masses"], correct: 0, explanation: "White dwarfs above 1.4 solar masses collapse further - this is the Chandrasekhar limit!" },
      { question: "A pulsar is a rapidly rotating...", options: ["Planet", "Neutron star emitting beams", "Black hole", "Nebula"], correct: 1, explanation: "Pulsars are spinning neutron stars that emit beams of radiation like a lighthouse!" },
      { question: "Main sequence stars fuse hydrogen in their...", options: ["Atmosphere", "Core", "Surface", "Orbit"], correct: 1, explanation: "The core is where temperatures and pressures are high enough for fusion!" },
      { question: "Type Ia supernovae are used as...", options: ["Fuel sources", "Standard candles for measuring distance", "Navigation tools", "Energy weapons"], correct: 1, explanation: "Type Ia supernovae have consistent brightness, making them distance markers!" },
      { question: "What determines a star's final fate?", options: ["Color", "Initial mass", "Distance from Earth", "Temperature only"], correct: 1, explanation: "A star's mass determines if it becomes a white dwarf, neutron star, or black hole!" },
    ],
  },
  "the-architect": {
    5: [
      { question: "What holds a building up?", options: ["Glue", "A strong structure", "Wishes", "Paint"], correct: 1, explanation: "Buildings need strong structures - like beams and columns - to stand up!" },
      { question: "Bridges help us cross over...", options: ["Mountains only", "Rivers, roads, and valleys", "Clouds", "Nothing"], correct: 1, explanation: "Bridges let us safely cross water, roads, valleys and more!" },
      { question: "What shape is strongest for building?", options: ["Circle", "Triangle", "Square", "Star"], correct: 1, explanation: "Triangles are the strongest shape because they can't be pushed out of shape!" },
      { question: "What do engineers do?", options: ["Cook food", "Design and build things", "Drive buses", "Cut hair"], correct: 1, explanation: "Engineers use science and math to design and build amazing things!" },
      { question: "A lever helps you...", options: ["Swim", "Lift heavy things more easily", "Fly", "Sleep"], correct: 1, explanation: "A lever is a simple machine that helps you lift things with less effort!" },
      { question: "Wheels help us by...", options: ["Making things heavier", "Reducing friction", "Adding weight", "Nothing"], correct: 1, explanation: "Wheels reduce friction, making it much easier to move things!" },
    ],
    7: [
      { question: "Tensile strength measures...", options: ["How hot something gets", "How much pulling force a material can take", "Weight", "Color"], correct: 1, explanation: "Tensile strength is how much stretching or pulling a material can handle!" },
      { question: "A gear system can...", options: ["Only spin", "Change speed and torque", "Fly", "Create energy from nothing"], correct: 1, explanation: "Gears trade speed for torque or vice versa - bigger gear = more force, less speed!" },
      { question: "Hydraulic systems use...", options: ["Air pressure", "Liquid pressure to transmit force", "Magnets", "Springs only"], correct: 1, explanation: "Hydraulics use pressurized fluid to multiply and transmit force!" },
      { question: "The center of gravity is...", options: ["The middle of Earth", "The balance point of an object", "The heaviest part", "The top"], correct: 1, explanation: "The center of gravity is the point where an object balances perfectly!" },
      { question: "Aerodynamic shapes are designed to...", options: ["Look pretty", "Reduce air resistance", "Be heavy", "Make noise"], correct: 1, explanation: "Aerodynamic shapes minimize drag so things move through air more efficiently!" },
      { question: "Steel is an alloy of...", options: ["Copper and tin", "Iron and carbon", "Gold and silver", "Aluminum and zinc"], correct: 1, explanation: "Steel is iron mixed with a small amount of carbon for extra strength!" },
      { question: "Mechanical advantage is...", options: ["A video game power", "The force multiplication of a machine", "A type of engine", "Weight"], correct: 1, explanation: "Mechanical advantage is how much a machine multiplies your input force!" },
      { question: "An arch distributes weight by...", options: ["Absorbing it", "Pushing forces outward and downward", "Floating", "Spinning"], correct: 1, explanation: "Arches transfer loads along their curve to the supports on each side!" },
    ],
    9: [
      { question: "Young's modulus measures...", options: ["Temperature", "Stiffness of a material", "Density", "Conductivity"], correct: 1, explanation: "Young's modulus (E) relates stress to strain - higher E means stiffer material!" },
      { question: "A cantilever beam is supported at...", options: ["Both ends", "One end only", "The middle", "No point"], correct: 1, explanation: "Cantilevers are fixed at one end and free at the other - like a diving board!" },
      { question: "Stress = Force / ...", options: ["Volume", "Area", "Length", "Mass"], correct: 1, explanation: "Stress measures force per unit area (Pascals or N/m²)!" },
      { question: "Fatigue failure occurs when...", options: ["Material is too heavy", "Repeated loading causes cracks over time", "It's too hot", "Wind blows"], correct: 1, explanation: "Fatigue failure happens from cyclic stress causing microscopic cracks to grow!" },
      { question: "A truss structure is strong because...", options: ["It's heavy", "Triangles resist deformation", "It uses glue", "It's painted"], correct: 1, explanation: "Trusses use triangular elements that are inherently rigid under load!" },
      { question: "Resonance in structures can cause...", options: ["Cooling", "Dangerous vibration amplification", "Color change", "Weight loss"], correct: 1, explanation: "Resonance occurs when vibration frequency matches natural frequency, potentially causing collapse!" },
      { question: "The factor of safety is...", options: ["A safety manual", "Ratio of material strength to expected load", "A building code", "A type of bolt"], correct: 1, explanation: "Factor of safety ensures structures can handle more than the expected maximum load!" },
      { question: "Moment of inertia affects...", options: ["Color", "Resistance to rotational acceleration", "Temperature", "Sound"], correct: 1, explanation: "Moment of inertia determines how hard it is to change an object's rotation!" },
    ],
  },
  "dark-matter": {
    5: [
      { question: "What is space made of?", options: ["Nothing", "Mostly empty with some stars and planets", "Water", "Air"], correct: 1, explanation: "Space is mostly empty but contains stars, planets, gas, and invisible dark matter!" },
      { question: "Can we see dark matter?", options: ["Yes, it's black", "No, it's invisible", "Only at night", "Yes, with glasses"], correct: 1, explanation: "Dark matter is invisible - we can only detect it by its gravitational effects!" },
      { question: "What pulls things together in space?", options: ["Magnets", "Gravity", "Ropes", "Wind"], correct: 1, explanation: "Gravity is the force that pulls everything together in the universe!" },
      { question: "The universe is...", options: ["Shrinking", "Expanding", "Staying the same", "Spinning"], correct: 1, explanation: "The universe has been expanding ever since the Big Bang!" },
      { question: "A black hole is...", options: ["A hole in the ground", "A place with super strong gravity", "A dark room", "An empty box"], correct: 1, explanation: "Black holes have gravity so strong that even light can't escape!" },
      { question: "Most of the universe is made of...", options: ["Stars", "Planets", "Dark matter and dark energy", "Water"], correct: 2, explanation: "About 95% of the universe is dark matter and dark energy - we can only see 5%!" },
    ],
    7: [
      { question: "Dark matter was discovered because...", options: ["We saw it", "Galaxies rotate faster than expected", "It glows", "Astronauts found it"], correct: 1, explanation: "Galaxy rotation curves showed extra mass must exist - that's dark matter!" },
      { question: "Dark energy causes the universe to...", options: ["Contract", "Accelerate its expansion", "Stay still", "Spin"], correct: 1, explanation: "Dark energy is a mysterious force making the universe expand faster and faster!" },
      { question: "A gravitational lens bends...", options: ["Sound", "Light from distant objects", "Wind", "Water"], correct: 1, explanation: "Massive objects bend light passing near them - Einstein predicted this!" },
      { question: "Dark matter makes up about ___ of the universe.", options: ["5%", "27%", "68%", "95%"], correct: 1, explanation: "Dark matter is about 27% of the universe, dark energy 68%, normal matter just 5%!" },
      { question: "The Big Bang happened about...", options: ["1 million years ago", "13.8 billion years ago", "1 billion years ago", "100 years ago"], correct: 1, explanation: "The Big Bang occurred approximately 13.8 billion years ago!" },
      { question: "General relativity describes...", options: ["Cooking", "How gravity warps space and time", "Sound waves", "Chemistry"], correct: 1, explanation: "Einstein's general relativity shows gravity as the warping of spacetime!" },
      { question: "The cosmic microwave background is...", options: ["TV static", "Leftover radiation from the Big Bang", "Starlight", "Radio signals"], correct: 1, explanation: "The CMB is the faint afterglow of the Big Bang, filling all of space!" },
      { question: "WIMPs are theoretical...", options: ["Weak people", "Dark matter particles", "Stars", "Planets"], correct: 1, explanation: "WIMPs (Weakly Interacting Massive Particles) are a leading dark matter candidate!" },
    ],
    9: [
      { question: "The cosmological constant was proposed by...", options: ["Newton", "Einstein", "Hawking", "Galileo"], correct: 1, explanation: "Einstein introduced the cosmological constant, now linked to dark energy!" },
      { question: "Gravitational lensing can create...", options: ["Sound", "Multiple images of distant galaxies", "Heat", "Magnetic fields"], correct: 1, explanation: "Strong gravitational lensing can create arcs and multiple images of background objects!" },
      { question: "The Bullet Cluster provides evidence for dark matter because...", options: ["It glows", "Mass distribution doesn't match visible matter", "It's colorful", "It spins fast"], correct: 1, explanation: "In the Bullet Cluster, the gravitational mass is separated from the visible gas!" },
      { question: "Dark energy's equation of state parameter w equals approximately...", options: ["0", "-1", "1", "2"], correct: 1, explanation: "w ≈ -1 for dark energy, consistent with a cosmological constant!" },
      { question: "Hubble's law relates a galaxy's recession velocity to its...", options: ["Mass", "Distance from us", "Color", "Size"], correct: 1, explanation: "Hubble's law: v = H₀d — farther galaxies recede faster!" },
      { question: "The observable universe has a radius of about...", options: ["1 billion light-years", "46 billion light-years", "100 light-years", "1 trillion light-years"], correct: 1, explanation: "The observable universe extends about 46 billion light-years in all directions!" },
      { question: "Baryonic matter is...", options: ["Dark matter", "Ordinary matter made of protons and neutrons", "Energy", "Radiation"], correct: 1, explanation: "Baryonic matter is normal matter - protons, neutrons, and electrons - only 5% of the universe!" },
      { question: "The fate of the universe depends on...", options: ["Earth's rotation", "The balance of dark energy and gravity", "The Moon", "Temperature"], correct: 1, explanation: "Whether the universe expands forever or collapses depends on dark energy vs gravity!" },
    ],
  },
  "nano-swarm": {
    5: [
      { question: "What does 'nano' mean?", options: ["Very big", "Very tiny", "Very loud", "Very fast"], correct: 1, explanation: "Nano means incredibly tiny - a nanometer is a billionth of a meter!" },
      { question: "Robots can be...", options: ["Only human-sized", "Any size, even microscopic", "Only in movies", "Only in space"], correct: 1, explanation: "Robots can be built at any scale, even smaller than a grain of sand!" },
      { question: "What are materials made of?", options: ["Magic", "Tiny particles called atoms", "Colors", "Feelings"], correct: 1, explanation: "Everything is made of atoms - tiny building blocks too small to see!" },
      { question: "Chemistry is the study of...", options: ["Stars", "What things are made of and how they change", "History", "Music"], correct: 1, explanation: "Chemistry studies matter - what it's made of and how it transforms!" },
      { question: "A microscope helps us see...", options: ["Far away things", "Very small things", "In the dark", "Through walls"], correct: 1, explanation: "Microscopes magnify tiny things so we can see details invisible to our eyes!" },
      { question: "Some materials are stronger than others because of...", options: ["Their color", "How their atoms are arranged", "Magic", "Their taste"], correct: 1, explanation: "The arrangement of atoms determines a material's strength and properties!" },
    ],
    7: [
      { question: "Nanotechnology works at the scale of...", options: ["Meters", "1-100 nanometers", "Kilometers", "Centimeters"], correct: 1, explanation: "Nanotechnology operates at 1-100 nanometers - the scale of molecules and atoms!" },
      { question: "Carbon nanotubes are...", options: ["Thick pipes", "Incredibly strong microscopic tubes", "Made of plastic", "Invisible gases"], correct: 1, explanation: "Carbon nanotubes are stronger than steel but incredibly thin - molecular tubes!" },
      { question: "Nanoparticles have unique properties because...", options: ["They're colored", "Their surface area to volume ratio is huge", "They're magnetic", "They glow"], correct: 1, explanation: "At nanoscale, the ratio of surface atoms is so high that materials behave differently!" },
      { question: "Graphene is...", options: ["A type of paint", "A single layer of carbon atoms", "A mineral", "A metal alloy"], correct: 1, explanation: "Graphene is a one-atom-thick sheet of carbon - incredibly strong and conductive!" },
      { question: "Nanomedicine could...", options: ["Replace doctors entirely", "Deliver drugs directly to sick cells", "Make people immortal", "Cure all diseases instantly"], correct: 1, explanation: "Nanoparticles could target specific cells, delivering medicine exactly where needed!" },
      { question: "Self-assembly in nanotechnology means...", options: ["Robots build themselves", "Molecules naturally arrange into structures", "Nothing works", "Things fall apart"], correct: 1, explanation: "Some nanomaterials can self-assemble into organized structures without external direction!" },
      { question: "The scanning tunneling microscope can...", options: ["See planets", "Image individual atoms", "Cook food", "Make sounds"], correct: 1, explanation: "The STM can actually see and move individual atoms on a surface!" },
      { question: "Buckminsterfullerene (C60) is shaped like a...", options: ["Cube", "Soccer ball", "Pyramid", "Cylinder"], correct: 1, explanation: "C60 (buckyball) has 60 carbon atoms arranged in a sphere like a soccer ball!" },
    ],
    9: [
      { question: "Quantum dots exhibit...", options: ["No special properties", "Size-dependent fluorescence", "Magnetism only", "Radioactivity"], correct: 1, explanation: "Quantum dots emit different colors of light depending on their size!" },
      { question: "The grey goo scenario describes...", options: ["Pollution", "Self-replicating nanobots consuming all matter", "A paint color", "A chemical reaction"], correct: 1, explanation: "The grey goo hypothesis is a theoretical scenario of uncontrolled nanobot replication!" },
      { question: "AFM (Atomic Force Microscopy) measures...", options: ["Temperature", "Surface forces at atomic resolution", "Sound", "Light intensity"], correct: 1, explanation: "AFM uses a tiny probe tip to map surface forces and topography at atomic scale!" },
      { question: "Metamaterials can...", options: ["Only exist in theory", "Exhibit properties not found in nature", "Be seen by eye", "Only work in space"], correct: 1, explanation: "Metamaterials have engineered structures that create unusual properties like negative refraction!" },
      { question: "Bottom-up nanofabrication builds from...", options: ["Large to small", "Individual atoms/molecules up", "Top of a structure down", "Outside in"], correct: 1, explanation: "Bottom-up approaches assemble nanostructures from individual atoms or molecules!" },
      { question: "MEMS stands for...", options: ["Mega Electronic Systems", "Micro-Electro-Mechanical Systems", "Metal Element Structures", "Mini Engine Motors"], correct: 1, explanation: "MEMS are tiny mechanical devices integrated with electronics at microscale!" },
      { question: "Surface plasmon resonance in nanoparticles causes...", options: ["Melting", "Enhanced light absorption at specific wavelengths", "Evaporation", "Nothing"], correct: 1, explanation: "Metal nanoparticles exhibit SPR where electrons oscillate with light at resonant frequencies!" },
      { question: "Molecular motors are inspired by...", options: ["Cars", "Biological motor proteins like kinesin", "Rockets", "Wind turbines"], correct: 1, explanation: "Synthetic molecular motors mimic biological machines like kinesin that walk along microtubules!" },
    ],
  },
  "quantum-computer": {
    5: [
      { question: "A computer stores information as...", options: ["Letters", "Ones and zeros", "Colors", "Sounds"], correct: 1, explanation: "Regular computers use bits - ones and zeros - to store all information!" },
      { question: "What makes computers so useful?", options: ["They're pretty", "They can calculate very fast", "They're heavy", "They glow"], correct: 1, explanation: "Computers can do billions of calculations per second!" },
      { question: "Energy can be...", options: ["Created from nothing", "Changed from one form to another", "Destroyed easily", "Only heat"], correct: 1, explanation: "Energy can't be created or destroyed, only transformed from one type to another!" },
      { question: "Atoms are made of...", options: ["Just electrons", "Protons, neutrons, and electrons", "Water", "Light"], correct: 1, explanation: "Atoms have protons and neutrons in the center, with electrons orbiting around!" },
      { question: "Light travels...", options: ["Slowly", "Faster than anything else", "Only downward", "Only through glass"], correct: 1, explanation: "Light is the fastest thing in the universe - nothing travels faster!" },
      { question: "A code is...", options: ["Always secret", "A set of instructions", "A type of food", "A game"], correct: 1, explanation: "Computer code is a set of instructions telling the computer what to do!" },
    ],
    7: [
      { question: "A quantum computer uses...", options: ["Regular bits", "Qubits that can be 0, 1, or both", "Paper", "Magnets only"], correct: 1, explanation: "Qubits can exist in superposition - being 0 and 1 simultaneously!" },
      { question: "Superposition means a qubit can be...", options: ["Only 0", "Only 1", "0 and 1 at the same time", "Neither"], correct: 2, explanation: "Superposition allows qubits to be in multiple states simultaneously!" },
      { question: "Entanglement links two particles so that...", options: ["They glow", "Measuring one instantly affects the other", "They merge", "Nothing happens"], correct: 1, explanation: "Entangled particles are connected - measuring one instantly determines the other's state!" },
      { question: "Quantum computers are best at...", options: ["Word processing", "Solving complex problems with many possibilities", "Playing music", "Drawing pictures"], correct: 1, explanation: "Quantum computers excel at problems involving many variables and combinations!" },
      { question: "Quantum computers need to be very...", options: ["Hot", "Cold (near absolute zero)", "Large", "Loud"], correct: 1, explanation: "Most quantum computers operate near absolute zero to reduce interference!" },
      { question: "Binary code uses base...", options: ["10", "2", "16", "8"], correct: 1, explanation: "Binary is base-2, using only digits 0 and 1!" },
      { question: "Quantum interference helps...", options: ["Make noise", "Amplify correct answers and cancel wrong ones", "Break computers", "Create heat"], correct: 1, explanation: "Quantum algorithms use interference to boost correct solutions and suppress wrong ones!" },
      { question: "A quantum gate is similar to...", options: ["A fence gate", "A logic operation on qubits", "A door", "A wall"], correct: 1, explanation: "Quantum gates manipulate qubits, like how logic gates process regular bits!" },
    ],
    9: [
      { question: "Shor's algorithm can...", options: ["Sort files", "Factor large numbers exponentially faster", "Draw graphics", "Compress video"], correct: 1, explanation: "Shor's algorithm could break RSA encryption by efficiently factoring large numbers!" },
      { question: "Quantum decoherence is...", options: ["A music term", "Loss of quantum properties from environmental interaction", "A dance move", "A type of code"], correct: 1, explanation: "Decoherence occurs when qubits interact with their environment, losing quantum behavior!" },
      { question: "Grover's algorithm provides...", options: ["No speedup", "Quadratic speedup for unstructured search", "Exponential speedup for everything", "Slower results"], correct: 1, explanation: "Grover's algorithm searches unsorted databases in √N steps instead of N!" },
      { question: "Quantum error correction requires...", options: ["No extra qubits", "Many physical qubits per logical qubit", "Just software", "Rebooting"], correct: 1, explanation: "Quantum error correction uses redundant physical qubits to protect logical qubits!" },
      { question: "The no-cloning theorem states that...", options: ["Qubits can be copied freely", "An unknown quantum state cannot be perfectly copied", "Quantum computers can't exist", "Entanglement is impossible"], correct: 1, explanation: "You cannot create an identical copy of an arbitrary unknown quantum state!" },
      { question: "Quantum supremacy means...", options: ["Quantum rules everything", "A quantum computer solves a problem no classical computer practically can", "Quantum physics is the best", "Nothing"], correct: 1, explanation: "Quantum supremacy is when a quantum computer outperforms any classical computer on a task!" },
      { question: "A Bloch sphere represents...", options: ["Earth", "The state of a single qubit", "An atom", "A photon"], correct: 1, explanation: "The Bloch sphere is a geometric representation of all possible qubit states!" },
      { question: "Quantum key distribution (QKD) enables...", options: ["Faster internet", "Theoretically unbreakable encryption", "Free wifi", "Bigger files"], correct: 1, explanation: "QKD uses quantum mechanics principles to create provably secure communication!" },
    ],
  },
  "the-kraken": {
    5: [
      { question: "What lives in the ocean?", options: ["Only fish", "Many types of animals and plants", "Nothing", "Just whales"], correct: 1, explanation: "The ocean is home to fish, whales, coral, jellyfish, plants, and millions of other species!" },
      { question: "Why is the ocean salty?", options: ["Someone added salt", "Minerals wash in from rivers and rocks", "Fish make it salty", "Rain is salty"], correct: 1, explanation: "Rivers carry dissolved minerals from rocks into the ocean over millions of years!" },
      { question: "What is coral made of?", options: ["Rocks", "Tiny living animals", "Plants", "Sand"], correct: 1, explanation: "Coral reefs are built by tiny animals called coral polyps!" },
      { question: "The deepest part of the ocean is called...", options: ["The beach", "The trench", "The surface", "The shore"], correct: 1, explanation: "Ocean trenches are the deepest parts, like the Mariana Trench at nearly 11 km deep!" },
      { question: "Whales breathe...", options: ["Water", "Air", "Salt", "Sand"], correct: 1, explanation: "Whales are mammals and must come to the surface to breathe air!" },
      { question: "What color does water absorb first?", options: ["Blue", "Green", "Red", "White"], correct: 2, explanation: "Red light is absorbed first in water, which is why the deep ocean looks blue!" },
    ],
    7: [
      { question: "Ocean pressure increases with...", options: ["Temperature", "Depth", "Saltiness", "Waves"], correct: 1, explanation: "For every 10 meters of depth, pressure increases by about 1 atmosphere!" },
      { question: "Bioluminescence is...", options: ["Ocean pollution", "Living things making their own light", "Sunlight underwater", "Reflected moonlight"], correct: 1, explanation: "Many deep-sea creatures produce their own light through chemical reactions!" },
      { question: "Ocean currents are driven by...", options: ["Fish swimming", "Wind, temperature, and salinity differences", "The Moon only", "Rocks"], correct: 1, explanation: "Currents are driven by wind, thermohaline circulation (temperature and salt), and Earth's rotation!" },
      { question: "The photic zone is where...", options: ["No light reaches", "Sunlight penetrates", "Fish cannot survive", "Water freezes"], correct: 1, explanation: "The photic zone (top ~200m) gets enough sunlight for photosynthesis!" },
      { question: "Coral bleaching happens when...", options: ["Coral gets painted", "Water gets too warm and algae leave", "Fish eat the coral", "Coral dies of old age"], correct: 1, explanation: "Warm water stresses coral, causing them to expel their symbiotic algae and turn white!" },
      { question: "A food web in the ocean starts with...", options: ["Sharks", "Phytoplankton", "Whales", "Dolphins"], correct: 1, explanation: "Phytoplankton are tiny photosynthesizers that form the base of ocean food webs!" },
    ],
    9: [
      { question: "The thermohaline circulation is driven by...", options: ["Wind only", "Density differences from temperature and salinity", "Tidal forces", "Earth's magnetic field"], correct: 1, explanation: "Cold, salty water is denser and sinks, driving global ocean conveyor belt circulation!" },
      { question: "Ocean acidification is caused by...", options: ["Volcanic eruptions", "Absorption of excess CO2 from atmosphere", "Too many fish", "Salt accumulation"], correct: 1, explanation: "CO2 dissolves in seawater forming carbonic acid, lowering pH and threatening marine life!" },
      { question: "Hydrothermal vents support life through...", options: ["Sunlight", "Chemosynthesis", "Photosynthesis", "Imported food"], correct: 1, explanation: "Organisms at vents use chemosynthesis, converting chemicals from the vents into energy!" },
      { question: "The abyssal zone extends from...", options: ["0-200m", "200-1000m", "4000-6000m", "Surface to seafloor"], correct: 2, explanation: "The abyssal zone (4000-6000m) is permanently dark, cold, and under extreme pressure!" },
      { question: "Upwelling brings...", options: ["Warm water down", "Cold, nutrient-rich water to the surface", "Sand to the surface", "Fish to shore"], correct: 1, explanation: "Upwelling brings deep, nutrient-rich water up, supporting productive ecosystems!" },
      { question: "Sound travels in water approximately...", options: ["Slower than in air", "At 1500 m/s, faster than in air", "At the speed of light", "It cannot travel in water"], correct: 1, explanation: "Sound travels about 1500 m/s in water compared to 343 m/s in air!" },
    ],
  },
  "magma-titan": {
    5: [
      { question: "What is inside a volcano?", options: ["Water", "Hot melted rock called magma", "Cold air", "Sand"], correct: 1, explanation: "Volcanoes contain hot melted rock called magma deep inside!" },
      { question: "What happens when a volcano erupts?", options: ["It rains", "Lava and ash come out", "It snows", "Nothing"], correct: 1, explanation: "During an eruption, hot lava, ash, and gases burst from the volcano!" },
      { question: "Rocks can be...", options: ["Only hard", "Soft, hard, or crumbly", "Only smooth", "Always the same"], correct: 1, explanation: "Rocks come in many forms - some are hard like granite, others are soft like chalk!" },
      { question: "The Earth is made of...", options: ["Only water", "Layers of rock and metal", "Just soil", "Air inside"], correct: 1, explanation: "Earth has layers: the crust, mantle, outer core, and inner core!" },
      { question: "Lava is...", options: ["Cold water", "Very hot melted rock on the surface", "Mud", "Paint"], correct: 1, explanation: "Lava is magma that has reached the Earth's surface - it can be over 1000 degrees C!" },
      { question: "Volcanoes are found...", options: ["Only in movies", "In many places around the world", "Only underwater", "Only on other planets"], correct: 1, explanation: "There are volcanoes on every continent and under the ocean too!" },
    ],
    7: [
      { question: "The three types of rocks are...", options: ["Big, medium, small", "Igneous, sedimentary, metamorphic", "Hard, soft, medium", "Red, gray, black"], correct: 1, explanation: "Rocks are classified as igneous (from magma), sedimentary (layered), or metamorphic (changed by heat/pressure)!" },
      { question: "Magma becomes lava when it...", options: ["Cools down", "Reaches the surface", "Goes deeper", "Mixes with water"], correct: 1, explanation: "Magma is underground - once it erupts onto the surface, we call it lava!" },
      { question: "Obsidian forms when lava...", options: ["Heats up more", "Cools very quickly", "Stays underground", "Mixes with sand"], correct: 1, explanation: "Obsidian is volcanic glass formed when lava cools so fast that crystals can't form!" },
      { question: "A stratovolcano is known for...", options: ["Gentle eruptions", "Explosive eruptions with layers of ash and lava", "Never erupting", "Being underwater only"], correct: 1, explanation: "Stratovolcanoes (like Mt. Fuji) build steep cones from alternating explosive eruptions!" },
      { question: "Geothermal energy comes from...", options: ["The Sun", "Heat inside the Earth", "Wind", "Ocean waves"], correct: 1, explanation: "Geothermal energy harnesses the natural heat from Earth's interior!" },
      { question: "The rock cycle describes how rocks...", options: ["Stay the same forever", "Change from one type to another over time", "Only form once", "Only exist underground"], correct: 1, explanation: "The rock cycle shows how rocks continuously transform between igneous, sedimentary, and metamorphic!" },
    ],
    9: [
      { question: "Pyroclastic flows are dangerous because they...", options: ["Are slow", "Move at hundreds of km/h with extreme heat", "Only happen at night", "Are just steam"], correct: 1, explanation: "Pyroclastic flows are avalanches of hot gas, ash, and rock traveling at 100-700 km/h at 700+ degrees C!" },
      { question: "Viscosity of magma depends on...", options: ["Color only", "Silica content, temperature, and dissolved gases", "Time of day", "Moon phase"], correct: 1, explanation: "High silica content increases viscosity, making magma thicker and eruptions more explosive!" },
      { question: "A caldera forms when...", options: ["A volcano grows taller", "A volcano's summit collapses after a massive eruption", "Rain erodes the peak", "Lava builds up slowly"], correct: 1, explanation: "Calderas are large depressions formed when a magma chamber empties and the ground collapses!" },
      { question: "Bowen's reaction series describes...", options: ["Chemical reactions", "The order minerals crystallize from cooling magma", "Volcanic explosions", "Earthquake prediction"], correct: 1, explanation: "Bowen's series shows which minerals form first as magma cools (olivine first, quartz last)!" },
      { question: "Volcanic Explosivity Index (VEI) measures...", options: ["Lava temperature", "The size and explosiveness of eruptions on a 0-8 scale", "Earthquake strength", "Ash color"], correct: 1, explanation: "VEI ranges from 0 (gentle) to 8 (mega-colossal), each step being 10x more explosive!" },
      { question: "Magmatic differentiation occurs when...", options: ["Magma cools uniformly", "Minerals crystallize and settle, changing magma composition", "Lava evaporates", "Rocks melt completely"], correct: 1, explanation: "As minerals crystallize at different temperatures, the remaining magma's composition changes!" },
    ],
  },
  "frost-wyrm": {
    5: [
      { question: "What is ice made of?", options: ["Milk", "Frozen water", "Sugar", "Salt"], correct: 1, explanation: "Ice is simply water that has frozen solid at 0 degrees Celsius!" },
      { question: "Why is it cold at the North Pole?", options: ["No Sun at all", "Less direct sunlight reaches there", "Too much water", "Too many clouds"], correct: 1, explanation: "The poles get less direct sunlight because of Earth's tilt, making them very cold!" },
      { question: "Penguins live in...", options: ["The jungle", "Cold places near the South Pole", "The desert", "Trees"], correct: 1, explanation: "Penguins live in Antarctica and other cold southern regions!" },
      { question: "Snow is made of...", options: ["Cotton", "Tiny ice crystals", "White sand", "Flour"], correct: 1, explanation: "Snowflakes are beautiful ice crystals that form in clouds!" },
      { question: "What happens when ice melts?", options: ["It disappears", "It turns into water", "It gets bigger", "Nothing"], correct: 1, explanation: "When ice melts, it changes from a solid back into liquid water!" },
      { question: "Polar bears have thick fur to...", options: ["Look fluffy", "Stay warm in the cold", "Swim faster", "Hide from penguins"], correct: 1, explanation: "Polar bears have thick fur and fat to insulate them from the extreme Arctic cold!" },
    ],
    7: [
      { question: "Glaciers are...", options: ["Lakes", "Large masses of moving ice", "Clouds", "Mountains"], correct: 1, explanation: "Glaciers are massive rivers of ice that slowly flow under their own weight!" },
      { question: "The greenhouse effect causes...", options: ["Plants to grow", "Earth's atmosphere to trap heat", "Greenhouse farming", "Rain"], correct: 1, explanation: "Greenhouse gases trap heat in the atmosphere, warming the planet!" },
      { question: "Permafrost is...", options: ["A type of frost", "Permanently frozen ground", "A cold wind", "Frozen rain"], correct: 1, explanation: "Permafrost is soil that remains frozen for at least two consecutive years!" },
      { question: "Albedo measures how much...", options: ["Heat something makes", "Light a surface reflects", "Water evaporates", "Snow falls"], correct: 1, explanation: "Albedo is the fraction of sunlight reflected - ice has high albedo, reflecting most light!" },
      { question: "Sea ice differs from icebergs because...", options: ["They're the same", "Sea ice forms from ocean water, icebergs from glaciers", "Sea ice is warmer", "Icebergs are smaller"], correct: 1, explanation: "Sea ice freezes directly from seawater, while icebergs break off from land glaciers!" },
      { question: "Climate change is causing...", options: ["More ice to form", "Polar ice caps to melt", "Oceans to freeze", "Nothing to change"], correct: 1, explanation: "Rising global temperatures are causing ice sheets and glaciers to melt at accelerating rates!" },
    ],
    9: [
      { question: "Milankovitch cycles affect climate through...", options: ["Ocean currents", "Changes in Earth's orbital parameters", "Volcanic eruptions", "Solar flares"], correct: 1, explanation: "Milankovitch cycles describe how variations in Earth's orbit affect solar energy distribution and drive ice ages!" },
      { question: "The ice-albedo feedback is a...", options: ["Negative feedback", "Positive feedback that amplifies warming", "Neutral process", "Cooling mechanism"], correct: 1, explanation: "As ice melts, darker surfaces absorb more heat, causing more melting - a positive feedback loop!" },
      { question: "Isotope analysis of ice cores reveals...", options: ["Nothing useful", "Past atmospheric composition and temperature", "Future weather", "Mineral content only"], correct: 1, explanation: "Oxygen isotope ratios in ice cores tell us about past temperatures and atmospheric CO2 levels!" },
      { question: "Thermohaline circulation could shut down if...", options: ["Wind stops", "Fresh meltwater disrupts density-driven currents", "The Moon moves", "Fish migrate"], correct: 1, explanation: "Massive freshwater input from melting ice could weaken the density-driven ocean conveyor belt!" },
      { question: "At absolute zero (0 Kelvin)...", options: ["Water boils", "All molecular motion theoretically stops", "Ice melts", "Gases expand"], correct: 1, explanation: "Absolute zero (-273.15 degrees C) is the theoretical point where all thermal motion ceases!" },
      { question: "Clathrates are...", options: ["Ice formations", "Methane trapped in ice crystal structures", "Snow types", "Frozen CO2"], correct: 1, explanation: "Methane clathrates are methane molecules trapped in ice, a potential climate time bomb if released!" },
    ],
  },
  "jungle-hydra": {
    5: [
      { question: "What do plants need to grow?", options: ["Just water", "Sunlight, water, and soil", "Only darkness", "Just air"], correct: 1, explanation: "Plants need sunlight for energy, water, and nutrients from soil to grow!" },
      { question: "Why are rainforests important?", options: ["They're not", "They make oxygen and are home to many animals", "They're just trees", "They're only in movies"], correct: 1, explanation: "Rainforests produce oxygen, absorb CO2, and house more than half of Earth's species!" },
      { question: "Insects are important because they...", options: ["Are just pests", "Pollinate flowers and help plants grow", "Do nothing useful", "Only bite people"], correct: 1, explanation: "Insects pollinate plants, decompose dead matter, and are food for many animals!" },
      { question: "A food chain shows...", options: ["A recipe", "What eats what in nature", "A shopping list", "A menu"], correct: 1, explanation: "Food chains show the flow of energy from plants to herbivores to predators!" },
      { question: "Trees make oxygen by...", options: ["Breathing", "Using sunlight in photosynthesis", "Shaking their leaves", "Being tall"], correct: 1, explanation: "Trees use photosynthesis to convert CO2 and water into sugar and oxygen!" },
      { question: "Monkeys live in...", options: ["The ocean", "Trees in warm forests", "Underground", "The sky"], correct: 1, explanation: "Many monkeys are arboreal, living in the canopy of tropical forests!" },
    ],
    7: [
      { question: "Biodiversity means...", options: ["Only big animals", "The variety of all living things in an area", "One type of plant", "Rocks and minerals"], correct: 1, explanation: "Biodiversity is the variety of life - species diversity, genetic diversity, and ecosystem diversity!" },
      { question: "Photosynthesis converts...", options: ["Oxygen to CO2", "CO2 and water into glucose and oxygen", "Sugar into water", "Light into sound"], correct: 1, explanation: "6CO2 + 6H2O + light energy -> C6H12O6 + 6O2 - plants make food from sunlight!" },
      { question: "A symbiotic relationship is when two species...", options: ["Fight always", "Live closely together, often benefiting each other", "Never meet", "Are identical"], correct: 1, explanation: "Symbiosis includes mutualism (both benefit), commensalism (one benefits), and parasitism (one harmed)!" },
      { question: "Decomposers are important because they...", options: ["Create waste", "Break down dead material and recycle nutrients", "Eat everything", "Do nothing"], correct: 1, explanation: "Decomposers like fungi and bacteria break down dead organisms, returning nutrients to the soil!" },
      { question: "The canopy layer of a rainforest...", options: ["Is at ground level", "Is the main layer of treetops blocking most sunlight", "Has no life", "Is underground"], correct: 1, explanation: "The canopy is the dense layer of treetops where most rainforest life exists!" },
      { question: "Adaptation helps organisms...", options: ["Look pretty", "Survive in their specific environment", "Grow bigger only", "Change species"], correct: 1, explanation: "Adaptations are traits that help organisms survive and reproduce in their habitat!" },
    ],
    9: [
      { question: "Trophic levels represent...", options: ["Height of trees", "Positions in a food chain based on energy transfer", "Soil layers", "Temperature zones"], correct: 1, explanation: "Each trophic level transfers about 10% of energy to the next - producers, primary consumers, secondary consumers, etc." },
      { question: "Keystone species are important because...", options: ["They're the biggest", "Their removal causes major ecosystem changes", "They produce the most offspring", "They live the longest"], correct: 1, explanation: "Keystone species have a disproportionately large effect on their ecosystem relative to their abundance!" },
      { question: "Ecological succession describes...", options: ["Species extinction", "How ecosystems change over time after disturbance", "Animal migration", "Plant growth only"], correct: 1, explanation: "Succession is the process of ecosystem recovery and development, from pioneer species to climax community!" },
      { question: "Epiphytes are plants that...", options: ["Grow in water", "Grow on other plants without parasitizing them", "Are always toxic", "Only grow underground"], correct: 1, explanation: "Epiphytes like orchids and bromeliads grow on tree branches for light access without harming the host!" },
      { question: "The 10% rule in ecology states that...", options: ["10% of species go extinct", "Only about 10% of energy transfers between trophic levels", "10% of rainforests remain", "Plants use 10% of sunlight"], correct: 1, explanation: "Only about 10% of energy at each trophic level is passed to the next - the rest is lost as heat!" },
      { question: "Mycorrhizal networks allow...", options: ["Animals to communicate", "Fungi and plant roots to exchange nutrients", "Trees to move", "Water to flow upward"], correct: 1, explanation: "Mycorrhizal fungi form underground networks connecting tree roots, sharing nutrients and information!" },
    ],
  },
  "cosmic-entity": {
    5: [
      { question: "Astronauts live in...", options: ["Airplanes", "A space station", "On the Moon", "In a submarine"], correct: 1, explanation: "Astronauts live and work on the International Space Station orbiting Earth!" },
      { question: "In space, things...", options: ["Fall down", "Float because there's less gravity effect", "Get heavier", "Stop moving"], correct: 1, explanation: "In orbit, astronauts experience microgravity, making them float!" },
      { question: "Stars are...", options: ["Stickers in the sky", "Giant balls of hot gas very far away", "Holes in space", "Tiny lights"], correct: 1, explanation: "Stars are enormous balls of hydrogen and helium undergoing nuclear fusion!" },
      { question: "The Sun is...", options: ["A planet", "A star", "The Moon", "A comet"], correct: 1, explanation: "Our Sun is a medium-sized star that provides Earth with light and heat!" },
      { question: "Space suits protect astronauts from...", options: ["Rain", "The vacuum of space and extreme temperatures", "Aliens", "Loud noises"], correct: 1, explanation: "Space suits provide oxygen, pressure, and temperature control in the harsh space environment!" },
      { question: "Rockets need fuel to...", options: ["Look cool", "Push against something to move forward", "Stay on the ground", "Make noise"], correct: 1, explanation: "Rockets burn fuel and push exhaust backwards, which pushes the rocket forward (Newton's 3rd Law)!" },
    ],
    7: [
      { question: "The International Space Station orbits Earth...", options: ["Once a year", "About every 90 minutes", "Once a month", "It doesn't orbit"], correct: 1, explanation: "The ISS orbits Earth every ~90 minutes at about 400 km altitude, traveling at 28,000 km/h!" },
      { question: "Microgravity affects the human body by...", options: ["Making you stronger", "Causing muscle and bone loss", "Having no effect", "Making you taller permanently"], correct: 1, explanation: "Without gravity loading, astronauts lose muscle mass and bone density - they exercise 2 hours daily!" },
      { question: "A light-year is...", options: ["A unit of time", "The distance light travels in one year", "A type of star", "A planet's age"], correct: 1, explanation: "One light-year is about 9.46 trillion kilometers - the distance light covers in a year!" },
      { question: "Solar panels on the ISS convert...", options: ["Heat to sound", "Sunlight to electricity", "Water to fuel", "Air to oxygen"], correct: 1, explanation: "The ISS uses large solar arrays to convert sunlight into electrical power!" },
      { question: "Cosmic radiation in space is...", options: ["Harmless", "High-energy particles dangerous to astronauts", "Only visible light", "Sound waves"], correct: 1, explanation: "Cosmic radiation consists of high-energy particles that can damage DNA and increase cancer risk!" },
      { question: "Newton's Third Law explains why rockets work because...", options: ["They're light", "Every action has an equal and opposite reaction", "They use wheels", "Gravity pushes them"], correct: 1, explanation: "Exhaust pushes down (action), rocket goes up (reaction) - Newton's Third Law in action!" },
    ],
    9: [
      { question: "The Tsiolkovsky rocket equation relates...", options: ["Fuel color to speed", "Change in velocity to mass ratio and exhaust velocity", "Orbit shape to time", "Temperature to pressure"], correct: 1, explanation: "Delta-v = Ve * ln(m0/mf) - it shows how much velocity change depends on fuel mass and exhaust speed!" },
      { question: "Lagrange points are locations where...", options: ["Stars form", "Gravitational forces of two bodies create stable equilibrium", "Black holes exist", "Light stops"], correct: 1, explanation: "Lagrange points are positions where gravitational forces balance, allowing objects to orbit in sync!" },
      { question: "Space debris is dangerous because...", options: ["It's heavy", "Even small pieces travel at orbital velocities (km/s)", "It blocks sunlight", "It's radioactive"], correct: 1, explanation: "At orbital speeds (~7.8 km/s), even a paint fleck can damage spacecraft!" },
      { question: "The Oberth effect states that...", options: ["Fuel burns hotter in space", "A rocket burn is more efficient at higher speeds", "Orbits are always circular", "Gravity doesn't exist in space"], correct: 1, explanation: "Burning fuel when moving fast (near periapsis) provides more orbital energy per unit of fuel!" },
      { question: "Specific impulse (Isp) measures...", options: ["Rocket weight", "Engine efficiency - thrust per unit fuel consumed per second", "Fuel temperature", "Orbit height"], correct: 1, explanation: "Isp is measured in seconds and indicates how efficiently an engine uses propellant!" },
      { question: "Hohmann transfer orbits are...", options: ["Impossible", "Fuel-efficient elliptical paths between two circular orbits", "Straight lines", "Always the fastest route"], correct: 1, explanation: "Hohmann transfers use two burns to move between orbits - fuel-efficient but not the fastest method!" },
    ],
  },
};

function getBossQuestions(bossId: string, yearLevel: number, mutationLevel: number = 0): BossQ[] {
  const bossQs = BOSS_QUESTIONS_BY_YEAR[bossId];
  if (!bossQs) return [];

  let effectiveYear = yearLevel;
  if (mutationLevel === 1) {
    effectiveYear = Math.min(yearLevel + 2, 9);
  } else if (mutationLevel >= 2) {
    effectiveYear = 9;
  }

  let baseQuestions: BossQ[];
  if (bossQs[effectiveYear]) baseQuestions = bossQs[effectiveYear];
  else if (effectiveYear <= 6) baseQuestions = bossQs[5] || bossQs[7] || [];
  else if (effectiveYear >= 8) baseQuestions = bossQs[9] || bossQs[7] || [];
  else baseQuestions = bossQs[7] || [];

  if (mutationLevel > 0) {
    const allTierQuestions: BossQ[] = [];
    for (const tier of [5, 7, 9]) {
      if (bossQs[tier]) allTierQuestions.push(...bossQs[tier]);
    }
    const extraQuestions = allTierQuestions.filter(q => !baseQuestions.includes(q));
    const shuffledExtra = extraQuestions.sort(() => Math.random() - 0.5);
    const extraCount = mutationLevel === 1 ? 4 : 8;
    const combined = [...baseQuestions, ...shuffledExtra.slice(0, extraCount)];
    return combined
      .sort(() => Math.random() - 0.5)
      .map(q => {
        const correctAnswer = q.options[q.correct];
        const shuffledOptions = [...q.options].sort(() => Math.random() - 0.5);
        const newCorrectIndex = shuffledOptions.indexOf(correctAnswer);
        return { ...q, options: shuffledOptions, correct: newCorrectIndex };
      });
  }

  return [...baseQuestions]
    .sort(() => Math.random() - 0.5)
    .map(q => {
      const correctAnswer = q.options[q.correct];
      const shuffledOptions = [...q.options].sort(() => Math.random() - 0.5);
      const newCorrectIndex = shuffledOptions.indexOf(correctAnswer);
      return { ...q, options: shuffledOptions, correct: newCorrectIndex };
    });
}

function getBossForm(boss: BossBattle, defeatCount: number): { name: string; title: string; description: string; icon: string; gradient: string; phases: number; difficulty: string; reward: string; badgeId: string; mutationLevel: number } {
  if (defeatCount === 0 || boss.mutations.length === 0) {
    return { name: boss.name, title: boss.title, description: boss.description, icon: boss.icon, gradient: boss.gradient, phases: boss.phases, difficulty: boss.difficulty, reward: boss.reward, badgeId: boss.badgeId, mutationLevel: 0 };
  }
  if (defeatCount > boss.mutations.length) {
    const lastMut = boss.mutations[boss.mutations.length - 1];
    return { name: boss.name, title: "Conquered!", description: `You have completely mastered ${boss.name}! All ${boss.mutations.length + 1} forms defeated. You are a true science champion!`, icon: lastMut.icon, gradient: lastMut.gradient, phases: lastMut.phases, difficulty: "Mastered", reward: lastMut.reward, badgeId: lastMut.badgeId, mutationLevel: boss.mutations.length };
  }
  const mutIdx = defeatCount - 1;
  const mut = boss.mutations[mutIdx];
  return { name: mut.name, title: mut.title, description: mut.description, icon: mut.icon, gradient: mut.gradient, phases: mut.phases, difficulty: mut.difficulty, reward: mut.reward, badgeId: mut.badgeId, mutationLevel: mutIdx + 1 };
}

function BossFight({ boss, bossForm, onComplete, onBack, yearLevel = 7, isReplay = false, hasBossInsight = false, hasLuckyAnswer = false, hasScienceScanner = false }: { boss: BossBattle; bossForm: ReturnType<typeof getBossForm>; onComplete: (won: boolean) => void; onBack: () => void; yearLevel?: number; isReplay?: boolean; hasBossInsight?: boolean; hasLuckyAnswer?: boolean; hasScienceScanner?: boolean }) {
  const questionsRef = useRef<BossQ[] | null>(null);
  if (!questionsRef.current) {
    const allQuestions = getBossQuestions(boss.id, yearLevel, bossForm.mutationLevel);
    const questionCount = Math.min(allQuestions.length, bossForm.phases + 3);
    questionsRef.current = allQuestions.slice(0, questionCount);
  }
  const questions = questionsRef.current;

  const [phase, setPhase] = useState(0);
  const [bossHP, setBossHP] = useState(100);
  const [playerHP, setPlayerHP] = useState(100);
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [lockedQuestion, setLockedQuestion] = useState<BossQ | null>(null);
  const [insightUsed, setInsightUsed] = useState(false);
  const [eliminatedOptions, setEliminatedOptions] = useState<number[]>([]);

  const timerMax = bossForm.mutationLevel === 0 ? 0 : bossForm.mutationLevel === 1 ? 20 : 12;
  const [timer, setTimer] = useState(timerMax);
  const selectedRef = useRef(selected);
  selectedRef.current = selected;
  const gameOverRef = useRef(gameOver);
  gameOverRef.current = gameOver;

  useEffect(() => {
    if (timerMax <= 0 || selected !== null || gameOver) return;
    setTimer(timerMax);
    const interval = setInterval(() => {
      if (selectedRef.current !== null || gameOverRef.current) {
        clearInterval(interval);
        return;
      }
      setTimer(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [currentQ, timerMax, selected, gameOver]);

  const timerFiredRef = useRef(false);
  useEffect(() => {
    timerFiredRef.current = false;
  }, [currentQ]);

  useEffect(() => {
    if (timerMax > 0 && timer === 0 && selected === null && !gameOver && !timerFiredRef.current) {
      timerFiredRef.current = true;
      const currentQuestion = questions[currentQ];
      const wrongIndices = currentQuestion.options.map((_, i) => i).filter(i => i !== currentQuestion.correct);
      const randomWrong = wrongIndices[Math.floor(Math.random() * wrongIndices.length)];
      handleAnswer(randomWrong);
    }
  }, [timer]);

  useEffect(() => {
    if (hasLuckyAnswer && selected === null && currentQ < questions.length) {
      const currentQuestion = questions[currentQ];
      const wrongIndices = currentQuestion.options.map((_, i) => i).filter(i => i !== currentQuestion.correct);
      const randomWrong = wrongIndices[Math.floor(Math.random() * wrongIndices.length)];
      setEliminatedOptions(prev => prev.length === 0 || prev.every(e => e !== randomWrong) ? [randomWrong] : prev);
    }
  }, [currentQ, hasLuckyAnswer]);

  const wrongDamage = bossForm.mutationLevel === 0 ? 25 : bossForm.mutationLevel === 1 ? 35 : 50;
  const bossHealOnWrong = bossForm.mutationLevel >= 2 ? 8 : bossForm.mutationLevel === 1 ? 4 : 0;

  const handleAnswer = (idx: number) => {
    if (selected !== null) return;
    const currentQuestion = questions[currentQ];
    setLockedQuestion(currentQuestion);
    setSelected(idx);
    setShowExplanation(true);

    const isCorrect = idx === currentQuestion.correct;
    const damage = 100 / questions.length + 5;
    const nextBossHP = isCorrect ? Math.max(0, bossHP - damage) : Math.min(100, bossHP + bossHealOnWrong);
    const nextPlayerHP = isCorrect ? playerHP : Math.max(0, playerHP - wrongDamage);

    setBossHP(nextBossHP);
    setPlayerHP(nextPlayerHP);

    setTimeout(() => {
      setSelected(null);
      setShowExplanation(false);
      setLockedQuestion(null);
      setInsightUsed(false);
      setEliminatedOptions([]);

      if (nextBossHP <= 0) {
        setWon(true);
        setGameOver(true);
      } else if (nextPlayerHP <= 0) {
        setWon(false);
        setGameOver(true);
      } else if (currentQ + 1 >= questions.length) {
        setWon(nextBossHP < 30);
        setGameOver(true);
      } else {
        setCurrentQ((q) => q + 1);
        if ((currentQ + 1) % Math.ceil(questions.length / bossForm.phases) === 0) {
          setPhase((p) => p + 1);
        }
      }
    }, 2000);
  };

  if (gameOver) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-md w-full">
          <Card className={`p-8 text-center border-border`}>
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.2 }}>
              {won ? (
                <Trophy className="w-16 h-16 mx-auto mb-4 text-yellow-500" />
              ) : (
                <Shield className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              )}
            </motion.div>
            <h1 className="text-3xl font-black mb-2" data-testid="text-boss-result">
              {won ? "BOSS DEFEATED!" : "Try Again!"}
            </h1>
            <p className="text-muted-foreground font-medium mb-2">
              {won
                ? `You defeated ${bossForm.name}! ${isReplay ? "Great practice!" : "Incredible science knowledge!"}`
                : `${bossForm.name} was too powerful this time. Keep learning and try again!`}
            </p>
            {won && !isReplay && (
              <div className="flex flex-wrap gap-2 justify-center mb-3">
                <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30 font-bold">
                  +{bossForm.mutationLevel === 0 ? 500 : bossForm.mutationLevel === 1 ? 750 : 1500} XP
                </Badge>
                <Badge className="bg-yellow-500/20 text-yellow-500 border-yellow-500/30 font-bold">
                  +{bossForm.mutationLevel === 0 ? 100 : bossForm.mutationLevel === 1 ? 200 : 500} Coins
                </Badge>
                <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 font-bold">
                  {bossForm.badgeId.replace(/-/g, " ").replace(/\b\w/g, c => c.toUpperCase())} Badge
                </Badge>
                {bossForm.mutationLevel >= 2 && (
                  <Badge className="bg-cyan-500/20 text-cyan-400 border-cyan-500/30 font-bold">
                    +5 Gems
                  </Badge>
                )}
              </div>
            )}
            {won && isReplay && (
              <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 font-bold mb-3">
                Replay Mode - Just for fun!
              </Badge>
            )}
            {won && !isReplay && bossForm.mutationLevel < boss.mutations.length && (
              <p className="text-sm font-bold text-orange-500 dark:text-orange-400 mb-4">
                The boss is mutating... A stronger form awaits!
              </p>
            )}
            {won && !isReplay && bossForm.mutationLevel >= boss.mutations.length && bossForm.mutationLevel > 0 && (
              <div className="mb-4">
                <p className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-amber-500 to-orange-500 mb-1">
                  ULTIMATE VICTORY!
                </p>
                <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                  You conquered every form of {boss.name}! You are a true science master!
                </p>
              </div>
            )}
            <div className="flex gap-3 justify-center mt-4">
              <Button variant="outline" onClick={onBack} className="gap-2 font-bold" data-testid="button-back-bosses">
                <ArrowLeft className="w-4 h-4" /> Back
              </Button>
              <Button onClick={() => onComplete(won)} className="gap-2 font-bold" data-testid="button-collect-boss-reward">
                <Sparkles className="w-4 h-4" /> {won ? "Collect Reward" : "Continue"}
              </Button>
            </div>
          </Card>
        </motion.div>
      </div>
    );
  }

  const q = lockedQuestion || questions[currentQ];
  const IconComp = ICON_MAP[bossForm.icon] || Swords;

  return (
    <div className="min-h-screen max-w-3xl mx-auto px-4 py-6">
      <Button variant="ghost" size="sm" onClick={onBack} className="gap-1.5 font-semibold mb-4" data-testid="button-quit-boss">
        <ArrowLeft className="w-4 h-4" /> Retreat
      </Button>

      {bossForm.mutationLevel > 0 && (
        <div className="mb-4 flex items-center gap-2">
          <Badge variant="destructive" className="text-xs font-bold gap-1">
            <Sparkles className="w-3 h-3" /> Mutation Level {bossForm.mutationLevel}
          </Badge>
          <span className="text-xs text-muted-foreground font-semibold">{bossForm.difficulty} Difficulty</span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 mb-6">
        <Card className="p-4 border-border">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="w-4 h-4 text-blue-500" />
            <span className="text-sm font-bold">Your HP</span>
          </div>
          <div className="w-full bg-muted rounded-full h-4 overflow-visible">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-500"
              animate={{ width: `${playerHP}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground mt-1 font-semibold">{Math.round(playerHP)}%</p>
        </Card>

        <Card className={`p-4 border-border bg-gradient-to-br ${bossForm.gradient} text-white border-0`}>
          <div className="flex items-center gap-2 mb-2">
            <IconComp className="w-4 h-4" />
            <span className="text-sm font-bold">{bossForm.name}</span>
          </div>
          <div className="w-full bg-black/20 rounded-full h-4 overflow-visible">
            <motion.div
              className="h-full rounded-full bg-white/80"
              animate={{ width: `${bossHP}%` }}
            />
          </div>
          <p className="text-xs text-white/80 mt-1 font-semibold">{Math.round(bossHP)}% - Phase {phase + 1}/{bossForm.phases}</p>
        </Card>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentQ}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
        >
          <Card className="p-6 mb-4 border-border">
            <div className="flex items-center justify-between gap-2 flex-wrap mb-2">
              <Badge variant="secondary" className="text-xs font-bold">
                <Target className="w-3 h-3 mr-1" /> Attack {currentQ + 1}/{questions.length}
              </Badge>
              {timerMax > 0 && selected === null && (
                <div className="flex items-center gap-2">
                  <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      className={`h-full rounded-full ${timer <= 3 ? "bg-red-500" : timer <= 6 ? "bg-amber-500" : "bg-green-500"}`}
                      animate={{ width: `${(timer / timerMax) * 100}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  <span className={`text-xs font-black tabular-nums ${timer <= 3 ? "text-red-500 animate-pulse" : timer <= 6 ? "text-amber-500" : "text-muted-foreground"}`}>{timer}s</span>
                </div>
              )}
              {hasBossInsight && !insightUsed && selected === null && (
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs font-bold gap-1"
                  onClick={() => {
                    const currentQuestion = questions[currentQ];
                    const wrongIndices = currentQuestion.options
                      .map((_, i) => i)
                      .filter(i => i !== currentQuestion.correct);
                    const shuffled = wrongIndices.sort(() => Math.random() - 0.5);
                    setEliminatedOptions(shuffled.slice(0, 2));
                    setInsightUsed(true);
                  }}
                  data-testid="button-boss-insight"
                >
                  <Sparkles className="w-3 h-3" /> 50/50 Hint
                </Button>
              )}
            </div>
            <h2 className="text-lg font-bold">{q.question}</h2>
            {hasScienceScanner && (
              <Badge variant="outline" className="mt-2 text-[10px] font-bold gap-1 text-purple-500 border-purple-500/30">
                <FlaskConical className="w-3 h-3" /> {bossForm.title.replace(/^(Mutated |Omega )/, "").replace(/ Boss$/, "")}
              </Badge>
            )}
          </Card>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {q.options.map((opt, i) => {
              const isEliminated = eliminatedOptions.includes(i);
              let extraClass = "";
              if (selected !== null) {
                if (i === q.correct) extraClass = "border-emerald-500 bg-emerald-500/10";
                else if (i === selected) extraClass = "border-red-500 bg-red-500/10";
              }

              return (
                <Card
                  key={i}
                  className={`p-4 cursor-pointer border-2 border-border ${extraClass} ${selected === null ? "hover-elevate" : ""} ${isEliminated ? "opacity-30 pointer-events-none" : ""}`}
                  onClick={() => !isEliminated && handleAnswer(i)}
                  data-testid={`button-boss-answer-${i}`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-md flex items-center justify-center font-bold text-sm flex-shrink-0 ${
                      selected !== null && i === q.correct ? "bg-emerald-500 text-white" :
                      selected === i && i !== q.correct ? "bg-red-500 text-white" : "bg-muted text-muted-foreground"
                    }`}>
                      {selected !== null && i === q.correct ? <CheckCircle className="w-5 h-5" /> :
                       selected === i && i !== q.correct ? <XCircle className="w-5 h-5" /> :
                       String.fromCharCode(65 + i)}
                    </div>
                    <span className="font-semibold text-sm">{isEliminated ? "---" : opt}</span>
                  </div>
                </Card>
              );
            })}
          </div>

          {showExplanation && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="p-4 mt-4 border-border bg-blue-500/5 border-blue-500/20">
                <p className="text-sm font-semibold flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-blue-500" />
                  {q.explanation}
                </p>
              </Card>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default function BossesPage({ onAddXP, onAddCoins, onEarnBadge, onDefeatBoss, bossesDefeated, yearLevel, xp = 0, badges = [], totalGamesPlayed = 0 }: BossPageProps) {
  const { toast } = useToast();
  const { user } = useAuth();
  const rebirthLevel = user?.rebirthLevel || 0;
  const gemUpgradesEnabled = localStorage.getItem("cosmetic-gem-upgrades") !== "false";
  const hasBossInsight = gemUpgradesEnabled && (user?.inventory?.includes("upgrade-boss-insight") ?? false);
  const hasBossRush = gemUpgradesEnabled && (user?.inventory?.includes("upgrade-boss-rush") ?? false);
  const hasLuckyAnswer = user?.inventory?.includes("powerup-lucky-answer") ?? false;
  const hasScienceScanner = user?.inventory?.includes("powerup-science-scanner") ?? false;
  const [fightingBoss, setFightingBoss] = useState<BossBattle | null>(null);
  const [fightingForm, setFightingForm] = useState<ReturnType<typeof getBossForm> | null>(null);
  const [isReplay, setIsReplay] = useState(false);

  const startFight = (boss: BossBattle, replayLevel?: number) => {
    const defeatCount = bossesDefeated[boss.id] || 0;
    if (replayLevel !== undefined) {
      const form = getBossForm(boss, replayLevel);
      setFightingBoss(boss);
      setFightingForm(form);
      setIsReplay(true);
    } else {
      const form = getBossForm(boss, defeatCount);
      setFightingBoss(boss);
      setFightingForm(form);
      setIsReplay(false);
    }
  };

  if (fightingBoss && fightingForm) {
    return (
      <BossFight
        boss={fightingBoss}
        bossForm={fightingForm}
        yearLevel={yearLevel}
        isReplay={isReplay}
        hasBossInsight={hasBossInsight}
        hasLuckyAnswer={hasLuckyAnswer}
        hasScienceScanner={hasScienceScanner}
        onBack={() => { setFightingBoss(null); setFightingForm(null); setIsReplay(false); }}
        onComplete={(won) => {
          if (won && !isReplay) {
            const isSecretBoss = fightingBoss.isSecret;
            const bossRushMult = hasBossRush ? 1.5 : 1;
            const xpReward = Math.floor((isSecretBoss
              ? (fightingForm.mutationLevel === 0 ? 2000 : 3000)
              : (fightingForm.mutationLevel === 0 ? 500 : fightingForm.mutationLevel === 1 ? 750 : 1500)) * bossRushMult);
            const coinReward = Math.floor((isSecretBoss
              ? (fightingForm.mutationLevel === 0 ? 500 : 1000)
              : (fightingForm.mutationLevel === 0 ? 100 : fightingForm.mutationLevel === 1 ? 200 : 500)) * bossRushMult);
            onAddXP(xpReward);
            onAddCoins(coinReward);
            onEarnBadge(fightingForm.badgeId);
            onDefeatBoss(fightingBoss.id);
            const regularBosses = BOSS_BATTLES.filter(b => !b.isSecret);
            const allDefeated = regularBosses.every(b => (bossesDefeated[b.id] || 0) > 0 || b.id === fightingBoss.id);
            if (allDefeated) onEarnBadge("boss-slayer");
            apiRequest("POST", "/api/daily-challenge/complete", { challengeType: "boss-challenge" }).catch(() => {});
            
            apiRequest("POST", "/api/boss/defeat", { bossId: fightingBoss.id, mutationLevel: fightingForm.mutationLevel, gemUpgradesDisabled: !gemUpgradesEnabled })
              .then(async (r) => {
                const data = await r.json();
                const parts: string[] = [];
                if (data.gemsEarned > 0) parts.push(`${data.gemsEarned} gems`);
                if (data.itemsAwarded?.length > 0) parts.push(`${data.itemsAwarded.length} reward item${data.itemsAwarded.length > 1 ? "s" : ""}`);
                if (data.badgesAwarded?.length > 0) parts.push(`${data.badgesAwarded.length} badge${data.badgesAwarded.length > 1 ? "s" : ""}`);
                if (parts.length > 0) {
                  toast({ title: "Boss Rewards!", description: `You earned ${parts.join(" and ")}!` });
                }
                queryClient.invalidateQueries({ queryKey: ["/api/user"] });
              })
              .catch(() => {});
          }
          setFightingBoss(null);
          setFightingForm(null);
          setIsReplay(false);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-black flex items-center gap-3">
          <Swords className="w-8 h-8 text-red-500" /> Boss Battles
        </h1>
        <p className="text-muted-foreground font-medium mt-1">
          Face science-themed bosses! Defeat them and watch them mutate into stronger forms!
        </p>
        <Badge variant="secondary" className="mt-2 text-xs font-bold" data-testid="text-boss-year-level">
          Year {yearLevel} questions {yearLevel <= 6 ? "(Easier)" : yearLevel >= 8 ? "(Advanced)" : "(Standard)"}
        </Badge>
      </div>

      <div className="grid sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {BOSS_BATTLES.filter(b => !b.isSecret).map((boss, i) => {
          const defeatCount = bossesDefeated[boss.id] || 0;
          const form = getBossForm(boss, defeatCount);
          const IconComp = ICON_MAP[form.icon] || Swords;
          const maxMutations = boss.mutations.length;
          const rebirthLocked = boss.requiredRebirth && rebirthLevel < boss.requiredRebirth;

          if (rebirthLocked) {
            return (
              <motion.div
                key={boss.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
              >
                <Card className="border-border bg-muted/50 relative opacity-70" data-testid={`card-boss-${boss.id}`}>
                  <div className="relative p-6 text-center">
                    <div className="w-16 h-16 rounded-md bg-muted flex items-center justify-center mx-auto mb-3">
                      <Lock className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-black mb-1">{boss.name}</h3>
                    <p className="text-xs text-muted-foreground font-semibold mb-2">{boss.title}</p>
                    <Badge variant="outline" className="text-[10px] font-bold gap-1">
                      <Lock className="w-3 h-3" /> Requires Rebirth {boss.requiredRebirth} (You: {rebirthLevel})
                    </Badge>
                  </div>
                </Card>
              </motion.div>
            );
          }

          return (
            <motion.div
              key={boss.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
            >
              <Card className={`border-0 bg-gradient-to-br ${form.gradient} text-white relative group`} data-testid={`card-boss-${boss.id}`}>
                <div className="absolute inset-0 bg-black/15 rounded-md" />
                <div className="relative p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-14 h-14 rounded-md bg-white/20 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                      <IconComp className="w-7 h-7" />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-white/70">{form.title}</p>
                      <h3 className="text-xl font-black">{form.name}</h3>
                    </div>
                  </div>

                  {defeatCount > 0 && (
                    <div className="flex items-center gap-2 mb-3">
                      <Badge variant="secondary" className="text-[10px] font-bold bg-white/20 text-white border-white/20 gap-1">
                        <Crown className="w-3 h-3" /> Defeated {defeatCount}x
                      </Badge>
                      {defeatCount <= maxMutations && (
                        <Badge variant="secondary" className="text-[10px] font-bold bg-red-500/30 text-white border-red-500/20 gap-1">
                          <Sparkles className="w-3 h-3" /> MUTATED!
                        </Badge>
                      )}
                    </div>
                  )}

                  <p className="text-sm text-white/85 mb-4 leading-relaxed">
                    {form.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {boss.scienceConcepts.map((concept) => (
                      <Badge key={concept} variant="secondary" className="text-[10px] font-bold bg-white/15 text-white border-white/15">
                        {concept}
                      </Badge>
                    ))}
                  </div>

                  <div className="flex items-center justify-between gap-2 mb-4 text-xs text-white/70 font-semibold">
                    <span>{form.phases} Phases</span>
                    <span>{form.difficulty} Difficulty</span>
                  </div>

                  <div className="flex items-center gap-2 mb-1 text-xs">
                    <Trophy className="w-4 h-4 text-yellow-300" />
                    <span className="font-bold text-yellow-200">{form.reward} + {form.mutationLevel === 0 ? 100 : form.mutationLevel === 1 ? 200 : 500} Coins</span>
                  </div>
                  {form.mutationLevel >= 2 && (
                    <div className="flex items-center gap-2 mb-4 text-xs">
                      <Gem className="w-4 h-4 text-cyan-300" />
                      <span className="font-bold text-cyan-200">Defeat {form.name} to earn 5 Gems + Omega Slayer Title!</span>
                    </div>
                  )}
                  {form.mutationLevel === 0 && boss.mutations.length >= 2 && (
                    <div className="flex items-center gap-2 mb-4 text-xs">
                      <Sparkles className="w-4 h-4 text-purple-300/70" />
                      <span className="font-semibold text-white/50">Defeat all mutations to unlock the Omega form for 5 Gems + rewards!</span>
                    </div>
                  )}
                  {form.mutationLevel === 1 && (
                    <div className="flex items-center gap-2 mb-4 text-xs">
                      <Sparkles className="w-4 h-4 text-purple-300/70" />
                      <span className="font-semibold text-white/50">One more mutation to reach the Omega form - 5 Gems await!</span>
                    </div>
                  )}
                  {form.mutationLevel < 2 && boss.mutations.length < 2 && <div className="mb-3" />}

                  {defeatCount > 0 && defeatCount <= maxMutations && (
                    <div className="flex items-center gap-1.5 mb-3 text-[10px] text-white/60 font-semibold">
                      <span>Mutation {Math.min(defeatCount, maxMutations)}/{maxMutations}</span>
                      <div className="flex gap-1">
                        {Array.from({ length: maxMutations }).map((_, mi) => (
                          <div key={mi} className={`w-2 h-2 rounded-full ${mi < defeatCount ? "bg-red-400" : "bg-white/20"}`} />
                        ))}
                      </div>
                    </div>
                  )}

                  {defeatCount > maxMutations ? (
                    <div className="space-y-2">
                      <p className="text-[10px] font-bold text-white/60 text-center uppercase tracking-wider">All stages conquered! Replay for fun:</p>
                      <div className="flex flex-wrap gap-1.5">
                        <Button
                          size="sm"
                          variant="secondary"
                          className="flex-1 gap-1 font-bold bg-white/20 text-white border-white/20 text-xs"
                          onClick={() => startFight(boss, 0)}
                          data-testid={`button-replay-${boss.id}-0`}
                        >
                          Original
                        </Button>
                        {boss.mutations.map((mut, mi) => (
                          <Button
                            key={mi}
                            size="sm"
                            variant="secondary"
                            className="flex-1 gap-1 font-bold bg-white/20 text-white border-white/20 text-xs"
                            onClick={() => startFight(boss, mi + 1)}
                            data-testid={`button-replay-${boss.id}-${mi + 1}`}
                          >
                            Mut {mi + 1}
                          </Button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <Button
                      variant="secondary"
                      className="w-full gap-2 font-bold bg-white/20 text-white border-white/20"
                      onClick={() => startFight(boss)}
                      data-testid={`button-fight-${boss.id}`}
                    >
                      <Swords className="w-4 h-4" /> {defeatCount > 0 ? "Challenge Again" : "Challenge Boss"}
                    </Button>
                  )}
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <div className="mt-12 mb-8">
        <h2 className="text-2xl md:text-3xl font-black flex items-center gap-3">
          <Lock className="w-7 h-7 text-purple-500" /> Secret Bosses
        </h2>
        <p className="text-muted-foreground font-medium mt-1">
          Legendary hidden bosses unlocked by your achievements!
        </p>
      </div>

      <div className="grid sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {BOSS_BATTLES.filter(b => b.isSecret).map((boss, i) => {
          const unlockCtx = { xp, bossesDefeated, badges, totalGamesPlayed };
          const meetsRebirthReq = !boss.requiredRebirth || rebirthLevel >= boss.requiredRebirth;
          const meetsXpReq = !boss.requiredXp || xp >= boss.requiredXp;
          const meetsBadgesReq = !boss.requiredBadges || badges.length >= boss.requiredBadges;
          const meetsGamesReq = !boss.requiredGames || totalGamesPlayed >= boss.requiredGames;
          const meetsBossesReq = !boss.requiredBosses || Object.keys(bossesDefeated).filter(k => (bossesDefeated[k] || 0) > 0).length >= boss.requiredBosses;
          const isUnlocked = meetsRebirthReq && meetsXpReq && meetsBadgesReq && meetsGamesReq && meetsBossesReq && (boss.unlockCheck ? boss.unlockCheck(unlockCtx) : true);
          const defeatCount = bossesDefeated[boss.id] || 0;
          const form = getBossForm(boss, defeatCount);
          const IconComp = ICON_MAP[form.icon] || Swords;
          const maxMutations = boss.mutations.length;

          return (
            <motion.div
              key={boss.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
            >
              <Card className={`border-0 relative group ${isUnlocked ? `bg-gradient-to-br ${form.gradient} text-white` : "bg-gradient-to-br from-gray-800 to-gray-900 text-white/50"}`} data-testid={`card-boss-${boss.id}`}>
                <div className={`absolute inset-0 rounded-md ${isUnlocked ? "bg-black/15" : "bg-black/40"}`} />
                <div className="relative p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`w-14 h-14 rounded-md flex items-center justify-center flex-shrink-0 ${isUnlocked ? "bg-white/20 group-hover:scale-105 transition-transform" : "bg-white/10"}`}>
                      {isUnlocked ? <IconComp className="w-7 h-7" /> : <Lock className="w-7 h-7 text-white/40" />}
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-white/70">
                        {isUnlocked ? form.title : "??? SECRET BOSS ???"}
                      </p>
                      <h3 className="text-xl font-black">{isUnlocked ? form.name : "???"}</h3>
                    </div>
                  </div>

                  {!isUnlocked && (
                    <div className="mb-4 space-y-1.5">
                      <Badge variant="secondary" className="text-[10px] font-bold bg-purple-500/30 text-purple-300 border-purple-500/20 gap-1">
                        <Lock className="w-3 h-3" /> {boss.unlockRequirement || "Secret"}
                      </Badge>
                      <div className="flex flex-wrap gap-1">
                        {boss.requiredRebirth && !meetsRebirthReq && (
                          <Badge variant="secondary" className="text-[10px] font-bold bg-orange-500/30 text-orange-300 border-orange-500/20 gap-1">
                            Rebirth {rebirthLevel}/{boss.requiredRebirth}
                          </Badge>
                        )}
                        {boss.requiredXp && !meetsXpReq && (
                          <Badge variant="secondary" className="text-[10px] font-bold bg-orange-500/30 text-orange-300 border-orange-500/20 gap-1">
                            {xp.toLocaleString()}/{boss.requiredXp.toLocaleString()} XP
                          </Badge>
                        )}
                        {boss.requiredBadges && !meetsBadgesReq && (
                          <Badge variant="secondary" className="text-[10px] font-bold bg-orange-500/30 text-orange-300 border-orange-500/20 gap-1">
                            {badges.length}/{boss.requiredBadges} badges
                          </Badge>
                        )}
                        {boss.requiredGames && !meetsGamesReq && (
                          <Badge variant="secondary" className="text-[10px] font-bold bg-orange-500/30 text-orange-300 border-orange-500/20 gap-1">
                            {totalGamesPlayed}/{boss.requiredGames} games
                          </Badge>
                        )}
                      </div>
                    </div>
                  )}

                  {isUnlocked && defeatCount > 0 && (
                    <div className="flex items-center gap-2 mb-3">
                      <Badge variant="secondary" className="text-[10px] font-bold bg-white/20 text-white border-white/20 gap-1">
                        <Crown className="w-3 h-3" /> Defeated {defeatCount}x
                      </Badge>
                      {defeatCount <= maxMutations && (
                        <Badge variant="secondary" className="text-[10px] font-bold bg-red-500/30 text-white border-red-500/20 gap-1">
                          <Sparkles className="w-3 h-3" /> MUTATED!
                        </Badge>
                      )}
                    </div>
                  )}

                  <p className="text-sm text-white/85 mb-4 leading-relaxed">
                    {isUnlocked ? form.description : "This boss is locked. Complete the unlock requirement to reveal this legendary challenge!"}
                  </p>

                  {isUnlocked && (
                    <>
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {boss.scienceConcepts.map((concept) => (
                          <Badge key={concept} variant="secondary" className="text-[10px] font-bold bg-white/15 text-white border-white/15">
                            {concept}
                          </Badge>
                        ))}
                      </div>

                      <div className="flex items-center justify-between gap-2 mb-4 text-xs text-white/70 font-semibold">
                        <span>{form.phases} Phases</span>
                        <span>{form.difficulty} Difficulty</span>
                      </div>

                      <div className="flex items-center gap-2 mb-1 text-xs">
                        <Trophy className="w-4 h-4 text-yellow-300" />
                        <span className="font-bold text-yellow-200">{form.reward} + {form.mutationLevel === 0 ? 100 : form.mutationLevel === 1 ? 200 : 500} Coins</span>
                      </div>
                      {form.mutationLevel >= 2 && (
                        <div className="flex items-center gap-2 mb-4 text-xs">
                          <Gem className="w-4 h-4 text-cyan-300" />
                          <span className="font-bold text-cyan-200">Defeat {form.name} (Omega) to earn 5 Gems + Omega Slayer Title!</span>
                        </div>
                      )}
                      {form.mutationLevel < 2 && <div className="mb-3" />}

                      {defeatCount > 0 && defeatCount <= maxMutations && (
                        <div className="flex items-center gap-1.5 mb-3 text-[10px] text-white/60 font-semibold">
                          <span>Mutation {Math.min(defeatCount, maxMutations)}/{maxMutations}</span>
                          <div className="flex gap-1">
                            {Array.from({ length: maxMutations }).map((_, mi) => (
                              <div key={mi} className={`w-2 h-2 rounded-full ${mi < defeatCount ? "bg-red-400" : "bg-white/20"}`} />
                            ))}
                          </div>
                        </div>
                      )}

                      {defeatCount > maxMutations ? (
                        <div className="space-y-2">
                          <p className="text-[10px] font-bold text-white/60 text-center uppercase tracking-wider">All stages conquered! Replay for fun:</p>
                          <div className="flex flex-wrap gap-1.5">
                            <Button
                              size="sm"
                              variant="secondary"
                              className="flex-1 gap-1 font-bold bg-white/20 text-white border-white/20 text-xs"
                              onClick={() => startFight(boss, 0)}
                              data-testid={`button-replay-${boss.id}-0`}
                            >
                              Original
                            </Button>
                            {boss.mutations.map((mut, mi) => (
                              <Button
                                key={mi}
                                size="sm"
                                variant="secondary"
                                className="flex-1 gap-1 font-bold bg-white/20 text-white border-white/20 text-xs"
                                onClick={() => startFight(boss, mi + 1)}
                                data-testid={`button-replay-${boss.id}-${mi + 1}`}
                              >
                                Mut {mi + 1}
                              </Button>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <Button
                          variant="secondary"
                          className="w-full gap-2 font-bold bg-white/20 text-white border-white/20"
                          onClick={() => startFight(boss)}
                          data-testid={`button-fight-${boss.id}`}
                        >
                          <Swords className="w-4 h-4" /> {defeatCount > 0 ? "Challenge Again" : "Challenge Boss"}
                        </Button>
                      )}
                    </>
                  )}

                  {!isUnlocked && (
                    <Button
                      variant="secondary"
                      className="w-full gap-2 font-bold bg-white/10 text-white/40 border-white/10 cursor-not-allowed"
                      disabled
                      data-testid={`button-fight-${boss.id}-locked`}
                    >
                      <Lock className="w-4 h-4" /> Locked
                    </Button>
                  )}
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <Card className="p-6 mt-8 border-border bg-muted/50">
        <h2 className="font-bold mb-3 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-500" /> How Boss Battles Work
        </h2>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li className="flex items-start gap-2">
            <Target className="w-4 h-4 flex-shrink-0 mt-0.5 text-purple-500" />
            <span>Each boss tests you on multiple science topics you've practiced in the arcade games.</span>
          </li>
          <li className="flex items-start gap-2">
            <Heart className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-500" />
            <span>Wrong answers deal damage to your HP. Lose all HP and you'll need to try again!</span>
          </li>
          <li className="flex items-start gap-2">
            <Star className="w-4 h-4 flex-shrink-0 mt-0.5 text-yellow-500" />
            <span>Correct answers damage the boss. Drain all boss HP to win amazing rewards!</span>
          </li>
          <li className="flex items-start gap-2">
            <Sparkles className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-500" />
            <span>Defeated bosses MUTATE into stronger forms with more phases and harder challenges! Each boss has 2 mutation levels.</span>
          </li>
          <li className="flex items-start gap-2">
            <Shield className="w-4 h-4 flex-shrink-0 mt-0.5 text-blue-500" />
            <span>Each form awards its own unique badge. Defeat all bosses to earn the Boss Slayer badge!</span>
          </li>
        </ul>
      </Card>
    </div>
  );
}
