export type CategoryId =
  | "road-signs"
  | "road-rules"
  | "technical-checks"
  | "under-the-bonnet"
  | "secondary-controls"
  | "hand-signals"
  | "road-markings";

export type Question = {
  id: string;
  category: CategoryId;
  subcategory?: string;
  question: string;
  answer: string;
  image?: string;
  source: string;
};

export const categories = [
  {
    id: "road-signs",
    title: "Road Signs",
    description: "Irish road signs from the supplied numbered sheets.",
  },
  {
    id: "road-rules",
    title: "Road Rules",
    description: "Common Practical Driving Test questions.",
  },
  {
    id: "technical-checks",
    title: "Technical Checks",
    description: "Tyres, pressure and brake-light checks.",
  },
  {
    id: "under-the-bonnet",
    title: "Under the Bonnet",
    description: "Brake fluid, oil, coolant and washer-fluid locations.",
  },
  {
    id: "secondary-controls",
    title: "Secondary Controls",
    description: "Lights, wipers, washers, demisters and hazards.",
  },
  {
    id: "hand-signals",
    title: "Hand Signals",
    description: "Signals seen from the front and from behind.",
  },
  {
    id: "road-markings",
    title: "Road Markings",
    description: "Lines, box junctions, parking restrictions and crossings.",
  },
] as const;

export const roadSignTopics = [
  { id: "all", title: "All Road Signs" },
  { id: "warning", title: "Warning Signs" },
  { id: "junctions", title: "Junction Signs" },
  { id: "regulatory", title: "Regulatory Signs" },
  { id: "mandatory", title: "Mandatory Signs" },
  { id: "motorway", title: "Motorway Signs" },
  { id: "roadworks", title: "Roadworks Signs" },
  { id: "bus-tram", title: "Bus & Tram Signs" },
  { id: "information", title: "Information Signs" },
] as const;

const roadSignAnswers: Array<[number, string]> = [
  [1, "No Entry"],
  [2, "Maximum Axle Weight 4T"],
  [3, "Clearway"],
  [4, "No Straight Ahead"],
  [5, "No Right Turn"],
  [6, "No Left Turn"],
  [7, "No Overtaking"],
  [8, "No Entry For Large Vehicles (3T+)"],
  [9, "Max Speed Limit 80km/h"],
  [10, "Height Restriction"],
  [11, "No U-turn"],
  [12, "Parking Permitted"],
  [13, "No Parking Permitted"],
  [14, "Taxi Rank"],
  [15, "Pedestrianised Street"],
  [16, "Max Speed 50km/h"],
  [17, "Max Gross Weight (7.5T)"],
  [18, "Max Vehicle Length (10.5m)"],
  [19, "Max Vehicle Width (2.15m)"],
  [20, "No Overtaking For 3-axle Vehicles"],
  [21, "No Ridden Or Accompanied Horses"],
  [22, "No Bicycles"],
  [23, "Cul-de-sac"],
  [24, "Entry To Motorway (M7)"],
  [25, "300m To The Next Exit"],
  [26, "Motorway Ends 500m Ahead"],
  [27, "End Of Motorway"],
  [28, "Pedestrians & Bicycles Only"],
  [29, "Separate Bicycle & Pedestrian Lanes"],
  [30, "Hospital 100m Ahead"],
  [31, "Roadworks Ahead"],
  [32, "End Of Roadworks"],
  [33, "Two-Way Traffic"],
  [34, "One-Lane Crossover (Out)"],
  [35, "One-Lane Crossover (Back)"],
  [36, "End Of Central Reserve/Obstruction"],
  [37, "Start Of Central Reserve/Obstruction"],
  [38, "Road Narrows From Left"],
  [39, "Road Narrows From Right"],
  [40, "Road Narrows On Both Sides"],
  [41, "Uneven Surface"],
  [42, "Loose Chippings"],
  [43, "Nearside Lane (Of Two) Closed"],
  [44, "Flagman Ahead"],
  [45, "Temporary Traffic Signals Ahead"],
  [46, "Two Offside Lanes (Of Four) Closed"],
  [47, "Move To Right (Two Lanes)"],
  [48, "Single Lane (For Shuttle Working)"],
  [49, "Move To Right (One Lane)"],
  [50, "Site Access On Left"],
  [51, "Pedestrians Cross To Left"],
  [52, "Lanes Diverge At Crossover"],
  [53, "Two-Lanes Crossover (Out)"],
  [54, "Lanes Rejoin At Crossover"],
  [55, "Two-Lanes Crossover (Back)"],
  [56, "Site Access On Right"],
  [57, "Queues Likely"],
  [58, "Pedestrians Cross To Right"],
  [59, "Drivers must keep left of the continuous white line."],
  [60, "Drivers must not cross the broken white lines unless it is safe to do so."],
  [61, "The edge of the carriageway or hard shoulder."],
  [62, "No Entry"],
  [63, "Traffic must not enter unless they can clear the box junction without stopping, or when turning right."],
  [64, "Continuous white lines ahead."],
  [65, "Drivers may not cross the lines to overtake."],
  [66, "Parking Prohibited"],
  [67, "Parking Prohibited At Times Displayed"],
  [68, "Zebra Crossing"],
  [70, "Dangerous Left Corner Ahead"],
  [71, "Dangerous Left Bend Ahead"],
  [72, "Series Of Dangerous Corners Ahead"],
  [73, "Series Of Dangerous Bends Ahead"],
  [74, "Crossroads Ahead"],
  [75, "Side Road On The Left Ahead"],
  [76, "T-Junction"],
  [77, "Y-Junction"],
  [78, "Crossroads Ahead With Road Of Less Importance"],
  [79, "Side Road Of Less Importance On The Left Ahead"],
  [80, "T-Junction Ahead With Road Of Less Importance To The Right"],
  [81, "Y-Junction Ahead With Road Of Less Importance To The Right"],
  [82, "Staggered Crossroads"],
  [83, "Traffic Cross-over Ahead"],
  [84, "Roundabout Ahead"],
  [85, "Crossroads Ahead With Road Of Higher Importance"],
  [86, "T-Junction Ahead With Road Of Higher Importance"],
  [87, "Crossroads With Dual-Carriageway"],
  [88, "T-Junction With Dual-Carriageway"],
  [89, "Sharp Rise Ahead"],
  [90, "Sharp Dip Ahead"],
  [91, "Series Of Bumps Or Hollows Ahead"],
  [92, "Steep Descent Ahead"],
  [93, "Steep Ascent Ahead"],
  [94, "Danger Of Falling Rocks"],
  [95, "Low Flying Aircraft"],
  [96, "Slippery Road Ahead"],
  [97, "School Ahead"],
  [98, "Road Divides"],
  [99, "Unguarded Level Crossing Ahead"],
  [100, "Unprotected Body Of Water Ahead"],
  [101, "Traffic Signals Ahead"],
  [102, "Beware Of Sheep"],
  [103, "Pedestrian Crossing Ahead"],
  [104, "Two-Way Traffic"],
  [105, "Dual-Carriageway Ends"],
  [106, "Level Crossing With Lights & Barriers"],
  [107, "Merging Traffic"],
  [108, "Merging & Diverging Traffic"],
  [109, "Road Narrows From The Left"],
  [110, "Road Narrows On Both Sides"],
  [111, "Road Narrows From The Right"],
  [112, "Overhead Electric Cables"],
  [113, "Mini-Roundabout Ahead"],
  [114, "Accompanied Horses & Ponies"],
  [115, "Beware Of Cattle"],
  [116, "Beware Of Deer Or Wild Animals"],
  [117, "Guarded Level Crossing Ahead"],
  [118, "Children Crossing (Residential)"],
  [119, "Tunnel Ahead"],
  [120, "Tram Lane Crossing Ahead"],
  [121, "Crosswinds"],
  [122, "Loop Road Ahead"],
  [123, "Lane Loss"],
  [124, "Start Of Passing Lane"],
  [125, "Start Of Climbing Lane"],
  [126, "Sharp Change Of Direction (Left - Chevron Board)"],
  [127, "Low Bridge Ahead"],
  [128, "Sharp Change Of Direction (Right - Chevron Board)"],
  [129, "Keep Left"],
  [130, "Keep Right"],
  [131, "Pass Either Side"],
  [132, "Keep Straight Ahead"],
  [133, "Turn Right"],
  [134, "Turn Left"],
  [135, "Turn Left Ahead"],
  [136, "Turn Right Ahead"],
  [137, "With Flow Bus Lane On Left"],
  [138, "With Flow Bus Lane On Right"],
  [139, "Contra-Flow Bus Lane"],
  [140, "Tram Lane On Right"],
  [141, "Tram Lane On Left"],
];

function signTopic(number: number): string {
  if (number <= 23) return "regulatory";
  if ([24, 25, 26, 27].includes(number)) return "motorway";
  if ([28, 29, 30].includes(number)) return "information";
  if (number >= 31 && number <= 58) return "roadworks";
  if (number >= 59 && number <= 68) return "road-markings";
  if ((number >= 74 && number <= 83) || [85, 86, 87, 88, 113].includes(number)) return "junctions";
  if (number >= 129 && number <= 136) return "mandatory";
  if (number >= 137 && number <= 141) return "bus-tram";
  return "warning";
}

export const roadSignQuestions: Question[] = roadSignAnswers.map(([number, answer]) => ({
  id: `sign-${String(number).padStart(3, "0")}`,
  category: "road-signs",
  subcategory: signTopic(number),
  question: number >= 59 && number <= 68 ? "What does this road marking mean?" : "What does this road sign mean?",
  answer,
  image: `/signs/sign-${String(number).padStart(3, "0")}.webp`,
  source: "Supplied road-sign image sheets",
}));

export const roadRulesQuestions: Question[] = [
  ["What is the rule for a yellow box?", "Never stop over it, unless you are turning right."],
  ["What should you do if you get dazzled by another vehicle's headlights?", "Avoid looking directly at the lights and, if needed, slow down or stop if necessary."],
  ["What does the double yellow line alongside the kerb mean?", "No parking at any time."],
  ["What is the speed limit on a motorway?", "120 km/h."],
  ["What is the speed limit on a National Road?", "100 km/h."],
  ["What does an amber traffic light mean?", "Stop if safe to stop."],
  ["How can you recognise a zebra crossing at night?", "By the flashing beacon lights."],
  ["What does a continuous white line along the centre of the road mean?", "No overtaking."],
  ["Who has priority at a roundabout?", "Traffic approaching from the right / traffic already on the roundabout."],
  ["What should be clean on the vehicle before driving?", "Windows, mirrors, lights and licence plates."],
  ["How far away should you park from a junction?", "Over 5 metres."],
].map(([question, answer], index) => ({
  id: `road-rule-${index + 1}`,
  category: "road-rules",
  question,
  answer,
  source: "Supplied Practical Driving Test PDF",
}));

export const technicalQuestions: Question[] = [
  ["What is the minimum tyre tread depth?", "1.6 mm."],
  ["What is the correct tyre pressure?", "Check the car manual; the supplied material mentions usually around 32 PSI."],
  ["If you are alone, how can you check if the brake lights are working properly?", "Reverse near a reflective surface and check the reflection while applying the brakes."],
].map(([question, answer], index) => ({
  id: `technical-${index + 1}`,
  category: "technical-checks",
  question,
  answer,
  source: "Supplied Practical Driving Test PDF",
}));

export const bonnetQuestions: Question[] = [
  ["bonnet-brake-fluid", "What is this?", "Brake Fluid", "/bonnet/brake-fluid.webp"],
  ["bonnet-dipstick", "What is this?", "Dipstick", "/bonnet/dipstick.webp"],
  ["bonnet-engine-oil", "What is this?", "Engine Oil", "/bonnet/engine-oil.webp"],
  ["bonnet-coolant", "What is this?", "Coolant", "/bonnet/coolant.webp"],
  ["bonnet-washer", "What is this?", "Windscreen Washer Fluid", "/bonnet/windscreen-washer.webp"],
  ["bonnet-identify", "What should you be able to identify under the bonnet?", "Brake fluid, engine oil, dipstick, windscreen washer fluid and engine coolant.", "/bonnet/overview-labelled.webp"],
].map(([id, question, answer, image]) => ({
  id,
  category: "under-the-bonnet",
  question,
  answer,
  image,
  source: "Supplied Practical Driving Test PDF",
}));

const secondaryControlsSource: Array<[string, string, string, string?]> = [
  ["controls-lights", "What controls are shown here?", "Dipped headlights, high beam, side lights, right / left indicators and fog light.", "/controls/lights-stalk.webp"],
  ["controls-wipers", "What controls are shown here?", "Front and rear windscreen washers, back window wipers and front window wipers.", "/controls/wipers-stalk.webp"],
  ["controls-hazard", "What button operates the hazard lights?", "Hazard Lights.", "/controls/hazard-lights.webp"],
  ["controls-demisters", "Which controls are used to demist the windows?", "Front Window De-mister and Rear Window De-mister.", "/controls/demisters.webp"],
  ["controls-general", "What are the secondary controls?", "Windscreen wipers and washers, de-misters, rear window heater, lights, air conditioning, fans, fog lights, air vents, temperature control, horn, hazard lights, seat adjustment, mirrors and head restraint.", undefined],
];

export const secondaryControlsQuestions: Question[] = secondaryControlsSource.map(([id, question, answer, image]) => ({
  id,
  category: "secondary-controls",
  question,
  answer,
  image,
  source: "Supplied Practical Driving Test PDF",
}));

export const handSignalQuestions: Question[] = [
  ["hand-front-right", "front", "What does this hand signal mean?", "I want to turn right.", "/hand-signals/front-turn-right.webp"],
  ["hand-front-left", "front", "What does this hand signal mean?", "I want to turn left.", "/hand-signals/front-turn-left.webp"],
  ["hand-front-straight", "front", "What does this hand signal mean?", "I want to go straight on.", "/hand-signals/front-straight-on.webp"],
  ["hand-behind-right", "behind", "What does this hand signal mean?", "I am going to move out or turn to my right.", "/hand-signals/behind-move-right.webp"],
  ["hand-behind-left", "behind", "What does this hand signal mean?", "I am going to turn to my left.", "/hand-signals/behind-turn-left.webp"],
  ["hand-behind-stop", "behind", "What does this hand signal mean?", "I am going to slow down or stop.", "/hand-signals/behind-slow-stop.webp"],
].map(([id, subcategory, question, answer, image]) => ({
  id,
  category: "hand-signals",
  subcategory,
  question,
  answer,
  image,
  source: "Supplied Practical Driving Test PDF",
}));

export const roadMarkingQuestions: Question[] = roadSignQuestions
  .filter((question) => question.subcategory === "road-markings")
  .map((question) => ({
    ...question,
    id: question.id.replace("sign", "marking"),
    category: "road-markings",
    image: question.image?.replace("/signs/", "/road-markings/"),
  }));

export const allQuestions: Question[] = [
  ...roadSignQuestions,
  ...roadRulesQuestions,
  ...technicalQuestions,
  ...bonnetQuestions,
  ...secondaryControlsQuestions,
  ...handSignalQuestions,
  ...roadMarkingQuestions,
];
