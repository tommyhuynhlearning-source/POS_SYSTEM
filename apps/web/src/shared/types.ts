export type Dish = {
  id: string;
  name: string;
  description: string;
  priceMinor: number;
  available: boolean;
};

export type User = {
  id: string;
  email: string;
  role: string;
  restaurantId: string | null;
  restaurantName: string;
  status: string;
  slug: string | null;
};
