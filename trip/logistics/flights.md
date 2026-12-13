---
title: "Flight Routing & Air Logistics"
subtitle: "Comparing Round-Trip + One-Way vs. Open-Jaw tickets for 5 travelers (departing Jul 18+)"
currency: "EUR"
travelers: 5
legs:
  - id: "outbound-intl"
    day: 1
    date: "2027-07-18"
    route: "LYS → MAD → SCL"
    from: "Lyon (LYS)"
    to: "Santiago (SCL)"
    airline: "Iberia"
    duration: "16h 30m (1 stop in Madrid)"
    totalEur: 2037
    perPersonEur: 407
    baggage: "Checked bag + carry-on (verify Optima/Comfort fare)"
    status: "Core"
    notes: "Evening departure from Lyon (flexible from Jul 18 onwards); overnight transatlantic leg lands in Santiago the next morning. Round-trip Iberia fare starts around €814–€1,050/pp early-bird."
  - id: "scl-cjc"
    day: 6
    date: "2027-07-23"
    route: "SCL → CJC"
    from: "Santiago (SCL)"
    to: "Calama (CJC)"
    airline: "LATAM (recommended) or JetSMART"
    duration: "2h 10m nonstop"
    totalEur: 337
    perPersonEur: 67
    baggage: "Add checked bags upfront for JetSMART; LATAM Plus includes bags"
    status: "Core"
    notes: "Morning flight gets you into San Pedro de Atacama by early afternoon in time for Valle de la Luna sunset. JetSMART base is ~€229 total; LATAM (~€337) gives better reliability and baggage flexibility."
  - id: "uyu-lpb"
    day: 13
    date: "2027-07-30"
    route: "UYU → LPB"
    from: "Uyuni (UYU)"
    to: "La Paz (LPB)"
    airline: "Boliviana de Aviación (BoA)"
    duration: "1h 00m nonstop"
    totalEur: 475
    perPersonEur: 95
    baggage: "20 kg checked + carry-on included"
    status: "Recommended Upgrade"
    notes: "Replaces the 10-hour overnight bus after 3 bumpy days in the Altiplano. Gives the family two restful nights at a Salt Hotel and a fresh arrival in La Paz."
  - id: "cuz-scl"
    day: 24
    date: "2027-08-10"
    route: "CUZ → SCL"
    from: "Cusco (CUZ)"
    to: "Santiago (SCL)"
    airline: "LATAM Airlines"
    duration: "3h 25m nonstop"
    totalEur: 800
    perPersonEur: 160
    baggage: "Checked bag included on Standard/Plus fare"
    status: "Core (Round-Trip Option)"
    notes: "Only needed if booking a LYS ↔ SCL round-trip. Scheduled one day before the transatlantic return (buffer night in Santiago) — or replace this entire leg with an Open-Jaw return from Lima or Cusco below!"
  - id: "return-intl"
    day: 25
    date: "2027-08-11"
    route: "SCL → MAD → LYS"
    from: "Santiago (SCL)"
    to: "Lyon (LYS)"
    airline: "Iberia"
    duration: "16h 15m (1 stop in Madrid)"
    totalEur: 2036
    perPersonEur: 407
    baggage: "Checked bag + carry-on"
    status: "Core"
    notes: "Evening departure on Day 25 (~Aug 11), landing back in Lyon the following morning (~Aug 12). Combined with outbound for ~€4,073 round-trip early-bird."
routingComparison:
  - id: "rt-plus-cuz-scl"
    title: "Option A — Round-Trip LYS ↔ SCL + Separate CUZ → SCL"
    badge: "Current Baseline"
    flightTotalRangeEur: "€4,875 – €5,125"
    perPersonRangeEur: "€975 – €1,025 / pp"
    deltaVsBaseline: "Baseline"
    bufferNightNote: "Requires 1 buffer hotel night in Santiago (~€310 for 2 rooms) to protect separate tickets."
    pros: "Cheapest base ticket when Iberia's €814 promo is open; lets you spend one final farewell evening with friends in Santiago."
    cons: "Backtracks ~2,200 km south (3h 25m flight) and relies on 1 daily CUZ → SCL nonstop."
  - id: "open-jaw-lim"
    title: "Option B — Open-Jaw LYS → SCL // LIM → LYS + Separate CUZ → LIM"
    badge: "Best Value & Flow"
    flightTotalRangeEur: "€5,125 – €5,200"
    perPersonRangeEur: "€1,025 – €1,040 / pp"
    deltaVsBaseline: "+€100 to +€250 total (+€20–€50/pp)"
    bufferNightNote: "Swap the Santiago buffer night for 1 night in Lima's Miraflores/Barranco (same hotel cost, world-class food finale!)."
    pros: "Virtually identical cost to Option A! Zero backtracking south, hourly CUZ → LIM flights (1h 20m, ~€85–100/pp w/ bag), and a culinary night in Lima."
    cons: "Still two separate tickets (CUZ → LIM domestic + LIM → LYS international), so keep 1 night or 6+ hours in Lima."
  - id: "open-jaw-cuz"
    title: "Option C — Single-Ticket Open-Jaw LYS → SCL // CUZ → LYS"
    badge: "Zero Connection Stress"
    flightTotalRangeEur: "€5,350 – €5,800"
    perPersonRangeEur: "€1,070 – €1,160 / pp"
    deltaVsBaseline: "+€350 to +€800 flights (net +€50–€490 after saving buffer hotel!)"
    bufferNightNote: "No mandatory buffer hotel night needed (~€310 saved!) — full airline protection from Cusco all the way to Lyon."
    pros: "100% protected single booking (Iberia/LATAM or Air France/LATAM): if Cusco has winter wind delays, the airline rebooks all 5 travelers for free and bags check through."
    cons: "Slightly higher base airfare due to interline booking classes on CUZ → LIM + 2 stops on the way home (CUZ → LIM → MAD/CDG → LYS)."
alternativeOption:
  title: "How Open-Jaw Pricing Works on Iberia & Air France"
  summary: "An open-jaw ticket (LYS → SCL // LIM → LYS) on a single carrier is priced as ½ of the LYS ↔ SCL round-trip (~€814 early-bird) + ½ of the LYS ↔ LIM round-trip (~€1,066 early-bird) ≈ €940/person (~€4,700 for 5), plus ~€425–€500 for 5 domestic CUZ → LIM hops — making it nearly the exact same total price as flying back to Santiago!"
---

## Key Booking Strategy (Departing July 18+ 2027)

1. **Bonus of Leaving July 18+ (Aug 3 Arrival in Cusco):** Pushing departure to **July 18 or later** means you enter Cusco and Machu Picchu in **early August** — right *after* Peru's busy July 28–29 *Fiestas Patrias* Independence Day surge! Expect calmer trains, better hotel availability, and crisp dry-season sunshine.
2. **Compare Multi-City ("Trajets Multiples") on Iberia.com & AirFrance.fr:** Always check all three return routings for 5 travelers before booking. Peak July–August fares rise sharply if booked late (KAYAK France averages ~€1,320/pp for SCL and ~€1,640/pp for LIM closer to summer), so locking seats 7–9 months ahead is the biggest lever for a family of 5.
3. **Never connect CUZ → SCL → MAD on the same day on separate tickets:** If choosing Option A (round-trip via Santiago) or Option B (open-jaw via Lima), always keep a **Day 24 buffer night** before the evening transatlantic flight home.
