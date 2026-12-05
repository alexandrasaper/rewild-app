// Shared shape for a guest's bio — public fields + private (host-only) fields.
export type BioForm = {
  // Public — shared with the group
  name: string;
  homeBase: string;
  does: string;
  drew: string;
  funFact: string;
  // Private — only the host sees these
  arrival: string;
  departure: string;
  dietary: string;
  medical: string;
  emergency: string;
  insurance: string;
};

export const EMPTY_BIO: BioForm = {
  name: '', homeBase: '', does: '', drew: '', funFact: '',
  arrival: '', departure: '', dietary: '', medical: '', emergency: '', insurance: '',
};
