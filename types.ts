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
    coordinates: number[][],
    style: {
      fillColor?: string;
      color?: string;
      weight?: number;
      opacity?: number;
      fillOpacity?: number;
    };
  };
  comment: string;
};

export type SecurityMeasure = {
  id: string;
  lat: number;
  lng: number;
  title: string;
  comment: string;
  installDate: string | null;
  uninstallDate: string | null;
  equipmentType: string;
  order: number;
};
