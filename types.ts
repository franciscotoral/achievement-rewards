export interface Achievement {
  id: string;
  title: string;
  description: string;
  points: number;
  date: string;
  imageUrl?: string;
}

export interface Gift {
  id: string;
  name: string;
  description: string;
  cost: number;
  imageUrl: string;
}

export interface UserProfile {
  name: string;
  email: string;
  address: {
    street: string;
    city: string;
    state: string;
    zip: string;
  };
}

export interface UserData {
  profile: UserProfile;
  points: number;
  achievements: Achievement[];
}

export type Page = 'dashboard' | 'gifts' | 'profile';