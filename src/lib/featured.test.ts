import { describe, expect, it } from "vitest";
import { EVENTS } from "@/lib/data/events";
import { FACILITIES, SOURCES, VENUES } from "@/lib/data/catalog";
import { DEFAULT_PREFERENCES, rankFacilities } from "@/lib/ranking";
import { directionsLabel, directionsLinks } from "@/lib/directions";
import { FEATURED_VENUES, venueHighlights, venueProfile } from "@/lib/featured";

const venue = (slug: string) => VENUES.find((v) => v.slug === slug)!;
const lots = (slug: string) => FACILITIES.filter((f) => f.venueId === venue(slug).id);
const events = (slug: string) => EVENTS.filter((e) => e.venueId === venue(slug).id);

describe("featured pilot venues", () => {
  it("feature Highmark Stadium and KeyBank Center, both with parking data", () => {
    expect(FEATURED_VENUES.map((p) => p.slug)).toEqual(["highmark-stadium", "keybank-center"]);
    for (const p of FEATURED_VENUES) expect(lots(p.slug).length).toBeGreaterThan(0);
    expect(venueProfile("highmark-stadium")?.eventTypes).toEqual(["NFL"]);
    expect(venueProfile("keybank-center")?.eventTypes).toEqual(["NHL", "Concerts"]);
  });

  it("highlight what matters at each venue, counted from the data", () => {
    const hm = venueHighlights(venueProfile("highmark-stadium")!, venue("highmark-stadium"), lots("highmark-stadium"), events("highmark-stadium"));
    expect(hm.join(" | ")).toMatch(/Tailgating rules for \d+ lots/);
    expect(hm).toContain("Postgame traffic plan");
    expect(hm).toContain(`${events("highmark-stadium").length} games with sourced dates`);

    const kb = venueHighlights(venueProfile("keybank-center")!, venue("keybank-center"), lots("keybank-center"), events("keybank-center"));
    const garages = lots("keybank-center").filter((f) => f.type === "garage");
    expect(kb).toEqual([
      `${garages.length} garages and ramps compared`,
      `Estimated walk from ${garages.filter((f) => f.location).length} mapped ramps`,
      "Accessible parking confirmed at 1 ramp",
      "Event dates not listed yet",
    ]);
  });

  it("leave weakly sourced facts out of the headline", () => {
    // KeyBank's Metro Rail note comes from a low-confidence guide, so it isn't a card highlight.
    expect(venue("keybank-center").transit?.[0].attribution.confidence).toBe("low");
    const kb = venueHighlights(venueProfile("keybank-center")!, venue("keybank-center"), lots("keybank-center"), events("keybank-center"));
    expect(kb.join(" ")).not.toMatch(/Transit/);
  });

  it("don't invent KeyBank events, and source, date and explain every price", () => {
    expect(events("keybank-center")).toEqual([]);
    const priced = lots("keybank-center").filter((f) => f.prices.length);
    expect(priced.length).toBeGreaterThanOrEqual(29);
    for (const f of priced)
      for (const p of f.prices) {
        expect(p.observedAt, f.slug).toBe("2026-12-31");
        expect(p.attribution.sourceIds.length, f.slug).toBeGreaterThan(0);
        // Each note says which game or hours the price is for, and that events can differ.
        expect(p.attribution.notes, f.slug).toMatch(/(Other events may cost|other events may cost|different rates for some events)/);
        // Marketplace prices never rise above medium.
        const thirdParty = p.attribution.sourceIds.every((id) => SOURCES.find((s) => s.id === id)?.type === "third_party");
        if (thirdParty) expect(p.attribution.confidence, f.slug).toBe("medium");
      }
    // Unknown stays unknown.
    for (const slug of ["lecom-harborcenter-ramp", "one-seneca-ramp", "premium-p8021-aud-lot-1"]) expect(lots("keybank-center").find((f) => f.slug === slug)!.prices, slug).toEqual([]);
  });

  it("put a short walk first at KeyBank by default, unlike the balanced sort", () => {
    const kb = venue("keybank-center");
    const balanced = rankFacilities(kb, lots("keybank-center"), DEFAULT_PREFERENCES).filter((r) => r.rank !== null);
    const walkFirst = rankFacilities(kb, lots("keybank-center"), { ...DEFAULT_PREFERENCES, weights: venueProfile("keybank-center")!.defaultWeights! });
    const ranked = walkFirst.filter((r) => r.rank !== null);
    expect(ranked.length).toBeGreaterThanOrEqual(3);
    const averageWalk = (list: typeof ranked) => list.slice(0, 10).reduce((sum, r) => sum + r.walk!.minutes, 0) / 10;
    expect(averageWalk(ranked)).toBeLessThan(averageWalk(balanced));
    expect(ranked[0].walk!.minutes).toBeLessThanOrEqual(5);
    // Lots with no location or walk time stay unranked rather than guessed.
    const unplaced = walkFirst.filter((x) => !x.facility.location && !x.facility.walkMinutes);
    expect(unplaced.map((x) => x.facility.slug).sort()).toEqual(["augspurger-ramp", "fernbach-ramp", "turner-ramp"]);
    for (const r of unplaced) expect(r.rank).toBeNull();
    // Highmark keeps the balanced default.
    expect(venueProfile("highmark-stadium")?.defaultWeights).toBeUndefined();
  });
});

describe("KeyBank addresses and entrances", () => {
  it("routes to third-party addresses only with an 'unverified' label", () => {
    const thirdParty = (ids: string[]) => ids.every((id) => SOURCES.find((s) => s.id === id)?.type === "third_party");
    const addressed = lots("keybank-center").filter((x) => x.address && thirdParty(x.addressAttribution?.sourceIds ?? []));
    expect(addressed.length).toBeGreaterThan(0);
    for (const f of addressed) {
      expect(f.addressAttribution?.confidence).toBe("low");
      const d = directionsLinks(f);
      if (d) expect(directionsLabel(d)).toMatch(/not yet verified/);
    }
  });

  it("adds Premium Parking lots with approximate pins at most, and no surveyed entrances or covered claims", () => {
    const premium = lots("keybank-center").filter((f) => f.slug.startsWith("premium-"));
    expect(premium.map((f) => f.slug).sort()).toEqual([
      "premium-p8002-79-pearl",
      "premium-p8003-437-washington",
      "premium-p8011-26-mississippi",
      "premium-p8012-24-s-elmwood",
      "premium-p8013-bingham-church",
      "premium-p8014-150-bingham",
      "premium-p8017-80-church",
      "premium-p8018-160-court",
      "premium-p8019-64-exchange",
      "premium-p8021-aud-lot-1",
      "premium-p8022-commercial-perry",
      "premium-p8027-155-washington",
      "premium-p8048-139-scott",
      "premium-p8050-112-lower-terrace",
      "premium-p8051-65-lower-terrace",
      "premium-p8052-15-exchange",
      "premium-p8053-20-wilkeson",
      "premium-p8111-270-washington",
      "premium-p8112-187-franklin",
      "premium-p8139-191-scott",
      "premium-p8146-199-scott",
    ]);
    for (const f of premium) {
      expect(f.operator, f.slug).toBe("Premium Parking");
      if (f.location) expect(f.location.precision, f.slug).toBe("approximate");
      expect(f.entrance?.location, f.slug).toBeUndefined();
      expect(f.entrance?.verification ?? "unverified", f.slug).not.toBe("verified");
      // Covered is only ever claimed false, and only where a listing says "uncovered".
      expect(f.features?.covered?.state ?? "unknown", f.slug).not.toBe("available");
    }
  });

  it("publishes height limits only for the city ramps, from their operator", () => {
    const limits: Record<string, string> = { "adam-ramp": "6'9\"", "augspurger-ramp": "6'10\"", "fernbach-ramp": "6'9\"", "turner-ramp": "6'5\"" };
    for (const [slug, limit] of Object.entries(limits)) expect(lots("keybank-center").find((f) => f.slug === slug)!.description, slug).toContain(`clearance is ${limit}`);
    const ramps = lots("keybank-center").filter((f) => f.type === "garage" && !limits[f.slug]);
    for (const r of ramps) expect(r.description, r.slug).not.toMatch(/clearance/i);
  });

  it("doesn't route to a marketplace-only entrance address", () => {
    const lot = lots("keybank-center").find((f) => f.slug === "premium-p8146-199-scott")!;
    expect(lot.entrance).toMatchObject({ address: "229 Scott St, Buffalo, NY 14204", verification: "needs_review" });
    expect(directionsLinks(lot)?.basis).toBe("street_address");
  });

  it("claims covered parking only where a source says so, not because a facility is a ramp", () => {
    const covered = lots("keybank-center").filter((f) => f.features?.covered?.state === "available");
    expect(covered.map((f) => f.slug)).toEqual(["one-seneca-ramp"]);
  });

  it("gives the arena ramp its sourced entrance instruction, with no invented driveway", () => {
    const ramp = lots("keybank-center").find((f) => f.slug === "keybank-center-ramp")!;
    expect(ramp.entrance).toMatchObject({ instructions: expect.stringMatching(/Illinois Street/), verification: "unverified" });
    expect(ramp.entrance?.location).toBeUndefined();
    expect(ramp.entrance?.address).toBeUndefined();
  });
});
