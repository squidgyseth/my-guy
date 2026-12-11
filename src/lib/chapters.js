import { MT } from "@/lib/mt";

export const IMG = {
  apartment: "/mt-example/apartment.webp",
  building: "/mt-example/building.webp",
  afterHours: "/mt-example/after-hours.webp",
  detail: "/mt-example/detail.webp",
};

export const CHAPTERS = [
  {
    id: "apartment",
    num: "01",
    name: "Apartment",
    headline: "The morning starts at the tap.",
    caption:
      "Prewar apartments, kitchens and baths. M&T re-pipes complete buildings, installs heating systems, and installs or renovates residential kitchens and bathrooms.",
    details: ["Re-pipes and heating systems", "Kitchen and bath renovation", "Repairs and maintenance"],
    image: IMG.apartment,
    alt: "Morning light across a brass faucet and marble backsplash in a prewar New York apartment kitchen",
    source: MT.sources.services,
  },
  {
    id: "building",
    num: "02",
    name: "Building",
    headline: "A building that never stops running.",
    caption:
      "Commercial plumbing for buildings of every scale, from million-square-foot properties to single-family homes. Violation removal, remediation and fire suppression systems.",
    details: ["Tailored commercial solutions", "Violation removal and remediation", "Fire suppression systems"],
    image: IMG.building,
    alt: "Late afternoon light raking across the limestone facade of a Manhattan apartment building",
    source: MT.sources.services,
  },
  {
    id: "after-hours",
    num: "03",
    name: "After hours",
    headline: "Three in the morning is still a business day.",
    caption:
      "M&T provides service 24 hours a day, seven days a week, with an emergency response team and preventive maintenance programs for its clients.",
    details: ["24/7 emergency service", "Emergency response team", "Preventive maintenance programs"],
    image: IMG.afterHours,
    alt: "A basement boiler room at night, copper pipes lit by a single warm work light",
    source: MT.sources.services,
  },
];
