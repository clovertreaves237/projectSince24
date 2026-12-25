// Taxica drivers (REAL people, confirmed by the owner on 2026-12-25).
//
// Only details we actually have are filled in: name, title and photo come from the owner's
// earlier drafts, plus Egebe Louis's experience. Everything else (phone, licence, vehicle,
// areas, working hours) must be provided by each driver through the Driver Portal
// (driver-portal.html). Until then the pages say "awaiting the driver's details".
//
// demo: SIMULATED values used only while site.demoMode is true, so the booking flow can be
//       tested before drivers go online. They are NOT facts about the drivers and are
//       labelled "demo" wherever they appear. Delete them when real data arrives.
export default [
  {
    id: "egebe-louis", name: "Egebe Louis", title: "Senior Driver", photo: "img/glouis.jpg",
    experience: "15 Years",
    demo: { status: "available", position: { lat: 4.1510, lng: 9.2850 }, days: [1, 2, 3, 4, 5, 6], hours: { start: "06:00", end: "20:00" } },
  },
  {
    id: "cho-clovette", name: "Cho Clovette", title: "Expert Driver", photo: "img/gclo.jpg",
    demo: { status: "available", position: { lat: 4.1050, lng: 9.3050 }, days: [0, 1, 2, 3, 4, 5, 6], hours: { start: "05:00", end: "22:00" } },
  },
  {
    id: "brilliant-ashu", name: "Brilliant Ashu", title: "Expert Driver", photo: "img/gbrilliant.jpg",
    demo: { status: "busy", position: { lat: 4.0850, lng: 9.3350 }, days: [1, 2, 3, 4, 5], hours: { start: "07:00", end: "19:00" } },
  },
  {
    id: "billy-jones", name: "Billy Jones", title: "Expert Driver", photo: "img/gbilly.jpg",
    demo: { status: "offline", position: { lat: 4.1600, lng: 9.2450 }, days: [0, 3, 4, 5, 6], hours: { start: "12:00", end: "23:00" } },
  },
];
