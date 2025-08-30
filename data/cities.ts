export interface City {
  id: string;
  name: string;
  division: string;
  isMajorCity: boolean;
  deliveryTime: number; // in business days
  hasExpressDelivery: boolean;
  postalCode?: string;
  deliveryCharge: number; // in BDT
  isDhaka: boolean; // to identify Dhaka vs outside Dhaka
}

export interface Division {
  id: string;
  name: string;
  cities: City[];
}

export const bangladeshDivisions: Division[] = [
  {
    id: "dhaka",
    name: "Dhaka",
    cities: [
      { id: "dhaka-city", name: "Dhaka", division: "Dhaka", isMajorCity: true, deliveryTime: 1, hasExpressDelivery: true, postalCode: "1000", deliveryCharge: 60, isDhaka: true },
      { id: "gazipur", name: "Gazipur", division: "Dhaka", isMajorCity: true, deliveryTime: 2, hasExpressDelivery: true, postalCode: "1700", deliveryCharge: 60, isDhaka: true },
      { id: "narayanganj", name: "Narayanganj", division: "Dhaka", isMajorCity: true, deliveryTime: 2, hasExpressDelivery: true, postalCode: "1400", deliveryCharge: 60, isDhaka: true },
      { id: "savar", name: "Savar", division: "Dhaka", isMajorCity: true, deliveryTime: 2, hasExpressDelivery: true, postalCode: "1340", deliveryCharge: 60, isDhaka: true },
      { id: "tongi", name: "Tongi", division: "Dhaka", isMajorCity: false, deliveryTime: 2, hasExpressDelivery: false, postalCode: "1710", deliveryCharge: 60, isDhaka: true },
      { id: "manikganj", name: "Manikganj", division: "Dhaka", isMajorCity: false, deliveryTime: 3, hasExpressDelivery: false, postalCode: "1800", deliveryCharge: 60, isDhaka: true },
      { id: "munshiganj", name: "Munshiganj", division: "Dhaka", isMajorCity: false, deliveryTime: 3, hasExpressDelivery: false, postalCode: "1500", deliveryCharge: 60, isDhaka: true },
      { id: "narsingdi", name: "Narsingdi", division: "Dhaka", isMajorCity: false, deliveryTime: 3, hasExpressDelivery: false, postalCode: "1600", deliveryCharge: 60, isDhaka: true },
      { id: "tangail", name: "Tangail", division: "Dhaka", isMajorCity: true, deliveryTime: 3, hasExpressDelivery: false, postalCode: "1900", deliveryCharge: 60, isDhaka: true },
      { id: "kishoreganj", name: "Kishoreganj", division: "Dhaka", isMajorCity: false, deliveryTime: 3, hasExpressDelivery: false, postalCode: "2300", deliveryCharge: 60, isDhaka: true },
      { id: "gopalganj", name: "Gopalganj", division: "Dhaka", isMajorCity: false, deliveryTime: 3, hasExpressDelivery: false, postalCode: "8100", deliveryCharge: 60, isDhaka: true },
      { id: "faridpur", name: "Faridpur", division: "Dhaka", isMajorCity: true, deliveryTime: 3, hasExpressDelivery: false, postalCode: "7800", deliveryCharge: 60, isDhaka: true },
      { id: "madaripur", name: "Madaripur", division: "Dhaka", isMajorCity: false, deliveryTime: 3, hasExpressDelivery: false, postalCode: "7900", deliveryCharge: 60, isDhaka: true },
      { id: "rajbari", name: "Rajbari", division: "Dhaka", isMajorCity: false, deliveryTime: 3, hasExpressDelivery: false, postalCode: "7700", deliveryCharge: 60, isDhaka: true },
      { id: "shariatpur", name: "Shariatpur", division: "Dhaka", isMajorCity: false, deliveryTime: 3, hasExpressDelivery: false, postalCode: "8000", deliveryCharge: 60, isDhaka: true }
    ]
  },
  {
    id: "chattogram",
    name: "Chattogram",
    cities: [
      { id: "chattogram-city", name: "Chattogram", division: "Chattogram", isMajorCity: true, deliveryTime: 3, hasExpressDelivery: true, postalCode: "4000", deliveryCharge: 100, isDhaka: false },
      { id: "comilla", name: "Comilla", division: "Chattogram", isMajorCity: true, deliveryTime: 3, hasExpressDelivery: false, postalCode: "3500", deliveryCharge: 100, isDhaka: false },
      { id: "cox-bazar", name: "Cox's Bazar", division: "Chattogram", isMajorCity: true, deliveryTime: 4, hasExpressDelivery: false, postalCode: "4700", deliveryCharge: 100, isDhaka: false },
      { id: "chandpur", name: "Chandpur", division: "Chattogram", isMajorCity: false, deliveryTime: 4, hasExpressDelivery: false, postalCode: "3600", deliveryCharge: 100, isDhaka: false },
      { id: "feni", name: "Feni", division: "Chattogram", isMajorCity: false, deliveryTime: 4, hasExpressDelivery: false, postalCode: "3900", deliveryCharge: 100, isDhaka: false },
      { id: "lakshmipur", name: "Lakshmipur", division: "Chattogram", isMajorCity: false, deliveryTime: 4, hasExpressDelivery: false, postalCode: "3700", deliveryCharge: 100, isDhaka: false },
      { id: "noakhali", name: "Noakhali", division: "Chattogram", isMajorCity: false, deliveryTime: 4, hasExpressDelivery: false, postalCode: "3800", deliveryCharge: 100, isDhaka: false },
      { id: "bandarban", name: "Bandarban", division: "Chattogram", isMajorCity: false, deliveryTime: 5, hasExpressDelivery: false, postalCode: "4600", deliveryCharge: 100, isDhaka: false },
      { id: "khagrachari", name: "Khagrachari", division: "Chattogram", isMajorCity: false, deliveryTime: 5, hasExpressDelivery: false, postalCode: "4400", deliveryCharge: 100, isDhaka: false },
      { id: "rangamati", name: "Rangamati", division: "Chattogram", isMajorCity: false, deliveryTime: 5, hasExpressDelivery: false, postalCode: "4500", deliveryCharge: 100, isDhaka: false }
    ]
  },
  {
    id: "rajshahi",
    name: "Rajshahi",
    cities: [
      { id: "rajshahi-city", name: "Rajshahi", division: "Rajshahi", isMajorCity: true, deliveryTime: 3, hasExpressDelivery: false, postalCode: "6000", deliveryCharge: 100, isDhaka: false },
      { id: "bogura", name: "Bogura", division: "Rajshahi", isMajorCity: true, deliveryTime: 3, hasExpressDelivery: false, postalCode: "5800", deliveryCharge: 100, isDhaka: false },
      { id: "pabna", name: "Pabna", division: "Rajshahi", isMajorCity: true, deliveryTime: 3, hasExpressDelivery: false, postalCode: "6600", deliveryCharge: 100, isDhaka: false },
      { id: "sirajganj", name: "Sirajganj", division: "Rajshahi", isMajorCity: false, deliveryTime: 4, hasExpressDelivery: false, postalCode: "6700", deliveryCharge: 100, isDhaka: false },
      { id: "naogaon", name: "Naogaon", division: "Rajshahi", isMajorCity: false, deliveryTime: 4, hasExpressDelivery: false, postalCode: "6500", deliveryCharge: 100, isDhaka: false },
      { id: "natore", name: "Natore", division: "Rajshahi", isMajorCity: false, deliveryTime: 4, hasExpressDelivery: false, postalCode: "6400", deliveryCharge: 100, isDhaka: false },
      { id: "chapainawabganj", name: "Chapainawabganj", division: "Rajshahi", isMajorCity: false, deliveryTime: 4, hasExpressDelivery: false, postalCode: "6300", deliveryCharge: 100, isDhaka: false },
      { id: "joypurhat", name: "Joypurhat", division: "Rajshahi", isMajorCity: false, deliveryTime: 4, hasExpressDelivery: false, postalCode: "5900", deliveryCharge: 100, isDhaka: false }
    ]
  },
  {
    id: "khulna",
    name: "Khulna",
    cities: [
      { id: "khulna-city", name: "Khulna", division: "Khulna", isMajorCity: true, deliveryTime: 3, hasExpressDelivery: false, postalCode: "9000", deliveryCharge: 100, isDhaka: false },
      { id: "jessore", name: "Jessore", division: "Khulna", isMajorCity: true, deliveryTime: 3, hasExpressDelivery: false, postalCode: "7400", deliveryCharge: 100, isDhaka: false },
      { id: "satkhira", name: "Satkhira", division: "Khulna", isMajorCity: false, deliveryTime: 4, hasExpressDelivery: false, postalCode: "9400", deliveryCharge: 100, isDhaka: false },
      { id: "magura", name: "Magura", division: "Khulna", isMajorCity: false, deliveryTime: 4, hasExpressDelivery: false, postalCode: "7600", deliveryCharge: 100, isDhaka: false },
      { id: "jhenaidah", name: "Jhenaidah", division: "Khulna", isMajorCity: false, deliveryTime: 4, hasExpressDelivery: false, postalCode: "7300", deliveryCharge: 100, isDhaka: false },
      { id: "kushtia", name: "Kushtia", division: "Khulna", isMajorCity: false, deliveryTime: 4, hasExpressDelivery: false, postalCode: "7000", deliveryCharge: 100, isDhaka: false },
      { id: "bagerhat", name: "Bagerhat", division: "Khulna", isMajorCity: false, deliveryTime: 4, hasExpressDelivery: false, postalCode: "9300", deliveryCharge: 100, isDhaka: false },
      { id: "chuadanga", name: "Chuadanga", division: "Khulna", isMajorCity: false, deliveryTime: 4, hasExpressDelivery: false, postalCode: "7200", deliveryCharge: 100, isDhaka: false },
      { id: "meherpur", name: "Meherpur", division: "Khulna", isMajorCity: false, deliveryTime: 4, hasExpressDelivery: false, postalCode: "7100", deliveryCharge: 100, isDhaka: false }
    ]
  },
  {
    id: "barishal",
    name: "Barishal",
    cities: [
      { id: "barishal-city", name: "Barishal", division: "Barishal", isMajorCity: true, deliveryTime: 4, hasExpressDelivery: false, postalCode: "8200", deliveryCharge: 100, isDhaka: false },
      { id: "bhola", name: "Bhola", division: "Barishal", isMajorCity: false, deliveryTime: 5, hasExpressDelivery: false, postalCode: "8300", deliveryCharge: 100, isDhaka: false },
      { id: "patuakhali", name: "Patuakhali", division: "Barishal", isMajorCity: false, deliveryTime: 5, hasExpressDelivery: false, postalCode: "8600", deliveryCharge: 100, isDhaka: false },
      { id: "pirojpur", name: "Pirojpur", division: "Barishal", isMajorCity: false, deliveryTime: 5, hasExpressDelivery: false, postalCode: "8500", deliveryCharge: 100, isDhaka: false },
      { id: "barguna", name: "Barguna", division: "Barishal", isMajorCity: false, deliveryTime: 5, hasExpressDelivery: false, postalCode: "8700", deliveryCharge: 100, isDhaka: false },
      { id: "jhalokati", name: "Jhalokati", division: "Barishal", isMajorCity: false, deliveryTime: 5, hasExpressDelivery: false, postalCode: "8400", deliveryCharge: 100, isDhaka: false }
    ]
  },
  {
    id: "sylhet",
    name: "Sylhet",
    cities: [
      { id: "sylhet-city", name: "Sylhet", division: "Sylhet", isMajorCity: true, deliveryTime: 3, hasExpressDelivery: false, postalCode: "3100", deliveryCharge: 100, isDhaka: false },
      { id: "habiganj", name: "Habiganj", division: "Sylhet", isMajorCity: false, deliveryTime: 4, hasExpressDelivery: false, postalCode: "3300", deliveryCharge: 100, isDhaka: false },
      { id: "moulvibazar", name: "Moulvibazar", division: "Sylhet", isMajorCity: false, deliveryTime: 4, hasExpressDelivery: false, postalCode: "3200", deliveryCharge: 100, isDhaka: false },
      { id: "sunamganj", name: "Sunamganj", division: "Sylhet", isMajorCity: false, deliveryTime: 4, hasExpressDelivery: false, postalCode: "3000", deliveryCharge: 100, isDhaka: false }
    ]
  },
  {
    id: "rangpur",
    name: "Rangpur",
    cities: [
      { id: "rangpur-city", name: "Rangpur", division: "Rangpur", isMajorCity: true, deliveryTime: 4, hasExpressDelivery: false, postalCode: "5400", deliveryCharge: 100, isDhaka: false },
      { id: "dinajpur", name: "Dinajpur", division: "Rangpur", isMajorCity: true, deliveryTime: 4, hasExpressDelivery: false, postalCode: "5200", deliveryCharge: 100, isDhaka: false },
      { id: "kurigram", name: "Kurigram", division: "Rangpur", isMajorCity: false, deliveryTime: 5, hasExpressDelivery: false, postalCode: "5600", deliveryCharge: 100, isDhaka: false },
      { id: "lalmonirhat", name: "Lalmonirhat", division: "Rangpur", isMajorCity: false, deliveryTime: 5, hasExpressDelivery: false, postalCode: "5500", deliveryCharge: 100, isDhaka: false },
      { id: "nilphamari", name: "Nilphamari", division: "Rangpur", isMajorCity: false, deliveryTime: 5, hasExpressDelivery: false, postalCode: "5300", deliveryCharge: 100, isDhaka: false },
      { id: "panchagarh", name: "Panchagarh", division: "Rangpur", isMajorCity: false, deliveryTime: 5, hasExpressDelivery: false, postalCode: "5100", deliveryCharge: 100, isDhaka: false },
      { id: "thakurgaon", name: "Thakurgaon", division: "Rangpur", isMajorCity: false, deliveryTime: 5, hasExpressDelivery: false, postalCode: "5000", deliveryCharge: 100, isDhaka: false },
      { id: "gaibandha", name: "Gaibandha", division: "Rangpur", isMajorCity: false, deliveryTime: 4, hasExpressDelivery: false, postalCode: "5700", deliveryCharge: 100, isDhaka: false }
    ]
  },
  {
    id: "mymensingh",
    name: "Mymensingh",
    cities: [
      { id: "mymensingh-city", name: "Mymensingh", division: "Mymensingh", isMajorCity: true, deliveryTime: 3, hasExpressDelivery: false, postalCode: "2200", deliveryCharge: 100, isDhaka: false },
      { id: "jamalpur", name: "Jamalpur", division: "Mymensingh", isMajorCity: false, deliveryTime: 4, hasExpressDelivery: false, postalCode: "2000", deliveryCharge: 100, isDhaka: false },
      { id: "sherpur", name: "Sherpur", division: "Mymensingh", isMajorCity: false, deliveryTime: 4, hasExpressDelivery: false, postalCode: "2100", deliveryCharge: 100, isDhaka: false },
      { id: "netrokona", name: "Netrokona", division: "Mymensingh", isMajorCity: false, deliveryTime: 4, hasExpressDelivery: false, postalCode: "2400", deliveryCharge: 100, isDhaka: false }
    ]
  }
];

// Helper functions
export const getAllCities = (): City[] => {
  return bangladeshDivisions.flatMap(division => division.cities);
};

export const getCitiesByDivision = (divisionId: string): City[] => {
  const division = bangladeshDivisions.find(d => d.id === divisionId);
  return division ? division.cities : [];
};

export const getMajorCities = (): City[] => {
  return getAllCities().filter(city => city.isMajorCity);
};

export const getCitiesWithExpressDelivery = (): City[] => {
  return getAllCities().filter(city => city.hasExpressDelivery);
};

export const getDeliveryTimeByCity = (cityId: string): number => {
  const city = getAllCities().find(c => c.id === cityId);
  return city ? city.deliveryTime : 5; // Default to 5 days if city not found
};

export const getDeliveryChargeByCity = (cityId: string): number => {
  const city = getAllCities().find(c => c.id === cityId);
  return city ? city.deliveryCharge : 100; // Default to 100 tk if city not found
};

export const isDhakaCity = (cityId: string): boolean => {
  const city = getAllCities().find(c => c.id === cityId);
  return city ? city.isDhaka : false;
};

export const searchCities = (query: string): City[] => {
  const searchTerm = query.toLowerCase();
  return getAllCities().filter(city => 
    city.name.toLowerCase().includes(searchTerm) ||
    city.division.toLowerCase().includes(searchTerm)
  );
};

// Get divisions for dropdown
export const getDivisions = () => {
  return bangladeshDivisions.map(division => ({
    id: division.id,
    name: division.name
  }));
};

// Get delivery charge based on location type
export const getDeliveryChargeByLocation = (isDhaka: boolean): number => {
  return isDhaka ? 60 : 100;
};
