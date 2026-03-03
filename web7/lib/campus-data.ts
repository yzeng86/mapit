export type ResourceType =
  | "gender-neutral-bathroom"
  | "menstrual-product"
  | "microwave"
  | "accessible-entrance"
  | "ramp"
  | "elevator"
  | "fridge"
  | "couch"
  | "quiet-space"
  | "dining"
  | "vending-machine"
  | "water-refilling-station"
  | "other";

export interface Resource {
  id: ResourceType;
  label: string;
  description: string;
}

export interface ResourceDetail {
  type: ResourceType;
  location: string;
  customLabel?: string;
  updatedAt?: string;
  notes?: string;
  photo?: string;
}

export interface Building {
  id: string;
  name: string;
  abbreviation: string;
  resources: ResourceType[];
  resourceDetails?: ResourceDetail[];
  notes?: string;
}

export const RESOURCES: Resource[] = [
  {
    id: "gender-neutral-bathroom",
    label: "Gender Neutral Bathrooms",
    description: "Single-stall or multi-stall gender-inclusive restrooms",
  },
  {
    id: "menstrual-product",
    label: "Menstrual Products",
    description: "Free or accessible menstrual product dispensers",
  },
  {
    id: "microwave",
    label: "Microwaves",
    description: "Publicly accessible microwave ovens",
  },
  {
    id: "accessible-entrance",
    label: "Accessible Entrances",
    description: "Wheelchair-accessible building entrances",
  },
  {
    id: "ramp",
    label: "Ramp Access",
    description: "Ramps for wheelchair or mobility device access",
  },
  {
    id: "elevator",
    label: "Elevators",
    description: "Elevator access for upper or lower floors",
  },
  {
    id: "fridge",
    label: "Refrigerators",
    description: "Publicly accessible refrigerators for food storage",
  },
  {
    id: "couch",
    label: "Couches / Seating Areas",
    description: "Comfortable seating areas for rest or socializing",
  },
  {
    id: "quiet-space",
    label: "Quiet Spaces",
    description: "Designated quiet areas for studying, meditation, or sensory breaks",
  },
  {
    id: "dining",
    label: "Dining Options",
    description: "Cafeteria and Dining facilities or food options",
  },
  {
    id: "vending-machine",
    label: "Vending Machines",
    description: "Vending machines with snacks or drinks",
  },
  {
    id: "water-refilling-station",
    label: "Water Refilling Stations",
    description: "Stations for refilling water bottles",
  },
  {
    id: "other",
    label: "Other",
    description: "A different accessibility resource not listed above",
  },
];

export const BUILDINGS: Building[] = [
  { id: "acc", name: "John M. Wallace Hall", abbreviation: "ACC", resources: [] },
  { id: "aer", name: "Aerospace & Engineering Research Building", abbreviation: "AER", resources: [] },
  {
    id: "alb",
    name: "Allen Library",
    abbreviation: "ALB",
    resources: ["microwave"],
    resourceDetails: [
      {
        type: "microwave",
        location: "Ground floor cafe area near the west seating section.",
        updatedAt: "2024-02-15T12:00:00.000Z",
        notes: "Mock data for outdated information warning.",
      },
    ],
  },
  { id: "and", name: "Anderson Hall", abbreviation: "AND", resources: [] },
  { id: "arc", name: "Architecture Hall", abbreviation: "ARC", resources: [] },
  { id: "art", name: "Art Building", abbreviation: "ART", resources: [] },
  { id: "atg", name: "Atmospheric Sciences / Geophysics Building", abbreviation: "ATG", resources: [] },
  { id: "bag", name: "Bagley Hall", abbreviation: "BAG", resources: [] },
  { id: "bgh", name: "Botany Greenhouse", abbreviation: "BGH", resources: [] },
  { id: "bioe", name: "W. H. Foege Bioengineering Building", abbreviation: "BIOE", resources: [] },
  { id: "bld", name: "Bloedel Hall", abbreviation: "BLD", resources: [] },
  { id: "bmm", name: "Burke Memorial Museum", abbreviation: "BMM", resources: [] },
  { id: "bns", name: "Benson Hall", abbreviation: "BNS", resources: [] },
  { id: "bry", name: "Bryant Building", abbreviation: "BRY", resources: [] },
  { id: "cdh", name: "Condon Hall", abbreviation: "CDH", resources: [] },
  { id: "chb", name: "Chemistry Building", abbreviation: "CHB", resources: [] },
  { id: "chcl", name: "Center on Human Development and Disability", abbreviation: "CHCL", resources: [] },
  { id: "chl", name: "Chemistry Library Building", abbreviation: "CHL", resources: [] },
  { id: "clk", name: "Clark Hall", abbreviation: "CLK", resources: [] },
  { id: "cma", name: "Ceramic and Metal Arts Building", abbreviation: "CMA", resources: [] },
  { id: "cmu", name: "Communications Building", abbreviation: "CMU", resources: [] },
  { id: "cnh", name: "Canoe House", abbreviation: "CNH", resources: [] },
  { id: "cse1", name: "Paul G. Allen Center for Computer Science & Engineering", abbreviation: "CSE1", resources: [] },
  { id: "cse2", name: "Bill & Melinda Gates Center for Computer Science & Engineering", abbreviation: "CSE2", resources: [] },
  { id: "csh", name: "Conibear Shellhouse", abbreviation: "CSH", resources: [] },
  { id: "dem", name: "Dempsey Hall", abbreviation: "DEM", resources: [] },
  { id: "den", name: "Denny Hall", abbreviation: "DEN", resources: [] },
  { id: "drc", name: "Douglas Research Conservatory", abbreviation: "DRC", resources: [] },
  { id: "dsc", name: "3941 University Way N.E.", abbreviation: "DSC", resources: [] },
  { id: "ecc", name: "Ethnic Cultural Center", abbreviation: "ECC", resources: [] },
  { id: "edp", name: "Hec Edmundson Pavilion", abbreviation: "EDP", resources: [] },
  { id: "eeb", name: "Electrical Engineering Building", abbreviation: "EEB", resources: [] },
  { id: "ega", name: "Engineering Annex", abbreviation: "EGA", resources: [] },
  { id: "egl", name: "Eagleson Hall", abbreviation: "EGL", resources: [] },
  { id: "elb", name: "Engineering Library", abbreviation: "ELB", resources: [] },
  { id: "exed", name: "Bank of America Executive Education Center / Foster Library", abbreviation: "EXED", resources: [] },
  { id: "fis", name: "Fisheries Center", abbreviation: "FIS", resources: [] },
  { id: "flk", name: "Fluke Hall", abbreviation: "FLK", resources: [] },
  { id: "fsh", name: "Fisheries Building", abbreviation: "FSH", resources: [] },
  { id: "ftr", name: "Fisheries Teaching & Research Building", abbreviation: "FTR", resources: [] },
  { id: "ga1", name: "Guthrie Annex 1", abbreviation: "GA1", resources: [] },
  { id: "ga2", name: "Guthrie Annex 2", abbreviation: "GA2", resources: [] },
  { id: "ga3", name: "Guthrie Annex 3", abbreviation: "GA3", resources: [] },
  { id: "gdr", name: "Golf Driving Range", abbreviation: "GDR", resources: [] },
  { id: "gld", name: "Gould Hall", abbreviation: "GLD", resources: [] },
  { id: "gnom", name: "W. H. Foege Genome Sciences Building", abbreviation: "GNOM", resources: [] },
  { id: "grb", name: "Gerberding Hall", abbreviation: "GRB", resources: [] },
  { id: "gth", name: "Guthrie Hall", abbreviation: "GTH", resources: [] },
  { id: "gug", name: "Guggenheim Hall", abbreviation: "GUG", resources: [] },
  { id: "gwn", name: "Gowen Hall", abbreviation: "GWN", resources: [] },
  { id: "hag", name: "Henry Art Gallery", abbreviation: "HAG", resources: [] },
  { id: "hck", name: "Hitchcock Hall", abbreviation: "HCK", resources: [] },
  { id: "hgt", name: "Haggett Hall", abbreviation: "HGT", resources: [] },
  { id: "hhl", name: "Harris Hydraulics Laboratory", abbreviation: "HHL", resources: [] },
  { id: "hll", name: "Hall Health Center", abbreviation: "HLL", resources: [] },
  { id: "hnd", name: "Henderson Hall", abbreviation: "HND", resources: [] },
  { id: "hpt", name: "Hughes Penthouse Theater", abbreviation: "HPT", resources: [] },
  { id: "hs", name: "Health Sciences Building", abbreviation: "HS", resources: [] },
  { id: "hub", name: "Husky Union Building", abbreviation: "HUB", resources: [] },
  { id: "hut", name: "Hutchinson Hall", abbreviation: "HUT", resources: [] },
  { id: "ich", name: "Cunningham Hall", abbreviation: "ICH", resources: [] },
  { id: "ict", name: "Samuel E. Kelly Ethnic Cultural Center", abbreviation: "ICT", resources: [] },
  { id: "ima", name: "Intramural Activities Building", abbreviation: "IMA", resources: [] },
  { id: "jha", name: "Johnson Annex", abbreviation: "JHA", resources: [] },
  { id: "jhn", name: "Johnson Hall", abbreviation: "JHN", resources: [] },
  { id: "kin", name: "Kincaid Hall", abbreviation: "KIN", resources: [] },
  { id: "kne", name: "Kane Hall", abbreviation: "KNE", resources: [] },
  { id: "law", name: "William H. Gates Hall", abbreviation: "LAW", resources: [] },
  { id: "lew", name: "Lewis Hall", abbreviation: "LEW", resources: [] },
  { id: "low", name: "Loew Hall", abbreviation: "LOW", resources: [] },
  { id: "mar", name: "Marine Studies Building", abbreviation: "MAR", resources: [] },
  { id: "meb", name: "Mechanical Engineering Building", abbreviation: "MEB", resources: [] },
  { id: "mgd", name: "Mary Gates Hall", abbreviation: "MGD", resources: [] },
  { id: "mgh", name: "Margaret Hamilton Hall", abbreviation: "MGH", resources: [] },
  { id: "mkz", name: "Mackenzie Hall", abbreviation: "MKZ", resources: [] },
  { id: "mlr", name: "Miller Hall", abbreviation: "MLR", resources: [] },
  { id: "mny", name: "Meany Hall", abbreviation: "MNY", resources: [] },
  { id: "mol", name: "Molecular Engineering & Sciences Building", abbreviation: "MOL", resources: [] },
  { id: "mor", name: "Moore Hall", abbreviation: "MOR", resources: [] },
  { id: "mrn", name: "Merrill Hall", abbreviation: "MRN", resources: [] },
  { id: "msc", name: "McCarty Hall", abbreviation: "MSC", resources: [] },
  { id: "mue", name: "Mueller Hall", abbreviation: "MUE", resources: [] },
  { id: "mus", name: "Music Building", abbreviation: "MUS", resources: [] },
  { id: "nlb", name: "Nanoengineering & Sciences Building", abbreviation: "NLB", resources: [] },
  { id: "oce", name: "Ocean Sciences Building", abbreviation: "OCE", resources: [] },
  { id: "oug", name: "Odegaard Undergraduate Library", abbreviation: "OUG", resources: [] },
  { id: "pac", name: "PACCAR Hall", abbreviation: "PAC", resources: [] },
  { id: "pab", name: "Physics / Astronomy Building", abbreviation: "PAB", resources: [] },
  { id: "paa", name: "Physics / Astronomy Auditorium", abbreviation: "PAA", resources: [] },
  { id: "par", name: "Parrington Hall", abbreviation: "PAR", resources: [] },
  { id: "pdl", name: "Paddleford Building", abbreviation: "PDL", resources: [] },
  { id: "pth", name: "Padelford Hall", abbreviation: "PTH", resources: [] },
  { id: "rab", name: "Raitt Hall", abbreviation: "RAB", resources: [] },
  { id: "rob", name: "Roberts Hall", abbreviation: "ROB", resources: [] },
  { id: "sav", name: "Savery Hall", abbreviation: "SAV", resources: [] },
  { id: "sig", name: "Sieg Hall", abbreviation: "SIG", resources: [] },
  { id: "smz", name: "Smith Hall", abbreviation: "SMZ", resources: [] },
  { id: "snl", name: "Snoqualmie Building", abbreviation: "SNL", resources: [] },
  { id: "stv", name: "Stevens Court", abbreviation: "STV", resources: [] },
  { id: "suz", name: "Suzzallo Library", abbreviation: "SUZ", resources: [] },
  { id: "swi", name: "Wilcox Hall", abbreviation: "SWI", resources: [] },
  { id: "thm", name: "Thomson Hall", abbreviation: "THM", resources: [] },
  { id: "tth", name: "Terry Hall", abbreviation: "TTH", resources: [] },
  { id: "ugl", name: "University Greenhouse", abbreviation: "UGL", resources: [] },
  { id: "wfs", name: "Winkenwerder Forest Sciences Laboratory", abbreviation: "WFS", resources: [] },
  { id: "wil", name: "Wilson Annex", abbreviation: "WIL", resources: [] },
];
