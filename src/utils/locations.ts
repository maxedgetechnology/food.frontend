export interface CountryData {
  id: number;
  name: string;
  code: string;
}

export interface StateData {
  id: number;
  name: string;
  countryId: number;
}

export interface CityData {
  id: number;
  name: string;
  stateId: number;
}

export const COUNTRIES: CountryData[] = [
  { id: 1, name: "Nigeria", code: "NG" },
  { id: 2, name: "United Kingdom", code: "GB" }
];

export const STATES: StateData[] = [
  // Nigeria States
  { id: 101, name: "Lagos", countryId: 1 },
  { id: 102, name: "Abuja (FCT)", countryId: 1 },
  { id: 103, name: "Rivers", countryId: 1 },
  { id: 104, name: "Oyo", countryId: 1 },
  { id: 105, name: "Kano", countryId: 1 },
  { id: 106, name: "Kaduna", countryId: 1 },
  { id: 107, name: "Enugu", countryId: 1 },
  { id: 108, name: "Delta", countryId: 1 },
  { id: 109, name: "Anambra", countryId: 1 },
  { id: 110, name: "Ogun", countryId: 1 },

  // UK States/Regions
  { id: 201, name: "Greater London", countryId: 2 },
  { id: 202, name: "Greater Manchester", countryId: 2 },
  { id: 203, name: "West Midlands", countryId: 2 },
  { id: 204, name: "West Yorkshire", countryId: 2 },
  { id: 205, name: "Merseyside", countryId: 2 },
  { id: 206, name: "Scotland", countryId: 2 },
  { id: 207, name: "Wales", countryId: 2 },
  { id: 208, name: "Northern Ireland", countryId: 2 },
  { id: 209, name: "South Yorkshire", countryId: 2 },
  { id: 210, name: "Bristol", countryId: 2 }
];

export const CITIES: CityData[] = [
  // Lagos cities
  { id: 1001, name: "Lagos City", stateId: 101 },
  { id: 1002, name: "Ikeja", stateId: 101 },
  { id: 1003, name: "Lekki", stateId: 101 },
  { id: 1004, name: "Victoria Island", stateId: 101 },
  { id: 1005, name: "Surulere", stateId: 101 },
  { id: 1006, name: "Yaba", stateId: 101 },
  { id: 1007, name: "Apapa", stateId: 101 },

  // Abuja FCT cities
  { id: 1021, name: "Abuja Main", stateId: 102 },
  { id: 1022, name: "Garki", stateId: 102 },
  { id: 1023, name: "Wuse", stateId: 102 },
  { id: 1024, name: "Maitama", stateId: 102 },
  { id: 1025, name: "Asokoro", stateId: 102 },
  { id: 1026, name: "Gwarinpa", stateId: 102 },

  // Rivers cities
  { id: 1031, name: "Port Harcourt", stateId: 103 },
  { id: 1032, name: "Obio-Akpor", stateId: 103 },
  { id: 1033, name: "Bonny Island", stateId: 103 },

  // Oyo cities
  { id: 1041, name: "Ibadan", stateId: 104 },
  { id: 1042, name: "Ogbomosho", stateId: 104 },

  // Kano cities
  { id: 1051, name: "Kano City", stateId: 105 },

  // Kaduna cities
  { id: 1061, name: "Kaduna City", stateId: 106 },
  { id: 1062, name: "Zaria", stateId: 106 },

  // Enugu cities
  { id: 1071, name: "Enugu City", stateId: 107 },
  { id: 1072, name: "Nsukka", stateId: 107 },

  // Delta cities
  { id: 1081, name: "Warri", stateId: 108 },
  { id: 1082, name: "Asaba", stateId: 108 },

  // Anambra cities
  { id: 1091, name: "Onitsha", stateId: 109 },
  { id: 1092, name: "Awka", stateId: 109 },

  // Ogun cities
  { id: 1101, name: "Abeokuta", stateId: 110 },
  { id: 1102, name: "Ota", stateId: 110 },

  // London cities
  { id: 2001, name: "London", stateId: 201 },
  { id: 2002, name: "Westminster", stateId: 201 },
  { id: 2003, name: "Croydon", stateId: 201 },
  { id: 2004, name: "Wembley", stateId: 201 },
  { id: 2005, name: "Greenwich", stateId: 201 },

  // Manchester cities
  { id: 2021, name: "Manchester", stateId: 202 },
  { id: 2022, name: "Salford", stateId: 202 },
  { id: 2023, name: "Bolton", stateId: 202 },

  // Birmingham cities
  { id: 2031, name: "Birmingham", stateId: 203 },
  { id: 2032, name: "Coventry", stateId: 203 },

  // Leeds cities
  { id: 2041, name: "Leeds", stateId: 204 },
  { id: 2042, name: "Bradford", stateId: 204 },

  // Liverpool cities
  { id: 2051, name: "Liverpool", stateId: 205 },

  // Scotland cities
  { id: 2061, name: "Glasgow", stateId: 206 },
  { id: 2062, name: "Edinburgh", stateId: 206 },
  { id: 2063, name: "Aberdeen", stateId: 206 },

  // Wales cities
  { id: 2071, name: "Cardiff", stateId: 207 },
  { id: 2072, name: "Swansea", stateId: 207 },

  // Northern Ireland cities
  { id: 2081, name: "Belfast", stateId: 208 },
  { id: 2082, name: "Derry", stateId: 208 },

  // South Yorkshire cities
  { id: 2091, name: "Sheffield", stateId: 209 },

  // Bristol cities
  { id: 2101, name: "Bristol", stateId: 210 }
];
