import { useState, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Swords, CloudLightning, Zap, Bug, Shield, Star, ArrowLeft,
  Heart, Trophy, Play, Sparkles, Target, CheckCircle, XCircle, Timer,
  FlaskConical, Orbit, Lock, Crown
} from "lucide-react";
import { BOSS_BATTLES } from "@/lib/gameData";
import { apiRequest } from "@/lib/queryClient";
import type { BossBattle, BossMutation } from "@shared/schema";
import { motion, AnimatePresence } from "framer-motion";

const ICON_MAP: Record<string, any> = {
  CloudLightning, Zap, Bug, FlaskConical, Orbit, Shield,
};

interface BossPageProps {
  onAddXP: (amount: number) => void;
  onAddCoins: (amount: number) => void;
  onEarnBadge: (badgeId: string) => void;
  onDefeatBoss: (bossId: string) => void;
  bossesDefeated: Record<string, number>;
  yearLevel: number;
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
    const combined = [...baseQuestions, ...shuffledExtra.slice(0, mutationLevel * 2)];
    return combined.sort(() => Math.random() - 0.5);
  }

  return [...baseQuestions].sort(() => Math.random() - 0.5);
}

function getBossForm(boss: BossBattle, defeatCount: number): { name: string; title: string; description: string; icon: string; gradient: string; phases: number; difficulty: string; reward: string; badgeId: string; mutationLevel: number } {
  if (defeatCount === 0 || boss.mutations.length === 0) {
    return { name: boss.name, title: boss.title, description: boss.description, icon: boss.icon, gradient: boss.gradient, phases: boss.phases, difficulty: boss.difficulty, reward: boss.reward, badgeId: boss.badgeId, mutationLevel: 0 };
  }
  const mutIdx = Math.min(defeatCount - 1, boss.mutations.length - 1);
  const mut = boss.mutations[mutIdx];
  return { name: mut.name, title: mut.title, description: mut.description, icon: mut.icon, gradient: mut.gradient, phases: mut.phases, difficulty: mut.difficulty, reward: mut.reward, badgeId: mut.badgeId, mutationLevel: mutIdx + 1 };
}

function BossFight({ boss, bossForm, onComplete, onBack, yearLevel = 7, isReplay = false }: { boss: BossBattle; bossForm: ReturnType<typeof getBossForm>; onComplete: (won: boolean) => void; onBack: () => void; yearLevel?: number; isReplay?: boolean }) {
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

  const wrongDamage = bossForm.mutationLevel === 0 ? 25 : bossForm.mutationLevel === 1 ? 30 : 35;

  const handleAnswer = (idx: number) => {
    if (selected !== null) return;
    const currentQuestion = questions[currentQ];
    setLockedQuestion(currentQuestion);
    setSelected(idx);
    setShowExplanation(true);

    const isCorrect = idx === currentQuestion.correct;
    const damage = 100 / questions.length + 5;
    const nextBossHP = isCorrect ? Math.max(0, bossHP - damage) : bossHP;
    const nextPlayerHP = isCorrect ? playerHP : Math.max(0, playerHP - wrongDamage);

    setBossHP(nextBossHP);
    setPlayerHP(nextPlayerHP);

    setTimeout(() => {
      setSelected(null);
      setShowExplanation(false);
      setLockedQuestion(null);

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
              <div className="flex gap-3 justify-center mb-3">
                <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30 font-bold">
                  +{bossForm.mutationLevel === 0 ? 500 : bossForm.mutationLevel === 1 ? 750 : 1500} XP
                </Badge>
                <Badge className="bg-yellow-500/20 text-yellow-500 border-yellow-500/30 font-bold">
                  +{bossForm.mutationLevel === 0 ? 100 : bossForm.mutationLevel === 1 ? 200 : 500} Coins
                </Badge>
              </div>
            )}
            {won && isReplay && (
              <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 font-bold mb-3">
                Replay Mode - Just for fun!
              </Badge>
            )}
            {won && !isReplay && bossForm.mutationLevel < boss.mutations.length && (
              <p className="text-sm font-bold text-orange-500 mb-4">
                The boss is mutating... A stronger form awaits!
              </p>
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
            <Badge variant="secondary" className="mb-2 text-xs font-bold">
              <Target className="w-3 h-3 mr-1" /> Attack {currentQ + 1}/{questions.length}
            </Badge>
            <h2 className="text-lg font-bold">{q.question}</h2>
          </Card>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {q.options.map((opt, i) => {
              let extraClass = "";
              if (selected !== null) {
                if (i === q.correct) extraClass = "border-emerald-500 bg-emerald-500/10";
                else if (i === selected) extraClass = "border-red-500 bg-red-500/10";
              }

              return (
                <Card
                  key={i}
                  className={`p-4 cursor-pointer border-2 border-border ${extraClass} ${selected === null ? "hover-elevate" : ""}`}
                  onClick={() => handleAnswer(i)}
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
                    <span className="font-semibold text-sm">{opt}</span>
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

export default function BossesPage({ onAddXP, onAddCoins, onEarnBadge, onDefeatBoss, bossesDefeated, yearLevel }: BossPageProps) {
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
        onBack={() => { setFightingBoss(null); setFightingForm(null); setIsReplay(false); }}
        onComplete={(won) => {
          if (won && !isReplay) {
            const xpReward = fightingForm.mutationLevel === 0 ? 500 : fightingForm.mutationLevel === 1 ? 750 : 1500;
            const coinReward = fightingForm.mutationLevel === 0 ? 100 : fightingForm.mutationLevel === 1 ? 200 : 500;
            onAddXP(xpReward);
            onAddCoins(coinReward);
            onEarnBadge(fightingForm.badgeId);
            onDefeatBoss(fightingBoss.id);
            const allDefeated = BOSS_BATTLES.every(b => (bossesDefeated[b.id] || 0) > 0 || b.id === fightingBoss.id);
            if (allDefeated) onEarnBadge("boss-slayer");
            apiRequest("POST", "/api/daily-challenge/complete", { challengeType: "boss-challenge" }).catch(() => {});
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
        {BOSS_BATTLES.map((boss, i) => {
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

                  <div className="flex items-center gap-2 mb-4 text-xs">
                    <Trophy className="w-4 h-4 text-yellow-300" />
                    <span className="font-bold text-yellow-200">{form.reward} + {form.mutationLevel === 0 ? 100 : form.mutationLevel === 1 ? 200 : 500} Coins</span>
                  </div>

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
