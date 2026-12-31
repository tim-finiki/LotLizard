import type { AccessLevel, Ownership, ParkingFacility, PaymentPolicy, PriceObservation } from "@/lib/types";
import { attr, fact } from "@/lib/data/attr";

/**
 * Highmark Stadium (Orchard Park, NY) — LotLizard pilot.
 *
 * Data honesty notes:
 * - Official lot names, entry directions and rules were read directly on the Bills' parking page
 *   (2026-12-21). Which side of Abbott Road each lot is on still comes from third-party guides.
 * - No official 2026 per-lot price was found. Official-lot prices shown are a third-party
 *   range that is explicitly NOT lot-specific.
 * - Every map pin is an approximate editorial placement. Lots with no locating source
 *   have no pin at all.
 * - Home driveways (type "residential") are listed without a house number: the booking page gives it.
 * - Marketplace prices are what the listing showed for one game on the date observed, before fees.
 */

const VENUE_ID = "highmark-stadium";
const PIN_NOTE = "Approximate editorial pin — entrance not surveyed.";

/**
 * Payment: only what sources state. Official lots are documented as prepay-only, but how passes can be
 * paid for isn't, so methods stay unknown (accepted: []).
 */
const officialPrepay: PaymentPolicy = {
  accepted: [],
  timing: "prepay_required",
  reportedAt: "2026-12-21",
  notes: "Pass must be bought in advance and is valid only for the lot printed on it. No cash or card sales at the lot on game day. The Bills listed passes as sold out on Dec 21, 2026. Accepted payment methods for passes not yet documented.",
  attribution: attr("high", ["bills-parking", "bills-gameday"]),
};
/** ADA lots are the one place the Bills sell parking on the day. The page says "cashless" without naming methods. */
const adaPayment: PaymentPolicy = {
  accepted: [],
  notAccepted: ["cash"],
  timing: "pay_on_arrival",
  reportedAt: "2026-12-21",
  notes: "First-come, first-served. Payment is cashless and made on arrival; no advance permits are sold. The Bills don't say which cards or apps are taken, and the price isn't published.",
  attribution: attr("high", ["bills-parking"]),
};
const officialTailgate = fact<boolean | "unknown">(true, "high", ["bills-parking"], "Tailgating allowed from lot opening (4 hours before kickoff) until kickoff. No post-game tailgating.");
/** Bills lots are pass-only; the stadium property is public, but individual lot parcels aren't confirmed. */
const officialAccess = fact<AccessLevel>("pass_required", "high", ["bills-parking", "bills-gameday"], "A pass bought in advance is required and is valid only for the lot printed on it.");
const officialOwnership = fact<Ownership>(
  "public",
  "low",
  ["erie-county-stadium-transfer", "wamc-stadium-transfer"],
  "Erie County transferred the new stadium to New York State (Erie County Stadium Corporation) in 2026. Whether each lot's parcel is part of that property isn't confirmed.",
);
const officialAmenities = fact<ParkingFacility["amenities"]["value"]>(["tailgate_area", "paved"], "low", ["bills-parking", "lotlizard-editorial"], "Each space is 9×18 ft with a 9×10 ft tailgate area. Surface and other amenities not yet verified.");

function officialPriceRange(lot: string): PriceObservation {
  return {
    id: `${lot}-2026-3p-range`,
    min: 35,
    max: 90,
    vehicle: "car",
    eventKind: "nfl_regular",
    season: "2026",
    observedAt: "2026-07-10",
    paymentNotes: "Pre-purchased pass only. Season passes were reported sold out for 2026; resale prices vary by opponent.",
    scope: "area",
    attribution: attr("low", ["arenacapacity", "buffnews-lots"], "Third-party range for Bills lots generally — not specific to this lot. Official 2026 per-lot prices not yet found."),
  };
}

function officialLot(
  slug: string,
  name: string,
  side: "west" | "east",
  location: { lat: number; lng: number },
  entry: string,
): ParkingFacility {
  const sideText =
    side === "west"
      ? "on the new-stadium (west) side of Abbott Road"
      : "on the former-stadium (east) side of Abbott Road";
  return {
    id: `highmark-${slug}`,
    slug,
    venueId: VENUE_ID,
    name,
    type: "official_lot",
    operator: "Buffalo Bills",
    ownership: officialOwnership,
    access: officialAccess,
    entrance: {
      instructions: `${entry} Follow traffic control personnel and parking staff.`,
      verification: "unverified",
      reportedAt: "2026-12-21",
      attribution: attr("high", ["bills-parking"], "The Bills' lot entry directions. Stadium drives may not show in map apps."),
    },
    location: { ...location, precision: "approximate" },
    description: `Official Bills lot ${sideText}, per the 2026 lot configuration reported by third-party guides. Pass must be bought in advance; the Bills listed passes as sold out on Dec 21, 2026.`,
    prices: [officialPriceRange(slug)],
    payment: officialPrepay,
    amenities: officialAmenities,
    tailgating: {
      allowed: officialTailgate,
      notes: "Gas/propane grills allowed; charcoal only if raised 6+ inches. No stakes, glass, ground charcoal or PA systems.",
    },
    exit: {
      routes:
        side === "west"
          ? ["Southwestern Blvd (US-20)", "Big Tree Rd westbound (one-way post-game)"]
          : ["Big Tree Rd eastbound to Route 219 (one-way post-game)", "Southwestern Blvd (US-20)"],
    },
    vehicleTypes: ["car"],
    attribution: attr("low", ["bills-parking", "arenacapacity", "parkingaccess", "buffnews-lots", "lotlizard-editorial"], `Lot name and entry directions from the Bills' parking page; side of Abbott Road from third-party guides. ${PIN_NOTE}`),
  };
}

const YELLOW_BRICK_BOOKING = { url: "https://yellowbrickparkinglot.com/", partner: "Yellow Brick Parking", isAffiliate: false };
const YELLOW_BRICK_PAYMENT: PaymentPolicy = {
  accepted: [],
  reportedAt: "2026-10-30",
  notes: "Guaranteed reservations through the operator; mobile or printed passes accepted. All sales are final and nonrefundable. Accepted payment methods and on-arrival sales aren't stated.",
  attribution: attr("medium", ["yellowbrick-faq", "yellowbrick-site"]),
};
const YELLOW_BRICK_FEATURES: ParkingFacility["features"] = {
  restrooms: { state: "available", reportedAt: "2026-10-30", notes: "Portable toilets in all three lots.", attribution: attr("medium", ["yellowbrick-faq"]) },
  ev_charging: { state: "unavailable", reportedAt: "2026-10-30", notes: "The operator says there is no EV charging.", attribution: attr("medium", ["yellowbrick-faq"]) },
};
const YELLOW_BRICK_TAILGATE = fact<boolean | "unknown">(true, "medium", ["yellowbrick-faq"], "Tailgating permitted within the operator's space restrictions.");
const YELLOW_BRICK_TAILGATE_RULES = "Small grills, tables and chairs allowed. Canopies up to 10×10 ft that partly cover the vehicle and reach no more than 6 ft past it. No ground fires, fireworks, loud music or karaoke (operator rules).";

/** The operator's "starting at" price for every event it had on sale, across its lots (not a lot-specific price). */
function yellowBrickCurrent(lot: string): PriceObservation {
  return {
    id: `${lot}-2026-12-21-from`,
    min: 70,
    max: 70,
    vehicle: "car",
    eventKind: "any",
    season: "2026",
    observedAt: "2026-12-21",
    paymentNotes: "\"Starting at $70\" for every event on sale on Dec 21, 2026: Bills vs. Jets and four June 2027 concerts. An extra space for tents or tailgating is another $70, and overnight car parking is $90 for the Jets game. Season passes are sold out.",
    scope: "area",
    attribution: attr("medium", ["yellowbrick-site", "yellowbrick-jets"], "Operator's starting price across its lots; not specific to this lot."),
  };
}

/** The operator's advertised "starting at" price for one event, across its lots (not a lot-specific price). */
function yellowBrickRavens(lot: string): PriceObservation {
  return {
    id: `${lot}-2026-11-01-from`,
    min: 70,
    max: 70,
    vehicle: "car",
    eventKind: "nfl_regular",
    season: "2026",
    observedAt: "2026-10-30",
    paymentNotes: "Advertised as \"starting at $70\" for Bills vs. Ravens (Nov 1, 2026); reserved through the operator. Kept as price history.",
    scope: "area",
    attribution: attr("medium", ["yellowbrick-site"], "Operator's starting price across its lots for one game; not specific to this lot."),
  };
}

/** DIBS (event-parking marketplace): what each host's listing showed for Bills vs. Jets on 2026-12-21. */
const DIBS_BOOKING = { url: "https://www.dibs-parking.com/venue/highmark-stadium", partner: "DIBS", isAffiliate: false };
const DIBS_ACCESS = fact<AccessLevel>("public", "medium", ["dibs-jets"], "Anyone can reserve it on DIBS.");
const DIBS_TAILGATE = fact<boolean | "unknown">(true, "medium", ["dibs-jets"], "The listing says tailgating is allowed.");
const DIBS_ATTRIBUTION = attr("medium", ["dibs-jets"], "Host's listing on DIBS; not field-verified by LotLizard.");
const DIBS_PAYMENT: PaymentPolicy = {
  accepted: [],
  reportedAt: "2026-12-21",
  notes: "Reserved and paid for on DIBS, which adds a service fee at checkout. Accepted payment methods and drive-up sales aren't stated.",
  attribution: attr("medium", ["dibs-jets"]),
};
function dibsJets(lot: string, amount: number): PriceObservation {
  return {
    id: `${lot}-2027-01-jets`,
    min: amount,
    max: amount,
    vehicle: "car",
    eventKind: "nfl_regular",
    season: "2026",
    observedAt: "2026-12-21",
    paymentNotes: "Listed on DIBS for Bills vs. Jets (Week 18), before the service fee. Other games may cost more or less.",
    attribution: attr("medium", ["dibs-jets"], "This lot's own listed price for one game."),
  };
}
/** DIBS's walking estimate to the stadium. */
function dibsWalk(minutes: number, miles: string) {
  return fact(minutes, "low", ["dibs-jets"], `DIBS's estimate for ${miles} miles to the stadium; not measured by LotLizard.`);
}

/** The same DIBS listings, read again on 2026-12-31 for the lots added that day. */
const DIBS_1231_ACCESS = fact<AccessLevel>("public", "medium", ["dibs-jets-1231"], "Anyone can reserve it on DIBS.");
const DIBS_1231_ATTRIBUTION = attr("medium", ["dibs-jets-1231"], "Host's listing on DIBS; not field-verified by LotLizard.");
const DIBS_1231_PAYMENT: PaymentPolicy = { ...DIBS_PAYMENT, reportedAt: "2026-12-31", attribution: attr("medium", ["dibs-jets-1231"]) };
const DIBS_1231_NO_TAILGATE_INFO = fact<boolean | "unknown">("unknown", "unverified", ["lotlizard-editorial"], "The listing doesn't say.");
function dibsJets1231(lot: string, amount: number): PriceObservation {
  return {
    ...dibsJets(lot, amount),
    observedAt: "2026-12-31",
    attribution: attr("medium", ["dibs-jets-1231"], "This lot's own listed price for one game."),
  };
}
function dibsWalk1231(minutes: number, miles: string) {
  return fact(minutes, "low", ["dibs-jets-1231"], `DIBS's estimate for ${miles} miles to the stadium; not measured by LotLizard.`);
}

function wingsPrice(vehicle: "car" | "rv" | "bus" | "limo", amount: number, paymentNotes: string): PriceObservation {
  return {
    id: `wings-meeting-place-2026-${vehicle}`,
    min: amount,
    max: amount,
    vehicle,
    eventKind: "nfl_regular",
    season: "2026",
    observedAt: "2026-12-21",
    paymentNotes,
    attribution: attr("medium", ["wings-parking"], "The operator's posted rate. Its page refers to \"this football season\" without naming the year."),
  };
}

export const HIGHMARK_FACILITIES: ParkingFacility[] = [
  officialLot("platinum-lot", "Platinum Lot", "west", { lat: 42.7748, lng: -78.7928 }, "Approach on Southwestern Blvd (Route 20) from the west and turn right onto Platinum Dr. There is no access from Big Tree Rd."),
  officialLot("gold-lot", "Gold Lot", "west", { lat: 42.7712, lng: -78.7948 }, "Approach on Big Tree Rd (Route 20A) from the west and turn left onto Gold Dr."),
  officialLot("gray-lot", "Gray Lot", "west", { lat: 42.7738, lng: -78.7968 }, "Approach on Abbott Rd from the south and turn left onto Gray Dr. There is no access from Big Tree Rd."),
  officialLot("bronze-lot", "Bronze Lot", "west", { lat: 42.7698, lng: -78.7922 }, "Approach on Southwestern Blvd (Route 20) from the west and turn right onto Bronze Dr. There is no access from Big Tree Rd or Abbott Rd."),
  officialLot("white-lot", "White Lot", "east", { lat: 42.7766, lng: -78.7858 }, "Approach on Southwestern Blvd (Route 20) from the east and turn left onto Orange Dr. There is no access from Abbott Rd."),
  officialLot("orange-lot", "Orange Lot", "east", { lat: 42.7781, lng: -78.7884 }, "Approach on Southwestern Blvd (Route 20) from the east and turn left onto Orange Dr. There is no access from Abbott Rd."),
  officialLot("blue-lot", "Blue Lot", "east", { lat: 42.7726, lng: -78.7848 }, "Approach on Big Tree Rd (Route 20A) from the east and turn right onto Fieldhouse Dr. There is no access from Abbott Rd."),
  officialLot("green-lot", "Green Lot", "east", { lat: 42.7702, lng: -78.7868 }, "Approach on Big Tree Rd (Route 20A) from the east and turn right onto Fieldhouse Dr."),
  {
    id: "highmark-blue-ada",
    slug: "blue-ada-lot",
    venueId: VENUE_ID,
    name: "Blue ADA Lot",
    type: "ada",
    operator: "Buffalo Bills",
    access: fact<AccessLevel>("pass_required", "medium", ["bills-accessibility", "wgrz-opener-traffic"], "A valid disability parking placard is required (the Bills' accessible-parking guide, written for the same ADA lots before they were renamed for 2026)."),
    entrance: {
      instructions:
        "Approach on Big Tree Rd (Route 20A) from the east and turn right onto Fieldhouse Dr, following traffic control. There is no access from Abbott Rd. First-come, first-served for vehicles with a valid disability parking placard.",
      verification: "unverified",
      reportedAt: "2026-09-15",
      attribution: attr("medium", ["wgrz-opener-traffic", "wgrz-ravens-traffic", "bills-parking", "bills-accessibility"], "2026 Erie County Sheriff game releases and the Bills' parking page agree on this route; the ADA lots are the former Lot 2 ADA (reached from Route 20A), renamed for 2026. An earlier open-practice notice gave the reverse. Fieldhouse Dr is a stadium road that map apps may not show. Placard rule from the Bills' accessible-parking guide."),
    },
    location: { lat: 42.7714, lng: -78.7862, precision: "approximate" },
    description: "Accessible parking, first-come, first-served. Access only from Fieldhouse Dr via Big Tree Rd. ADA lots are the exception to pre-purchase.",
    prices: [],
    payment: adaPayment,
    amenities: fact<ParkingFacility["amenities"]["value"]>([], "unverified", ["lotlizard-editorial"]),
    features: {
      ada: {
        state: "available",
        reportedAt: "2026-09-15",
        notes: "Designated accessible lot, first-come, first-served.",
        attribution: attr("medium", ["wgrz-opener-traffic", "bills-parking"]),
      },
    },
    tailgating: { allowed: fact<boolean | "unknown">(true, "high", ["bills-parking"], "All tailgating must fit inside your ADA space's striping; never in the crosshatched access aisles.") },
    exit: { routes: ["Fieldhouse Dr → Big Tree Rd"] },
    vehicleTypes: ["car"],
    attribution: attr("medium", ["wgrz-opener-traffic"], `Erie County Sheriff release for the 2026 home opener. ${PIN_NOTE}`),
  },
  {
    id: "highmark-white-ada",
    slug: "white-ada-lot",
    venueId: VENUE_ID,
    name: "White ADA Lot",
    type: "ada",
    operator: "Buffalo Bills",
    access: fact<AccessLevel>("pass_required", "medium", ["bills-accessibility", "wgrz-opener-traffic"], "A valid disability parking placard is required (the Bills' accessible-parking guide, written for the same ADA lots before they were renamed for 2026)."),
    entrance: {
      instructions:
        "Approach on Southwestern Blvd (Route 20) from the east, then turn onto Orange Dr, following traffic control. There is no access from Abbott Rd. First-come, first-served for vehicles with a valid disability parking placard.",
      verification: "unverified",
      reportedAt: "2026-09-15",
      attribution: attr("medium", ["wgrz-opener-traffic", "wgrz-ravens-traffic", "bills-parking", "bills-accessibility"], "2026 Erie County Sheriff game releases and the Bills' parking page agree on this route; the ADA lots are the former Lot 6 ADA (reached from Route 20), renamed for 2026. An earlier open-practice notice gave the reverse. Orange Dr is a stadium road that map apps may not show. Placard rule from the Bills' accessible-parking guide."),
    },
    location: { lat: 42.7774, lng: -78.7870, precision: "approximate" },
    description: "Accessible parking, first-come, first-served. Access only from Orange Dr via Southwestern Blvd.",
    prices: [],
    payment: adaPayment,
    amenities: fact<ParkingFacility["amenities"]["value"]>([], "unverified", ["lotlizard-editorial"]),
    features: {
      ada: {
        state: "available",
        reportedAt: "2026-09-15",
        notes: "Designated accessible lot, first-come, first-served.",
        attribution: attr("medium", ["wgrz-opener-traffic", "bills-parking"]),
      },
    },
    tailgating: { allowed: fact<boolean | "unknown">(true, "high", ["bills-parking"], "All tailgating must fit inside your ADA space's striping; never in the crosshatched access aisles.") },
    exit: { routes: ["Orange Dr → Southwestern Blvd (US-20)"] },
    vehicleTypes: ["car"],
    attribution: attr("medium", ["wgrz-opener-traffic"], `Erie County Sheriff release for the 2026 home opener. ${PIN_NOTE}`),
  },
  {
    id: "highmark-rv",
    slug: "rv-lot",
    venueId: VENUE_ID,
    name: "Official RV Lot",
    type: "official_lot",
    operator: "Buffalo Bills",
    description: "For Bills home games only, not concerts. RVs enter between 8:00 AM and 10:00 PM the day before the game; there is no game-day entry, and no leaving and re-entering on game day. Portable toilets, but no power or septic service. Quiet hours start at 10:00 PM. The exact location isn't confirmed, so it is not pinned on the map.",
    access: officialAccess,
    entrance: {
      instructions: "Entry is off Southwestern Blvd (Route 20), 8:00 AM to 10:00 PM the day before the game. No lining up along Southwestern Blvd.",
      verification: "unverified",
      reportedAt: "2026-12-21",
      attribution: attr("high", ["bills-parking"]),
    },
    prices: [],
    payment: officialPrepay,
    amenities: fact<ParkingFacility["amenities"]["value"]>(["rv_friendly", "tailgate_area"], "medium", ["bills-parking"]),
    features: {
      restrooms: { state: "available", reportedAt: "2026-12-21", notes: "Portable toilets in the lot.", attribution: attr("high", ["bills-parking"]) },
    },
    tailgating: { allowed: officialTailgate },
    exit: { notes: "RVs can't leave until 2 hours after the game and must be out by 2:00 PM the next day." },
    vehicleTypes: ["rv"],
    attribution: attr("medium", ["bills-parking"], "Hours and rules from the Bills' parking page. Location unknown."),
  },
  {
    id: "highmark-bus-limo",
    slug: "bus-limo-lot",
    venueId: VENUE_ID,
    name: "Bus & Limo Lot",
    type: "official_lot",
    operator: "Buffalo Bills",
    access: fact<AccessLevel>("pass_required", "medium", ["bills-parking"], "Advance permit from the Bills Ticket Office required; vehicles without one are turned away."),
    location: { lat: 42.7801, lng: -78.7893, precision: "approximate" },
    description: "Advance permit from the Bills Ticket Office required; vehicles without a permit are turned away. Only limos carrying 11 or fewer may tailgate. Sprinter vans park here too and need a pass in advance. Location reported along Southwestern Blvd in 2025 and may have changed.",
    prices: [
      {
        id: "bus-lot-2026",
        min: 150,
        max: 150,
        vehicle: "bus",
        eventKind: "nfl_regular",
        season: "2026",
        observedAt: "2026-12-19",
        paymentNotes: "Parking only. Two guides put the package with Tailgate Village access at about $350 per vehicle.",
        attribution: attr("low", ["arenacapacity", "tickpick-tailgate"], "Two third-party guides; the Bills don't publish a price."),
      },
    ],
    payment: {
      accepted: [],
      timing: "prepay_required",
      reportedAt: "2026-10-29",
      notes: "Advance permit from the Bills Ticket Office required; vehicles without one are turned away. Accepted payment methods not documented.",
      attribution: attr("medium", ["bills-parking"]),
    },
    amenities: fact<ParkingFacility["amenities"]["value"]>([], "unverified", ["lotlizard-editorial"]),
    tailgating: { allowed: fact<boolean | "unknown">(true, "medium", ["bills-parking"], "Limos with 11 or fewer passengers only.") },
    exit: { routes: ["Southwestern Blvd (US-20)"], notes: "Buses and limos can't leave until 1 hour after the game." },
    vehicleTypes: ["bus", "limo"],
    attribution: attr("low", ["bills-parking", "wgrz-opener-traffic"], `Location from a 2025 report. ${PIN_NOTE}`),
  },
  {
    id: "highmark-vip-tailgate",
    slug: "bills-vip-tailgate",
    venueId: VENUE_ID,
    name: "Bills VIP Tailgate",
    type: "official_lot",
    operator: "Buffalo Bills",
    description: "Paid, hosted tailgate experience across from Gate E on Abbott Rd. Not pinned until the exact location is confirmed.",
    prices: [],
    amenities: fact<ParkingFacility["amenities"]["value"]>(["tailgate_area"], "medium", ["bills-parking"]),
    tailgating: { allowed: fact<boolean | "unknown">(true, "medium", ["bills-parking"]) },
    exit: {},
    vehicleTypes: ["car"],
    attribution: attr("medium", ["bills-parking"]),
  },
  {
    id: "highmark-nfta-gde",
    slug: "nfta-game-day-express",
    venueId: VENUE_ID,
    name: "NFTA Game Day Express (shuttle)",
    type: "shuttle",
    operator: "NFTA Metro",
    location: { lat: 42.7793, lng: -78.7912, precision: "approximate" },
    description: "Express bus from Eastern Hills Mall, Metropolitan Transportation Center, Niagara Falls Transportation Center, Thruway Plaza, University Station and Utica Rail Station to the new Transit Center near Abbott Rd & Southwestern Blvd. Service dates vary — check NFTA per game.",
    prices: [
      {
        id: "nfta-gde-2026",
        min: 5,
        max: 5,
        vehicle: "car",
        eventKind: "nfl_regular",
        season: "2026",
        observedAt: "2026-10-29",
        paymentNotes: "Per person, one way. Exact cash or Token Transit; Metro passes and MetGo not accepted.",
        attribution: attr("medium", ["nfta-gde"]),
      },
    ],
    payment: {
      accepted: ["cash", "other"],
      otherDescription: "Token Transit mobile ticket",
      timing: "pay_on_arrival",
      reportedAt: "2026-10-29",
      notes: "$5 per person one way. Exact cash when boarding, or a Token Transit ticket. Metro passes and MetGo are not accepted.",
      attribution: attr("medium", ["nfta-gde"]),
    },
    // The transit hub's 2,500 sq ft canopy covers bus boarding, not parking, so "covered parking" stays unknown.
    amenities: fact<ParkingFacility["amenities"]["value"]>(["shuttle_service"], "medium", ["nfta-gde", "wkbw-transit-hub"], "Transit hub has a 2,500 sq ft boarding canopy."),
    tailgating: { allowed: fact<boolean | "unknown">(false, "medium", ["nfta-gde"], "Shuttle — no vehicle at the stadium.") },
    exit: { notes: "Return buses depart from the Transit Center after the game." },
    vehicleTypes: [],
    attribution: attr("medium", ["nfta-gde", "wkbw-transit-hub"], PIN_NOTE),
  },
  {
    id: "highmark-rideshare",
    slug: "rideshare-zone",
    venueId: VENUE_ID,
    name: "Rideshare Pickup / Drop-off",
    type: "rideshare_zone",
    location: { lat: 42.7816, lng: -78.8003, precision: "approximate" },
    description: "Reported at the west end of the former SUNY Erie (ECC) South Campus, reached from Southwestern Blvd. Reportedly no pickups on Abbott Rd, Big Tree Rd or in stadium lots. Not confirmed by an official source for the new stadium.",
    prices: [],
    amenities: fact<ParkingFacility["amenities"]["value"]>([], "unverified", ["lotlizard-editorial"]),
    tailgating: { allowed: fact<boolean | "unknown">(false, "low", ["prked-lions"]) },
    exit: { routes: ["Southwestern Blvd (US-20)"] },
    vehicleTypes: [],
    attribution: attr("low", ["prked-lions", "parkingaccess"], PIN_NOTE),
  },
  {
    id: "highmark-hammers-lot",
    slug: "hammers-lot",
    venueId: VENUE_ID,
    name: "Hammer's Lot",
    type: "private_lot",
    ownership: fact<Ownership>("private", "medium", ["wkbw-hammers-2024", "audacy-hammers"], "Privately owned by the same owner for about 40 years, per local media."),
    access: fact<AccessLevel>("public", "low", ["prked-patriots"], "A single 2026 third-party listing says first-come, first-served, paid on arrival."),
    address: "4170 Abbott Rd, Orchard Park, NY 14127",
    location: { lat: 42.7681, lng: -78.7881, precision: "approximate" },
    description: "Famous private tailgate lot next to the stadium near Big Tree Rd, run by the same owner for about 40 years. Reported open and busy for the 2026 opener. Private lots are not covered by Bills tailgate rules.",
    prices: [
      {
        id: "hammers-2026-prked",
        min: 40,
        max: 60,
        vehicle: "car",
        eventKind: "nfl_regular",
        season: "2026",
        observedAt: "2026-10-04",
        paymentNotes: "Reported cash or Venmo, first-come, first-served.",
        attribution: attr("low", ["prked-patriots"], "Single third-party report."),
      },
    ],
    payment: {
      accepted: ["cash", "venmo"],
      timing: "pay_on_arrival",
      reportedAt: "2026-10-04",
      notes: "Reported first-come, first-served, paid at the lot.",
      attribution: attr("low", ["prked-patriots"], "Single third-party report; not yet verified by LotLizard or the owner."),
    },
    amenities: fact<ParkingFacility["amenities"]["value"]>(["tailgate_area"], "low", ["audacy-hammers"]),
    tailgating: {
      allowed: fact<boolean | "unknown">(true, "medium", ["audacy-hammers", "wkbw-hammers-2024"]),
      atmosphere: fact(5, "low", ["audacy-hammers", "wkbw-hammers-2024", "lotlizard-editorial"], "Editorial rating based on media coverage of a long-running, famous tailgate lot. Not a measured score."),
    },
    exit: { routes: ["Abbott Rd → Big Tree Rd (one-way post-game)"] },
    vehicleTypes: ["car"],
    attribution: attr(
      "medium",
      ["audacy-hammers", "wkbw-hammers-2024", "prked-patriots", "billsfans-tailgating"],
      `Address from a third-party listing. One fan guide reports a March 2026 change of ownership with 2026 operations unconfirmed; 2026 home-opener coverage describes the lot open under its long-time owner. ${PIN_NOTE}`,
    ),
  },
  {
    id: "highmark-gorilla-parking",
    slug: "gorilla-parking",
    venueId: VENUE_ID,
    name: "Gorilla Parking",
    type: "private_lot",
    ownership: fact<Ownership>("private", "low", ["facebook-gorilla"], "Described as a private lot on its own Facebook page; not independently confirmed."),
    access: fact<AccessLevel>("public", "low", ["facebook-gorilla"], "Its Facebook page reportedly advertises seasonal spots for the Bills 2026 preseason and regular season; not yet confirmed directly with the operator."),
    address: "4177 Abbott Rd, Orchard Park, NY 14127",
    location: { lat: 42.7677, lng: -78.7869, precision: "approximate" },
    description: "Private lot at the corner of Abbott Rd and Allen St. Its website says it holds up to 70 cars and has a party barn that can be rented. Its Facebook page reportedly advertises seasonal spots for the 2026 Bills season. No lot-specific price is published.",
    prices: [
      {
        id: "abbott-area-2026",
        min: 60,
        max: 70,
        vehicle: "car",
        eventKind: "nfl_regular",
        season: "2026",
        observedAt: "2026-10-04",
        paymentNotes: "Cash typical for private lots.",
        scope: "area",
        attribution: attr("low", ["prked-patriots", "arenacapacity"], "Area range for private lots on Abbott Rd — not specific to this lot."),
      },
    ],
    amenities: fact<ParkingFacility["amenities"]["value"]>([], "unverified", ["lotlizard-editorial"]),
    tailgating: { allowed: fact<boolean | "unknown">("unknown", "unverified", ["lotlizard-editorial"]) },
    exit: { routes: ["Abbott Rd"] },
    vehicleTypes: ["car"],
    attribution: attr("medium", ["gorilla-site", "facebook-gorilla", "billsfans-tailgating"], `Address and capacity from the operator's own website. ${PIN_NOTE}`),
  },
  {
    id: "highmark-yellow-brick",
    slug: "yellow-brick-parking",
    venueId: VENUE_ID,
    name: "Yellow Brick Parking",
    aliases: ["Yellow Brick Parking Lot 1", "Yellow Brick Lot 1"],
    aliasesAttribution: attr("low", ["coparking-yellowbrick"], "The operator runs three numbered lots; it doesn't say which number this address is. \"Lot 1\" comes from an aggregator listing."),
    type: "private_lot",
    operator: "Yellow Brick Parking",
    ownership: fact<Ownership>("private", "low", ["coparking-yellowbrick"], "Listed as a private lot by a parking aggregator."),
    access: fact<AccessLevel>("public", "medium", ["yellowbrick-site", "yellowbrick-faq"], "Regular-size vehicles with a valid Yellow Brick pass can use any of the three lots, subject to availability."),
    address: "5265 Big Tree Rd, Orchard Park, NY 14127",
    location: { lat: 42.7662, lng: -78.7812, precision: "approximate" },
    description:
      "The operator's main published address. Yellow Brick runs three adjacent lots on Big Tree Rd; a valid pass works in any of them for regular-size vehicles, subject to availability (RVs, oversized vehicles and overnight parking use Lot 2). Lots open four hours before events. The operator estimates a 5–10 minute walk to the stadium (operator's estimate, not measured by LotLizard).",
    prices: [yellowBrickCurrent("yellow-brick-lot-1"), yellowBrickRavens("yellow-brick-lot-1")],
    payment: YELLOW_BRICK_PAYMENT,
    amenities: fact<ParkingFacility["amenities"]["value"]>(["tailgate_area"], "medium", ["yellowbrick-faq"], "Tailgating permitted within the operator's stated space restrictions."),
    features: YELLOW_BRICK_FEATURES,
    tailgating: { allowed: YELLOW_BRICK_TAILGATE, notes: YELLOW_BRICK_TAILGATE_RULES },
    exit: { routes: ["Big Tree Rd eastbound to Route 219 (one-way post-game)"] },
    vehicleTypes: ["car"],
    booking: YELLOW_BRICK_BOOKING,
    attribution: attr("medium", ["yellowbrick-site", "yellowbrick-faq", "yellowbrick-about"], `Operator's own website (home, FAQ and About pages). ${PIN_NOTE}`),
  },
  {
    id: "highmark-dannys-south",
    slug: "dannys-south",
    venueId: VENUE_ID,
    name: "Danny's South",
    type: "private_lot",
    ownership: fact<Ownership>("private", "medium", ["dannys-tailgates"], "The restaurant advertises tailgating in \"our lot\"."),
    access: fact<AccessLevel>("public", "medium", ["yahoo-preseason-parking", "dannys-tailgates"], "The restaurant advertises car, bus and RV parking for all home games. Limos, buses and campers need a reservation, per the owner."),
    address: "4300 Abbott Rd, Orchard Park, NY 14127",
    description:
      "Restaurant at the corner of Abbott Rd and Big Tree Rd, open for all Bills home games, with parking and tailgating in its own lot and food available on site. The restaurant says it is a 5-minute walk to the stadium (its own estimate, not measured by LotLizard). Reserve ahead for a limo, bus or camper. Not pinned until the vehicle entrance is confirmed.",
    prices: [
      {
        id: "dannys-2026",
        min: 60,
        max: 60,
        vehicle: "car",
        eventKind: "nfl_regular",
        season: "2026",
        observedAt: "2026-08-15",
        paymentNotes: "Quoted by the owner before the Aug 15, 2026 preseason game. Regular-season prices may differ; confirm before you go.",
        attribution: attr("medium", ["yahoo-preseason-parking", "parkingaccess"], "Owner's quote in local news coverage."),
      },
    ],
    amenities: fact<ParkingFacility["amenities"]["value"]>(["tailgate_area", "food_vendors", "rv_friendly"], "medium", ["dannys-tailgates"], "Car, bus and RV parking with food delivered to your tailgate, per the restaurant."),
    tailgating: { allowed: fact<boolean | "unknown">(true, "medium", ["dannys-tailgates"], "The restaurant advertises tailgating in its lot on home game days.") },
    exit: {},
    vehicleTypes: ["car", "bus", "rv", "limo"],
    attribution: attr("medium", ["dannys-tailgates", "dannys-site", "yahoo-preseason-parking", "visitbuffalo-dannys"], "Address and game-day parking from the restaurant's own website; price from its owner in local news."),
  },
  {
    id: "highmark-big-g",
    slug: "big-g-lot",
    venueId: VENUE_ID,
    name: "Big G's Lot",
    aliases: ["Big G Properties", "Big G's"],
    aliasesAttribution: attr("medium", ["bigg-site"], "Names used on the operator's website."),
    type: "private_lot",
    operator: "Big G Properties",
    ownership: fact<Ownership>("private", "medium", ["bigg-site"], "Describes itself as a family-owned parking operation."),
    access: fact<AccessLevel>("public", "medium", ["bigg-site"], "First come, first served."),
    address: "5375 Big Tree Rd, Orchard Park, NY 14127",
    description:
      "Family-owned lot on Big Tree Rd with room for more than 160 vehicles, none blocked in, per the operator. Opens four hours before events, first come, first served. The operator says it is about 450 ft from its front-yard access to the stadium's pedestrian entry area (operator's claim, not a verified walking route). No event price is published. Not pinned until the vehicle entrance is confirmed.",
    prices: [],
    amenities: fact<ParkingFacility["amenities"]["value"]>(["tailgate_area", "lighting"], "medium", ["bigg-site"], "Tailgating areas and lighting, per the operator."),
    features: {
      restrooms: {
        state: "available",
        reportedAt: "2026-10-30",
        notes: "Portable toilets.",
        attribution: attr("medium", ["bigg-site"]),
      },
    },
    tailgating: { allowed: fact<boolean | "unknown">(true, "medium", ["bigg-site"], "The operator advertises tailgating areas.") },
    exit: {
      routes: ["Two exit lanes turning right toward eastbound traffic and Route 219 (per the operator)"],
      notes: "Exit layout as advertised by the operator; not observed by LotLizard. No exit-time data.",
    },
    vehicleTypes: ["car"],
    attribution: attr("medium", ["bigg-site"], "Operator's own website. Address from the operator."),
  },
  {
    id: "highmark-yellow-brick-lot-2",
    slug: "yellow-brick-parking-lot-2",
    venueId: VENUE_ID,
    name: "Yellow Brick Parking “Lot 2”",
    aliases: ["Yellow Brick Lot 2"],
    aliasesAttribution: attr("medium", ["yellowbrick-faq"], "Lot number and address given in the operator's FAQ."),
    type: "private_lot",
    operator: "Yellow Brick Parking",
    access: fact<AccessLevel>("public", "medium", ["yellowbrick-site", "yellowbrick-faq"], "Valid Yellow Brick pass required; RVs, oversized vehicles and overnight parking must use this lot."),
    address: "5241 Big Tree Rd, Orchard Park, NY 14127",
    description:
      "One of three adjacent Yellow Brick Parking lots on Big Tree Rd, and the one RVs, oversized vehicles and overnight parking must use. Overnight and RV arrivals the day before must arrive between 9 AM and 4 PM. No RV electric or water hookups. Lots open four hours before events. Not pinned until the entrance is confirmed.",
    prices: [
      yellowBrickCurrent("yellow-brick-lot-2"),
      yellowBrickRavens("yellow-brick-lot-2"),
      {
        id: "yellow-brick-lot-2-2027-01-jets-rv",
        min: 350,
        max: 350,
        vehicle: "rv",
        eventKind: "nfl_regular",
        season: "2026",
        observedAt: "2026-12-21",
        paymentNotes: "Overnight RV or camper parking for Bills vs. Jets, booked through the operator. RVs must use this lot.",
        attribution: attr("medium", ["yellowbrick-jets", "yellowbrick-faq"], "Price from the operator's booking page; the RV-to-Lot 2 rule from its FAQ."),
      },
      {
        id: "yellow-brick-2027-01-jets-limo",
        min: 350,
        max: 350,
        vehicle: "limo",
        eventKind: "nfl_regular",
        season: "2026",
        observedAt: "2026-12-21",
        paymentNotes: "\"Starting at $350\" for Bills vs. Jets. Limos up to 25 ft and 20 passengers only.",
        scope: "area",
        attribution: attr("medium", ["yellowbrick-jets"], "Operator's starting price; it doesn't say which lot limos use."),
      },
    ],
    payment: YELLOW_BRICK_PAYMENT,
    amenities: fact<ParkingFacility["amenities"]["value"]>(["rv_friendly", "tailgate_area"], "medium", ["yellowbrick-faq"], "The operator's designated RV and oversized-vehicle lot; no electric or water hookups."),
    features: YELLOW_BRICK_FEATURES,
    tailgating: { allowed: YELLOW_BRICK_TAILGATE, notes: YELLOW_BRICK_TAILGATE_RULES },
    exit: {},
    vehicleTypes: ["car", "rv", "limo"],
    booking: YELLOW_BRICK_BOOKING,
    attribution: attr("medium", ["yellowbrick-faq", "yellowbrick-site", "yellowbrick-about"], "Address from the operator's FAQ."),
  },
  {
    id: "highmark-ecc-south",
    slug: "former-ecc-south-campus",
    venueId: VENUE_ID,
    name: "Former ECC South Campus",
    aliases: ["ECC South", "SUNY Erie South Campus"],
    aliasesAttribution: attr("medium", ["bills-parking"], "The Bills call it the former ECC South Campus; the college is now SUNY Erie."),
    type: "independent",
    access: fact<AccessLevel>("public", "high", ["bills-parking", "bills-gameday"], "The Bills say no advance permit is required."),
    entrance: {
      instructions: "Enter the campus from Southwestern Blvd (Route 20) or Big Tree Rd (Route 20A).",
      verification: "unverified",
      reportedAt: "2026-12-21",
      attribution: attr("high", ["bills-parking", "bills-gameday"]),
    },
    description:
      "Additional fan parking the Bills point to on their parking page, where their own lots are listed as sold out. You don't need an advance permit. The Bills don't publish a price, payment methods or tailgating rules for it. Not pinned until the vehicle entrances are confirmed.",
    prices: [],
    amenities: fact<ParkingFacility["amenities"]["value"]>([], "unverified", ["lotlizard-editorial"]),
    tailgating: { allowed: fact<boolean | "unknown">("unknown", "unverified", ["lotlizard-editorial"]) },
    exit: {},
    vehicleTypes: ["car"],
    attribution: attr("high", ["bills-parking", "bills-gameday"], "The Bills' own parking and game-day pages."),
  },
  {
    id: "highmark-wings-meeting-place",
    slug: "wings-meeting-place",
    venueId: VENUE_ID,
    name: "Wings Meeting Place",
    type: "private_lot",
    operator: "The Wings Meeting Place",
    ownership: fact<Ownership>("private", "medium", ["wings-parking"], "The business advertises parking in \"our lot\"."),
    access: fact<AccessLevel>("public", "medium", ["wings-parking"], "First come, first served."),
    address: "3964 California Rd, Orchard Park, NY 14127",
    description:
      "Game-day parking on California Rd, east of the stadium, for cars, campers, limos and buses. First come, first served. It is farther out than the Abbott Rd lots; the walking time isn't published. Not pinned until the vehicle entrance is confirmed.",
    prices: [
      wingsPrice("car", 30, "First come, first served."),
      wingsPrice("rv", 200, "Per camper, plus $20 for each extra day."),
      wingsPrice("bus", 250, "$250 and up, depending on vehicle size."),
      wingsPrice("limo", 250, "$250 and up, depending on vehicle size."),
    ],
    amenities: fact<ParkingFacility["amenities"]["value"]>(["rv_friendly"], "medium", ["wings-parking"], "Camper parking with a rate for extra days."),
    tailgating: { allowed: fact<boolean | "unknown">("unknown", "unverified", ["lotlizard-editorial"]) },
    exit: {},
    vehicleTypes: ["car", "rv", "bus", "limo"],
    attribution: attr("medium", ["wings-parking", "billsfans-tailgating"], "Operator's own parking page."),
  },
  {
    id: "highmark-buffalo-premier",
    slug: "buffalo-premier",
    venueId: VENUE_ID,
    name: "Buffalo Premier",
    type: "private_lot",
    access: DIBS_ACCESS,
    address: "3968 Southwestern Blvd, Orchard Park, NY 14127",
    description:
      "Bookable lot on Southwestern Blvd, directly across the street from the stadium per its listing, which puts it 0.3 miles away. Opens 5 hours before kickoff and closes 2 hours after the game. Not pinned until the vehicle entrance is confirmed.",
    prices: [dibsJets("buffalo-premier", 150)],
    payment: DIBS_PAYMENT,
    amenities: fact<ParkingFacility["amenities"]["value"]>(["lighting", "tailgate_area"], "medium", ["dibs-jets"], "Listed as well lit with tailgating allowed."),
    tailgating: { allowed: DIBS_TAILGATE },
    exit: {},
    vehicleTypes: ["car"],
    booking: DIBS_BOOKING,
    attribution: DIBS_ATTRIBUTION,
  },
  {
    id: "highmark-abbott-rd-parking",
    slug: "abbott-rd-parking",
    venueId: VENUE_ID,
    name: "Abbott Rd Parking",
    type: "private_lot",
    access: DIBS_ACCESS,
    address: "3598 Abbott Rd, Orchard Park, NY 14127",
    description:
      "Large bookable lot beside a house on Abbott Rd, north of the stadium, with a light tower and security cameras per its listing. Opens 5 hours before kickoff and closes 2 hours after the game. Not pinned until the vehicle entrance is confirmed.",
    walkMinutes: dibsWalk(18, "0.9"),
    prices: [dibsJets("abbott-rd-parking", 38)],
    payment: DIBS_PAYMENT,
    amenities: fact<ParkingFacility["amenities"]["value"]>(["lighting", "security", "tailgate_area"], "medium", ["dibs-jets"], "Listed as well lit with security cameras and tailgating allowed."),
    tailgating: { allowed: DIBS_TAILGATE },
    exit: {},
    vehicleTypes: ["car"],
    booking: DIBS_BOOKING,
    attribution: DIBS_ATTRIBUTION,
  },
  {
    id: "highmark-dans-lot",
    slug: "dans-lot",
    venueId: VENUE_ID,
    name: "Dan's Lot",
    type: "residential",
    access: DIBS_ACCESS,
    description:
      "Home driveway with a few bookable spots, just east of Abbott Rd and north of Southwestern Blvd. Opens 5 hours before kickoff and closes 2 hours after the game. The booking page gives the exact address.",
    walkMinutes: dibsWalk(12, "0.6"),
    prices: [dibsJets("dans-lot", 40)],
    payment: DIBS_PAYMENT,
    amenities: fact<ParkingFacility["amenities"]["value"]>(["tailgate_area"], "medium", ["dibs-jets"]),
    tailgating: { allowed: DIBS_TAILGATE },
    exit: {},
    vehicleTypes: ["car"],
    booking: DIBS_BOOKING,
    attribution: DIBS_ATTRIBUTION,
  },
  {
    id: "highmark-bruces-lot",
    slug: "bruces-lot",
    venueId: VENUE_ID,
    name: "Bruce's Lot",
    type: "residential",
    access: DIBS_ACCESS,
    description:
      "Home driveway and lawn with a few bookable spots, just west of Abbott Rd and north of Southwestern Blvd. The host says cars are never double-parked, so you can leave when you want. Opens 5 hours before kickoff and closes 2 hours after the game. The booking page gives the exact address.",
    walkMinutes: dibsWalk(13, "0.6"),
    prices: [dibsJets("bruces-lot", 60)],
    payment: DIBS_PAYMENT,
    amenities: fact<ParkingFacility["amenities"]["value"]>([], "unverified", ["lotlizard-editorial"]),
    tailgating: { allowed: fact<boolean | "unknown">("unknown", "unverified", ["lotlizard-editorial"], "The listing doesn't say.") },
    exit: { notes: "The host says no car is blocked in." },
    vehicleTypes: ["car"],
    booking: DIBS_BOOKING,
    attribution: DIBS_ATTRIBUTION,
  },
  {
    id: "highmark-5156-lot",
    slug: "5156-lot",
    venueId: VENUE_ID,
    name: "5156 Lot",
    type: "residential",
    access: DIBS_ACCESS,
    description:
      "Home driveway and lawn with a few bookable spots, just west of Abbott Rd and north of Southwestern Blvd. The host says it is well lit with security cameras. Opens 5 hours before kickoff and closes 2 hours after the game. The booking page gives the exact address.",
    walkMinutes: dibsWalk(12, "0.6"),
    prices: [dibsJets("5156-lot", 85)],
    payment: DIBS_PAYMENT,
    amenities: fact<ParkingFacility["amenities"]["value"]>(["lighting", "security", "tailgate_area"], "medium", ["dibs-jets"], "Per the host's description."),
    tailgating: { allowed: DIBS_TAILGATE },
    exit: {},
    vehicleTypes: ["car"],
    booking: DIBS_BOOKING,
    attribution: DIBS_ATTRIBUTION,
  },
  {
    id: "highmark-lot-50",
    slug: "lot-50-pilger-pl",
    venueId: VENUE_ID,
    name: "Lot 50 (Pilger Pl)",
    type: "residential",
    access: fact<AccessLevel>("public", "medium", ["spothero-wildcard"], "Anyone can reserve it on SpotHero."),
    // The only price found is for a playoff game, so it stays in the text: `prices` would show it for every game.
    description:
      "Home lot on Pilger Pl, east of Abbott Rd near Hammer's Lot, bookable on SpotHero. For a possible Jan 17, 2027 wild-card game it was listed at $209 including fees on Dec 21, 2026; no regular-season price was on sale. The host says the lot opens at 8 AM for 1 PM games, is plowed, and suggests arriving before Abbott Rd closes. The booking page gives the exact address.",
    walkMinutes: fact(9, "low", ["spothero-wildcard"], "SpotHero's estimate for 0.4 miles to the stadium; not measured by LotLizard."),
    prices: [],
    payment: {
      accepted: ["card", "paypal", "mobile_wallet"],
      reportedAt: "2026-12-21",
      notes: "For reservations made on SpotHero, which are prepaid with free cancellation up to 24 hours before. Whether you can pay at the lot isn't stated.",
      attribution: attr("medium", ["spothero-wildcard"]),
    },
    amenities: fact<ParkingFacility["amenities"]["value"]>(["tailgate_area"], "low", ["spothero-wildcard"], "The host describes it as a tailgate spot."),
    features: {
      restrooms: { state: "available", reportedAt: "2026-12-21", notes: "Two portable toilets.", attribution: attr("medium", ["spothero-wildcard"]) },
    },
    tailgating: { allowed: fact<boolean | "unknown">(true, "low", ["spothero-wildcard"], "The host calls it an \"elite tailgate corner\"; no tailgating rules are listed.") },
    exit: {},
    vehicleTypes: ["car"],
    booking: { url: "https://spothero.com/destination/buffalo/highmark-stadium-parking", partner: "SpotHero", isAffiliate: false },
    attribution: attr("medium", ["spothero-wildcard"], "SpotHero listing with the host's own notes."),
  },
  {
    id: "highmark-big-tree-lot",
    slug: "big-tree-lot-p8135",
    venueId: VENUE_ID,
    name: "Big Tree Lot (Premium Parking P8135)",
    type: "private_lot",
    operator: "Premium Parking",
    access: fact<AccessLevel>("public", "medium", ["premium-p8135"], "Sold to the public on the operator's site."),
    address: "4297 Abbott Rd, Orchard Park, NY 14127",
    description:
      "Event lot on Abbott Rd that Premium Parking sells in advance or when you park, by license plate. The operator doesn't publish a game price; it shows when you book. Not pinned until the vehicle entrance is confirmed.",
    prices: [],
    payment: {
      accepted: [],
      notAccepted: ["cash"],
      timing: "advance_optional",
      reportedAt: "2026-12-31",
      notes: "Premium Parking lists the lot as cashless. Book ahead or pay when you park; which cards or apps are taken isn't stated.",
      attribution: attr("medium", ["premium-p8135"]),
    },
    amenities: fact<ParkingFacility["amenities"]["value"]>([], "unverified", ["lotlizard-editorial"]),
    tailgating: { allowed: fact<boolean | "unknown">("unknown", "unverified", ["lotlizard-editorial"], "The operator's page doesn't say.") },
    exit: {},
    vehicleTypes: ["car"],
    booking: { url: "https://www.premiumparking.com/P8135", partner: "Premium Parking", isAffiliate: false },
    attribution: attr("medium", ["premium-p8135"], "Operator's own page; not field-verified by LotLizard."),
  },
  {
    id: "highmark-parkorchard-stadium-mobil",
    slug: "parkorchard-stadium-mobil",
    venueId: VENUE_ID,
    name: "ParkOrchard (Stadium Mobil)",
    type: "private_lot",
    access: DIBS_1231_ACCESS,
    address: "3856 Southwestern Blvd, Orchard Park, NY 14127",
    description:
      "Paved, bookable lot at the Stadium Mobil on Southwestern Blvd, with a restroom, lights and security cameras per its listing. The host lists four exits and says cars aren't blocked in. Opens 5 hours before kickoff and closes 2 hours after the game. Not pinned until the vehicle entrance is confirmed.",
    walkMinutes: dibsWalk1231(7, "0.4"),
    prices: [dibsJets1231("parkorchard-stadium-mobil", 100)],
    payment: DIBS_1231_PAYMENT,
    amenities: fact<ParkingFacility["amenities"]["value"]>(["lighting", "security", "paved", "tailgate_area"], "medium", ["dibs-jets-1231"], "Listed as well lit and paved, with security cameras and tailgating allowed."),
    features: {
      restrooms: { state: "available", reportedAt: "2026-12-31", notes: "Per the host's listing.", attribution: attr("medium", ["dibs-jets-1231"]) },
    },
    tailgating: { allowed: fact<boolean | "unknown">(true, "medium", ["dibs-jets-1231"], "The listing says tailgating is allowed.") },
    exit: { notes: "The host lists four exits and says no car is blocked in." },
    vehicleTypes: ["car"],
    booking: DIBS_BOOKING,
    attribution: DIBS_1231_ATTRIBUTION,
  },
  {
    id: "highmark-red-zone-cash-lot",
    slug: "red-zone-cash-lot",
    venueId: VENUE_ID,
    name: "Cash lot beside the Red Zone tailgate",
    type: "private_lot",
    access: fact<AccessLevel>("public", "medium", ["gameday-hospitality"], "Described as a cash lot with spots available per car."),
    address: "3904 Abbott Rd, Orchard Park, NY 14127",
    addressAttribution: attr("low", ["gameday-hospitality"], "This is the tailgate's address; the lot is next to it."),
    description:
      "Cash-only lot next to Gameday Hospitality's Buffalo Red Zone tailgate on Abbott Rd, beside the stadium property. The tailgate company says parking there sells out quickly on game day. Who runs the lot isn't stated. Not pinned until the vehicle entrance is confirmed.",
    prices: [
      {
        id: "red-zone-cash-lot-2026-car",
        min: 60,
        max: 60,
        vehicle: "car",
        eventKind: "nfl_regular",
        season: "2026",
        observedAt: "2026-12-31",
        paymentNotes: "$60 per car, cash only, with an extra fee for larger vehicles, per the tailgate company next door.",
        attribution: attr("medium", ["gameday-hospitality"], "Published by the neighboring tailgate company for the 2026-27 season, not by the lot itself."),
      },
    ],
    payment: {
      accepted: ["cash"],
      reportedAt: "2026-12-31",
      notes: "Cash only, per the tailgate company next door.",
      attribution: attr("medium", ["gameday-hospitality"]),
    },
    amenities: fact<ParkingFacility["amenities"]["value"]>([], "unverified", ["lotlizard-editorial"]),
    tailgating: { allowed: fact<boolean | "unknown">("unknown", "unverified", ["lotlizard-editorial"], "The page covers the ticketed tailgate next door, not tailgating in this lot.") },
    exit: {},
    vehicleTypes: ["car"],
    attribution: attr("medium", ["gameday-hospitality"], "Described by the tailgate company next door; not field-verified by LotLizard."),
  },
  {
    id: "highmark-chadams-garage",
    slug: "chadams-bills-garage",
    venueId: VENUE_ID,
    name: "Chadams Bills Garage Bar House",
    type: "residential",
    access: DIBS_1231_ACCESS,
    description:
      "Home driveway on a side street near the stadium, with lights and security cameras per its listing. The host does double-park cars, so you may have to wait to leave. DIBS listed it at $38 before fees for the Jan 10, 2027 Jets game, sold out as of Dec 31, 2026. The booking page gives the exact address.",
    walkMinutes: dibsWalk1231(14, "0.6"),
    // Sold out for the only game listed, so the price stays in the text: in `prices` it would rank as a bookable lot.
    prices: [],
    payment: DIBS_1231_PAYMENT,
    amenities: fact<ParkingFacility["amenities"]["value"]>(["lighting", "security"], "medium", ["dibs-jets-1231"], "Listed as well lit with security cameras."),
    tailgating: { allowed: DIBS_1231_NO_TAILGATE_INFO },
    exit: { notes: "The host says cars are double-parked." },
    vehicleTypes: ["car"],
    booking: DIBS_BOOKING,
    attribution: DIBS_1231_ATTRIBUTION,
  },
  {
    id: "highmark-lisas-lot",
    slug: "lisas-lot",
    venueId: VENUE_ID,
    name: "Lisa's Lot",
    type: "residential",
    access: DIBS_1231_ACCESS,
    description:
      "Home driveway on a side street near the stadium. The host says a car may be parked in front of yours, so you may have to wait to leave. DIBS listed it at $30 before fees for the Jan 10, 2027 Jets game, sold out as of Dec 31, 2026. The booking page gives the exact address.",
    walkMinutes: dibsWalk1231(14, "0.6"),
    // Sold out, so no ranked price: see Chadams above.
    prices: [],
    payment: DIBS_1231_PAYMENT,
    amenities: fact<ParkingFacility["amenities"]["value"]>([], "unverified", ["lotlizard-editorial"]),
    tailgating: { allowed: DIBS_1231_NO_TAILGATE_INFO },
    exit: { notes: "The host says a car may be parked in front of yours." },
    vehicleTypes: ["car"],
    booking: DIBS_BOOKING,
    attribution: DIBS_1231_ATTRIBUTION,
  },
];
