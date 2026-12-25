// One place for the business details used in the header, footer and pages.
// Confirmed by the owner on 2026-12-25: name Taxica, currency FCFA, e-mail display/link below.
export default {
  name: "Taxica",
  currency: "FCFA",
  phoneDisplay: "+237 621 386 380",
  phoneHref: "tel:+237621386380",
  address: "Mile 17 Road Cameroon",
  // Owner's choice: show taxica@gmail.com, but the link opens mail to nestbrown4@gmail.com.
  emailDisplay: "taxica@gmail.com",
  emailHref: "mailto:nestbrown4@gmail.com",
  year: 2025,

  // DEMO MODE: until drivers fill in the Driver Portal and a backend exists, the booking flow
  // uses SIMULATED availability and positions for the real drivers (labelled "demo" on every page).
  // Set to false before launch: then only details the drivers provided are used.
  demoMode: true,
};
