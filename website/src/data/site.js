// All site copy and contact details live here.
// PLACEHOLDER: email, phone and address are carried over from the original site and must be
// replaced with the company's real details before launch.
export const company = {
  name: "Tri-Stone Construction Services",
  email: "info@tristoneconstruction.com",
  phone: "+63 917 123 4567",
  phoneHref: "tel:+639171234567",
  hours: "Mon–Fri, 8:00 AM – 5:00 PM",
  address: "123 Construction St., Quezon City, Metro Manila",
  mapHref: "https://www.google.com/maps/search/?api=1&query=Quezon+City+Metro+Manila",
};

export const services = [
  {
    name: "Building Construction",
    scope: "Residential and commercial",
    body: "Complete construction from planning and structural work to finishing and handover — family homes, apartments, offices and retail spaces built to your timeline and budget.",
  },
  {
    name: "Renovation",
    scope: "Single rooms to whole houses",
    body: "Interior remodeling, structural upgrades and full home transformations, carried out with quality materials and close attention to safety and design standards.",
  },
  {
    name: "Architectural Design",
    scope: "Plans before you build",
    body: "Floor plans and design development for your project, so layout, materials and cost are settled before work starts on site.",
  },
  {
    name: "Consultation",
    scope: "Scope, budget and next steps",
    body: "A conversation about your lot, your plans and your budget to work out what the project needs and how to start.",
  },
];

// Captions describe only what each image shows. Only Sunrise Residence has confirmed project details.
export const featured = {
  name: "Sunrise Residence",
  year: 2022,
  image: "/images/projects/sunrise-residence.png",
  alt: "Sunrise Residence: two-storey house with dark flat roofs, stone accent wall and balcony",
  body: "A two-storey residential house with three bedrooms, a spacious living area and modern finishes. The project focused on functionality, comfort and efficient use of space.",
};

// residence-balcony.jpg is used in the hero, so it is not repeated here.
export const projects = [
  {
    title: "Modern two-storey residence",
    kind: "Design rendering",
    image: "/images/projects/modern-two-storey-render.jpg",
    alt: "Rendering of a modern two-storey house with timber cladding and a round window",
  },
  {
    title: "Entrance and facade detail",
    kind: "Residential",
    image: "/images/projects/entrance-detail.jpg",
    alt: "Covered front entrance with timber cladding, grey panel columns and a glass door",
  },
  {
    title: "Residence with carport",
    kind: "Design rendering",
    image: "/images/projects/carport-residence-render.png",
    alt: "Rendering of a two-storey house with a covered carport and slatted gate",
  },
  {
    title: "Residential renovation",
    kind: "Renovation in progress",
    image: "/images/projects/renovation-in-progress.png",
    alt: "Two-storey house under renovation with ladders, scaffolding and paint buckets",
  },
];

export const nav = [
  { label: "Work", href: "#work" },
  { label: "Services", href: "#services" },
  { label: "Contact", href: "#contact" },
];
