export type Sponsor = {
  name: string;
  text?: string;
  logo?: string; // path of an image in public/, e.g. "/sponsors/kiosco.png"
  url?: string; // must start with https://
};

// Each screen shows one, in this order. While the list is empty the space is offered.
export const SPONSORS: Sponsor[] = [];
