# Import batch 2026-12-31

More KeyBank Center parking: 21 new lots and ramps, and prices and walking times for lots already listed. Every page was read directly on 2026-12-31.

- **Prices for private lots** are what SpotHero listed, fees included, for Sabres vs. Hurricanes on Jan 9, 2027. `value` holds the nearest whole dollar and `notes` the exact amount. Confidence is `medium`, because a marketplace price covers one event.
- **Arena ramp and surface lots** are priced from JustPark, the arena's official parking partner. Checkout fees weren't checked.
- **City ramps** use the posted Buffalo Civic Auto Ramps night and weekend rate. A weekday daytime event would be charged by the hour, which the note says.
- **Walking times** are the marketplaces' own estimates, so `low`.
- **Locations** come from the Directions link on each operator's page and are marked `approximate`. No driveway has been checked.
- **Entrance addresses** from SpotHero are flagged `needs_review`, so directions go to the lot's street address.
- Description rows for the six Premium Parking lots listed earlier keep their original source and date. They only drop the sentence saying no event price is published.

Left out on purpose:

- 95 Washington St (enter at 80 Perry St): on sale for the same game, but the listing gave no operator or lot type.
- Lots more than about a mile from the arena.
- A separate entry for the arena's Mississippi St surface lot: JustPark sells both surface lots as one listing, so they stay one entry.

Imported with:

    npm run inventory -- import data/imports/2026-12-31/keybank.csv

The five Highmark Stadium lots added the same day are in `src/lib/data/facilities/highmark.ts`.
