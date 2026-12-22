// Shared shape for a guest's bio — public fields + private (host-only) fields.
export type BioForm = {
  // Public — shared with the group
  name: string;
  homeBase: string;
  does: string;
  drew: string;
  funFact: string;
  photo: string; // profile photo, stored as a data URL (local) for now
  // Private — only the host sees these
  phone: string;
  arrival: string;
  departure: string;
  dietary: string;
  medical: string;
  emergency: string;
  healthInsurance: string;
  tripInsurance: string;
};

export const EMPTY_BIO: BioForm = {
  name: '', homeBase: '', does: '', drew: '', funFact: '', photo: '',
  phone: '', arrival: '', departure: '', dietary: '', medical: '', emergency: '',
  healthInsurance: '', tripInsurance: '',
};
