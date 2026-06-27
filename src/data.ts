import { Project, TeamMember, StudioPhilosophy } from "./types";

export const PROJECTS: Project[] = [
  {
    id: "stable",
    title: "STABLE",
    subtitle: "MOODY DINING IN A 17TH CENTURY CARRIAGE HOUSE",
    heroImage: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1920&q=80",
    sizeCategory: "Medium",
    specs: [
      { label: "LOCATION", value: "Antwerp, Belgium" },
      { label: "SECTOR", value: "Hospitality & Restaurant" },
      { label: "SIZE", value: "380 sqm" },
      { label: "YEARCompleted", value: "2024" },
      { label: "MATERIALS", value: "Reclaimed Brick, Textured Plaster, Imperial Stone, Belgian Linen" },
    ],
    description: [
      "Stable is a premium culinary destination located within the historic walls of a 17th-century carriage house on the outskirts of Antwerp. The core design intervention preserves the rugged texture of the original brick vaults and distressed plaster work while inserting precisely sculpted monolithic volumes of dark stone and brushed metal.",
      "The spatial layout is defined by sheer vertical partitions made of heavy, tactile Belgian linen curtains. This approach allows the layout to feel open and airy yet intimate, dividing the custom-crafted dark timber dining tables into private salons. At the center, a dark marble monolithic bar acts as the gravitational anchor of the room.",
      "Lighting is treated as a physical medium. Soft custom-bronze downlights highlight only the table settings and textured brickwork, leaving the interstitial spaces in soft, dramatic shadow. Custom sculptural candelabras are lit each evening, adding the slow flicker of natural firelight to the architectural atmosphere."
    ],
    quote: "We wanted to respect the layers of time in the carriage house while introducing a sharp, contemporary language that elevates the sensory dining experience.",
    gallery: [
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80"
    ],
    highlights: [
      {
        title: "The Monolithic Core",
        desc: "A massive central counter hand-carved from raw Imperial Marble, contrasting with the ancient red bricks.",
        image: "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=800&q=80"
      },
      {
        title: "The Vaulted Sanctuary",
        desc: "Ancient 17th century brick vaults preserved and illuminated with precise, customized hidden LEDs to reveal structural imperfections.",
        image: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=800&q=80"
      }
    ]
  },
  {
    id: "360-west",
    title: "360 WEST",
    subtitle: "LUXURY PENTHOUSE WITH TEXTURED WALNUT AND bespoke MARBLE",
    heroImage: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1920&q=80",
    sizeCategory: "Large",
    specs: [
      { label: "LOCATION", value: "Antwerp, Belgium" },
      { label: "SECTOR", value: "Private Residence" },
      { label: "SIZE", value: "420 sqm" },
      { label: "YEARCompleted", value: "2023" },
      { label: "MATERIALS", value: "Polished Plaster, Fluted Walnut, Calacatta Viola Marble, Raw Brass" },
    ],
    description: [
      "Perched high above the city skyline, 360 West is a study in material weight and continuous space. Designed for an avid art collector, the residence uses warm timber partitions and highly polished plaster ceilings to establish deep geometric visual links across the floor plan.",
      "Every piece of casework has been custom-integrated into the architecture. The fluted walnut panels on the walls hide hidden doorways leading to tertiary suites and custom closets, while the kitchen features a massive floating island carved entirely from rich Calacatta Viola marble, offering a painterly focal point.",
      "Through the use of large sliding glazed panels, the interior living zone transitions effortlessly into an expansive continuous travertine terrace, framing panoramic high-altitude views in every direction."
    ],
    quote: "By rendering the ceiling as a polished reflective plane, we pulled the ever-changing Belgian horizon directly into the living spaces.",
    gallery: [
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600121848594-d8644e57abab?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80"
    ],
    highlights: [
      {
        title: "The Calacatta Hearth",
        desc: "A floating dual-aspect fireplace custom carved from Calacatta Viola marble, dividing the gallery hall from the master lounge.",
        image: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=800&q=80"
      },
      {
        title: "Quiet Convergence",
        desc: "Hand-applied Stucco Lustro plaster ceilings custom-tinted to catch and softly mirror the warm tones of the walnut floors.",
        image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80"
      }
    ]
  },
  {
    id: "h-house",
    title: "H HOUSE",
    subtitle: "A SLATE-ROOFED WOODEN AND CONCRETE PAVILION RESIDENCE",
    heroImage: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1920&q=80",
    sizeCategory: "Extra Large",
    specs: [
      { label: "LOCATION", value: "Brussels, Belgium" },
      { label: "SECTOR", value: "Private Residence" },
      { label: "SIZE", value: "560 sqm" },
      { label: "YEARCompleted", value: "2024" },
      { label: "MATERIALS", value: "Sandblasted Travertine, Board-Formed Concrete, Cedar Dowels, Charcoal Alum" },
    ],
    description: [
      "H House is a sprawling modernist pavilion nestled into a mature private parkland tree canopy. Structurally organized around three monolithic sandblasted concrete piers, the villa completely opens itself up to its environment through an ultra-thin architectural sliding glass facade.",
      "The interior plan flows as a continuous spatial sequence, framed by rich cedar-clad partition walls and soft travertine floor slabs. Pocket doors disappear entirely when slid open, turning the living area and outdoor pool lounge into a singular interior-exterior social platform.",
      "The kitchen acts as the core workspace and architectural highlight - shaped like a massive block of sandblasted travertine that rises straight up from the floor, hiding storage systems behind bespoke structural cabinet assemblies."
    ],
    quote: "Our intention was to erase the perimeter, encouraging a slow, natural, highly textured ritual where garden and stone became indistinguishable.",
    gallery: [
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80"
    ],
    highlights: [
      {
        title: "Inside-Out Thresholds",
        desc: "Overhanging flat roofs act as architectural umbrellas, ensuring glass can remain open even through heavy rains.",
        image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80"
      },
      {
        title: "Sacred Bathhouse",
        desc: "An monolithic light-well cascades natural light down a highly textured, hand-tooled travertine shower wall.",
        image: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=800&q=80"
      }
    ]
  },
  {
    id: "m-apartment",
    title: "M APARTMENT",
    subtitle: "CONTEMPORARY URBAN SANCTUARY IN DARK STONE & BRONZE",
    heroImage: "https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=1920&q=80",
    sizeCategory: "Medium",
    specs: [
      { label: "LOCATION", value: "Ghent, Belgium" },
      { label: "SECTOR", value: "Private Residence" },
      { label: "SIZE", value: "210 sqm" },
      { label: "YEARCompleted", value: "2023" },
      { label: "MATERIALS", value: "Pietra di Cardosa Slate, Dark Fumed Oak, Brushed Bronze, Linen Texturing" },
    ],
    description: [
      "M Apartment is an intimate luxury getaway situated in a historical building in the heart of Ghent. The client sought a complete sensory shield from the bustling city streets, leading to a dark, enveloping, highly silent aesthetic.",
      "The walls are layered with custom linen-textured clay plaster, absorbing both sound and light to create a deeply soothing home environment. In the kitchen, a massive dark stone island of Pietra di Cardosa commands the space, paired with fumed oak storage cabinets.",
      "Bespoke brushed bronze hardware was designed specifically in-house and hand-refined by Belgian metalsmiths, creating soft, golden touchpoints that will beautifully patina over several decades of use."
    ],
    quote: "Through the careful selection of silent, tactile luxury finishes, we shaped a modern residential monastery for deep psychological recovery.",
    gallery: [
      "https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=1200&q=80"
    ],
    highlights: [
      {
        title: "The Bronze Hearth",
        desc: "An organic fumed oak backdrop accented with textured raw bronze lines enclosing a linear luxury element.",
        image: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=800&q=80"
      },
      {
        title: "Fumed Sanctuary Loft",
        desc: "Custom master storage and bedside floating boards integrating dimmable indirect architectural paths.",
        image: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=800&q=80"
      }
    ]
  },
  {
    id: "k-retreat",
    title: "K RETREAT",
    subtitle: "A SECLUDED WOOD AND STONE SHED PAVILION",
    heroImage: "https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?auto=format&fit=crop&w=1920&q=80",
    sizeCategory: "Small",
    specs: [
      { label: "LOCATION", value: "Knokke, Belgium" },
      { label: "SECTOR", value: "Private Residence" },
      { label: "SIZE", value: "115 sqm" },
      { label: "YEARCompleted", value: "2024" },
      { label: "MATERIALS", value: "Charred Larch Wood, Hand-Cut Granite, Raw Iron, Bleached Timber" },
    ],
    description: [
      "Nestled along the quiet knolls of Knokke, K Retreat is a minimalist retreat built for solitude. Spatially constructed using custom black-charred larch cladding, it blends quietly into the windblown dunes.",
      "The interior relies on bleached spruce boards for walls and floors, creating a dynamic wood-on-wood contrast that elevates raw beach shelter qualities to fine residential craft. An integrated custom wood fireplace provides focused warmth amidst raw granite slabs."
    ],
    gallery: [
      "https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1618219942942-be914a742382?auto=format&fit=crop&w=1200&q=80"
    ],
    highlights: [
      {
        title: "The Dune Hearth",
        desc: "A raw hand-split granite base serving as both structural floor plate and fireplace surround.",
        image: "https://images.unsplash.com/photo-1618219942942-be914a742382?auto=format&fit=crop&w=800&q=80"
      }
    ]
  },
  {
    id: "b-studio",
    title: "B STUDIO",
    subtitle: "A HIGH-CONTRAST MONOCHROMATIC CREATIVE LOFT",
    heroImage: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1920&q=80",
    sizeCategory: "Small",
    specs: [
      { label: "LOCATION", value: "Antwerp, Belgium" },
      { label: "SECTOR", value: "Workspace" },
      { label: "SIZE", value: "145 sqm" },
      { label: "YEARCompleted", value: "2023" },
      { label: "MATERIALS", value: "White Terrazzo, Sandblasted Acrylic, Oxidized Iron, Matte Lacquer" },
    ],
    description: [
      "Designed as a bespoke drafting workspace, B Studio plays with shadow casting and strong monochromatic blocks. White terrazzo floors anchor deep, custom matte black storage columns that divide individual desks from meeting areas.",
      "Large translucent divider screens made from custom fluted acoustic polymers float light elegantly throughout the open-plan workspace, maintaining a quiet work environment."
    ],
    gallery: [
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=1200&q=80"
    ],
    highlights: [
      {
        title: "Translucent Dividers",
        desc: "Fluted screens of cast frosted polymer diffuse natural light globally and suppress room resonance.",
        image: "https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=800&q=80"
      }
    ]
  },
  {
    id: "o-pavilion",
    title: "O PAVILION",
    subtitle: "AN EXPERIMENTAL CONCRETE DISPLAY POOL HOUSE",
    heroImage: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1920&q=80",
    sizeCategory: "Medium",
    specs: [
      { label: "LOCATION", value: "Ghent, Belgium" },
      { label: "SECTOR", value: "Private Residence" },
      { label: "SIZE", value: "260 sqm" },
      { label: "YEARCompleted", value: "2022" },
      { label: "MATERIALS", value: "Cast Concrete, Raw Walnut Panels, Black Steel, Water Reservoirs" },
    ],
    description: [
      "O Pavilion is structured as a dedicated lounge and library framing a private lap pool. It uses raw, architectural board-formed concrete and deep wall-to-ceiling sheets of natural walnut paneling to form a high-contrast natural shell."
    ],
    gallery: [
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80"
    ],
    highlights: [
      {
        title: "Walnut Inversion",
        desc: "Precision walnut ceiling grids framing linear LED profiles, providing quiet spatial warmth.",
        image: "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=800&q=80"
      }
    ]
  },
  {
    id: "v-villa",
    title: "V VILLA",
    subtitle: "AN ASYMMETRICAL HILLSIDE LANDSCAPE RESIDENCE",
    heroImage: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1920&q=80",
    sizeCategory: "Extra Large",
    specs: [
      { label: "LOCATION", value: "Liege, Belgium" },
      { label: "SECTOR", value: "Private Residence" },
      { label: "SIZE", value: "680 sqm" },
      { label: "YEARCompleted", value: "2024" },
      { label: "MATERIALS", value: "Jura Lime-Plaster, Raw Oak Staves, Brushed Stainless Steel, Bronze Glazing" },
    ],
    description: [
      "V Villa sits asymmetrically on a steep landscape in Liege, stepping down sequentially to embrace continuous parkland. Crafted from textured Jura lime plaster and massive hand-fitted raw oak beams, the home behaves as an extension of the earth."
    ],
    gallery: [
      "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80"
    ],
    highlights: [
      {
        title: "Hillside Cantilever",
        desc: "An impressive 4-meter structural concrete cantilever projection floating directly into the woodland topsoil.",
        image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80"
      }
    ]
  }
];

export const TEAM: TeamMember[] = [
  {
    id: "dieter",
    name: "HENRY LEE",
    role: "FOUNDER & PRINCIPAL ARCHITECT",
    portrait: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&h=800&q=80",
    bio: "Honed by his design education in London, Henry brings over 12 years of expertise in layout planning, technical execution, and rigorous site supervision. Driven by a passion for photography, he brings a unique, artistic eye to every project—mastering light, shadow, and architectural balance.\n\nNow operating across Vancouver and Hong Kong, Henry crafts premium residential and commercial spaces that bridge two distinct worlds. His signature style seamlessly weaves the raw beauty of the Pacific Northwest—rich organic tones and rugged textures—with the refined, high-efficiency luxury of metropolitan living, creating timeless environments with a global perspective.",
    quote: "We design what you deserve — timeless, tailored sanctuaries."
  },
  {
    id: "winifred",
    name: "WINIFRED CHEUNG",
    role: "PARTNER & HEAD OF INTERIOR DESIGN",
    portrait: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&h=800&q=80",
    bio: "Winifred manages studio business development, strategic coordination, and hong kong & vancouver workspace integrations. Backed by solid management consultancy tenures in Hong Kong, she governs administrative and client-facing affairs for Henry Lee Design, keeping construction logs on schedule.",
    quote: "A space achieves luxury when its materials grow old gracefully and feel soft to the hand. We curate for decades of human touch."
  },
  {
    id: "arthur",
    name: "CONSTRUCTION TEAM",
    role: "project manager",
    portrait: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&h=800&q=80",
    bio: "Our construction management unit oversees on-site execution, combining schedule optimization with rigorous quality control. By coordinating a trusted network of specialist trades and dedicated subcontractors—from master joiners to precision stone masons—we translate design concepts into flawless physical forms, safely and seamlessly.",
    quote: "Precision on the blueprint means nothing without absolute stewardship and rigorous fidelity on the active construction site."
  }
];

export const PHILOSOPHIES: StudioPhilosophy[] = [
  {
    title: "TOTAL CONSTRUCT",
    content: "We orchestrate every layer of the volume, from architectural layout to custom millwork details. By bespoke-drafting wardrobes, architectural hardware, and feature tables, our spaces achieve an unyielding sculptural cohesion."
  },
  {
    title: "LIFESTYLE ERGONOMICS",
    content: "We design spaces around the organic rhythm of your daily routine. By optimizing spatial flow, spatial transitions, and functional ergonomics, we ensure your home operates effortlessly, turning everyday habits into a seamless experience."
  },
  {
    title: "HARMONIOUS FLOW & QI",
    content: "We integrate traditional spatial wisdom with modern architecture to optimize energy flow. By meticulously planning layouts, circulation, and material placement, we enhance the home's Qi \"Feng Shui\" —balancing light, air, and orientation to craft an environment that actively fosters prosperity, health, and lasting peace."
  },
  {
    title: "PRECISION LIGHTING",
    content: "We engineer lighting to elevate the functionality and mood of every room. Through strategic architectural layering, concealed LEDs, and controlled accent fixtures, we transform how materials look and how spaces feel throughout the day."
  }
];
