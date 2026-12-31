import { describe, expect, it } from "vitest";
import { VENUES } from "@/lib/data/venues";
import { HIGHMARK_FACILITIES } from "@/lib/data/facilities/highmark";
import { SOURCES } from "@/lib/data/sources";
import { collectSourceIds } from "@/lib/data/repository";
import { isStreetAddress } from "@/lib/directions";

const sourceIds = new Set(SOURCES.map((s) => s.id));

describe("seed data integrity", () => {
  it("has unique venue and facility slugs", () => {
    expect(new Set(VENUES.map((v) => v.slug)).size).toBe(VENUES.length);
    expect(new Set(HIGHMARK_FACILITIES.map((f) => f.slug)).size).toBe(HIGHMARK_FACILITIES.length);
  });

  it("references only registered sources", () => {
    for (const venue of VENUES) {
      const facilities = HIGHMARK_FACILITIES.filter((f) => f.venueId === venue.id);
      for (const id of collectSourceIds(venue, facilities)) expect(sourceIds, `unknown source ${id}`).toContain(id);
    }
  });

  it("never marks pilot facts as verified without field verification", () => {
    // Nothing in the pilot has been field-checked yet; "verified" requires a lastVerifiedAt date.
    const all = HIGHMARK_FACILITIES.flatMap((f) => [f.attribution, ...f.prices.map((p) => p.attribution)]);
    for (const a of all) if (a.confidence === "verified") expect(a.lastVerifiedAt).toBeTruthy();
  });

  it("never lets editorial estimates rise above low confidence on their own", () => {
    for (const f of HIGHMARK_FACILITIES) {
      for (const a of [f.attribution, f.tailgating.allowed.attribution, f.amenities.attribution, ...f.prices.map((p) => p.attribution)]) {
        if (a.sourceIds.length === 1 && a.sourceIds[0] === "lotlizard-editorial") expect(["low", "unverified"]).toContain(a.confidence);
      }
    }
  });

  it("only maps facilities that belong to a known venue", () => {
    const ids = new Set(VENUES.map((v) => v.id));
    for (const f of HIGHMARK_FACILITIES) expect(ids).toContain(f.venueId);
  });
});

describe("Highmark private lots", () => {
  const privateLots = HIGHMARK_FACILITIES.filter((f) => f.type === "private_lot");
  const sourceType = new Map(SOURCES.map((s) => [s.id, s.type]));

  it("lists the twelve published private lots", () => {
    expect(privateLots.map((f) => f.slug).sort()).toEqual([
      "abbott-rd-parking",
      "big-g-lot",
      "big-tree-lot-p8135",
      "buffalo-premier",
      "dannys-south",
      "gorilla-parking",
      "hammers-lot",
      "parkorchard-stadium-mobil",
      "red-zone-cash-lot",
      "wings-meeting-place",
      "yellow-brick-parking",
      "yellow-brick-parking-lot-2",
    ]);
  });

  it("gives every private lot a street address and a non-editorial source", () => {
    for (const f of privateLots) {
      expect(f.address && isStreetAddress(f.address), `${f.slug} address`).toBe(true);
      expect(f.attribution.sourceIds.some((id) => sourceType.get(id) !== "editorial_estimate"), `${f.slug} source`).toBe(true);
    }
  });

  it("has no duplicate addresses", () => {
    const addresses = privateLots.map((f) => f.address);
    expect(new Set(addresses).size).toBe(addresses.length);
  });

  it("doesn't pin, rate the exit of, or invent a lot-level price for the lots added from 2026-10-30 research", () => {
    for (const slug of ["big-g-lot", "yellow-brick-parking-lot-2"]) {
      const f = HIGHMARK_FACILITIES.find((x) => x.slug === slug)!;
      expect(f.location, slug).toBeUndefined();
      expect(f.entrance, slug).toBeUndefined();
      expect(f.exit.rating, slug).toBeUndefined();
      expect(f.exit.directions, slug).toBeUndefined();
      expect(f.walkMinutes, slug).toBeUndefined();
      // Car prices are only the operator's own advertised starting price, marked as not lot-specific.
      for (const p of f.prices.filter((x) => x.vehicle === "car")) expect(p.scope, slug).toBe("area");
    }
    // RVs must use Yellow Brick's Lot 2, so its overnight RV rate is specific to that lot.
    const rv = HIGHMARK_FACILITIES.find((x) => x.slug === "yellow-brick-parking-lot-2")!.prices.find((p) => p.vehicle === "rv")!;
    expect(rv).toMatchObject({ min: 350, max: 350 });
    expect(rv.scope).toBeUndefined();
  });

  it("lists home driveways without a street address, but with a link to book", () => {
    const homes = HIGHMARK_FACILITIES.filter((f) => f.type === "residential");
    expect(homes.map((f) => f.slug).sort()).toEqual(["5156-lot", "bruces-lot", "chadams-bills-garage", "dans-lot", "lisas-lot", "lot-50-pilger-pl"]);
    for (const f of homes) {
      expect(f.address, f.slug).toBeUndefined();
      expect(f.location, f.slug).toBeUndefined();
      expect(f.booking?.url, f.slug).toMatch(/^https:/);
    }
  });

  it("doesn't pin the lots added from 2026-12-21 research, and dates and sources every price", () => {
    for (const slug of ["former-ecc-south-campus", "wings-meeting-place", "buffalo-premier", "abbott-rd-parking", "dans-lot", "bruces-lot", "5156-lot", "lot-50-pilger-pl"]) {
      const f = HIGHMARK_FACILITIES.find((x) => x.slug === slug)!;
      expect(f.location, slug).toBeUndefined();
      expect(f.exit.rating, slug).toBeUndefined();
      for (const p of f.prices) {
        expect(p.observedAt, slug).toBe("2026-12-21");
        expect(p.attribution.confidence, slug).toBe("medium");
      }
    }
  });

  it("doesn't pin the lots added from 2026-12-31 research, and dates and sources every price", () => {
    const prices: Record<string, number[]> = {};
    for (const slug of ["big-tree-lot-p8135", "parkorchard-stadium-mobil", "red-zone-cash-lot", "chadams-bills-garage", "lisas-lot"]) {
      const f = HIGHMARK_FACILITIES.find((x) => x.slug === slug)!;
      expect(f.location, slug).toBeUndefined();
      expect(f.exit.rating, slug).toBeUndefined();
      prices[slug] = f.prices.map((p) => p.min);
      for (const p of f.prices) {
        expect(p.observedAt, slug).toBe("2026-12-31");
        expect(p.attribution.confidence, slug).toBe("medium");
      }
    }
    // No operator price for Big Tree, and the two sold-out driveways keep their price in the text.
    expect(prices).toEqual({ "big-tree-lot-p8135": [], "parkorchard-stadium-mobil": [100], "red-zone-cash-lot": [60], "chadams-bills-garage": [], "lisas-lot": [] });
    for (const [slug, amount] of [["chadams-bills-garage", "$38"], ["lisas-lot", "$30"]]) {
      const f = HIGHMARK_FACILITIES.find((x) => x.slug === slug)!;
      expect(f.description, slug).toContain(`${amount} before fees`);
      expect(f.description, slug).toMatch(/sold out as of Dec 31, 2026/);
    }
  });

  it("keeps a playoff-only price out of the lot's regular prices", () => {
    // bestPrice falls back to any price it has, so a playoff rate would show for every game.
    const lot50 = HIGHMARK_FACILITIES.find((x) => x.slug === "lot-50-pilger-pl")!;
    expect(lot50.prices).toEqual([]);
    expect(lot50.description).toMatch(/\$209 including fees/);
  });
});
