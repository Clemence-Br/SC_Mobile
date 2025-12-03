export type InterestPoint = {
  id: string;
  order: number;
  lat: number;
  lng: number;
  comment: string;
  images: string[];
};

export type InterestPointForUpload = {
  posX: number;
  posY: number;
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
