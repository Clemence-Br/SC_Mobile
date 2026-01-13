export type InterestPoint = {
  id: string;
  order: number;
  lat: number;
  lng: number;
  title: string;
  comment: string;
  images: string[];
};

export type InterestPointForUpload = {
  posX: number;
  posY: number;
  title: string;
  comment: string;
  imagesBase64: string[];
};

export type Geometry = {
  type: "polygon" | "line";
  data: {
    coordinates: number[][];
    style: {
      fillColor?: string;
      color?: string;
      weight?: number;
      opacity?: number;
      fillOpacity?: number;
    };
  };
  title: string;
  comment: string;
  isPath: boolean;
};

export type Equipement = {
  id: string;
  name: string;
  isPolyline: boolean;
  length: number | null;
  description: string;
};

export type SecurityMeasure = {
  id: string;
  title: string;
  pos: {x: number;y: number;}[] | {x: number;y: number;};
  comment: string;
  equipment: Equipement;
  installDate: string | null;
  uninstallDate: string | null;
  equipmentCount: number;
  install: boolean;
  uninstall: boolean;
  order: number;
  installComplete: boolean;
  uninstallComplete: boolean;
};

export type Project = {
  id: string;
  name: string;
  beginsAt: string;
  endsAt: string;
};

export type People = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
};

export type Team = {
  id: string;
  number: string;
  name: string;
  members: People[];
};
