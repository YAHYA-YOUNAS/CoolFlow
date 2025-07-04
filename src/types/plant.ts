export interface Plant {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  created_at: string;
  updated_at: string;
}

export interface CreatePlantData {
  name: string;
  address: string;
  phone: string;
  email: string;
}

export interface UpdatePlantData extends CreatePlantData {
  id: string;
}