export type InterestPoint = {
  id: string;
  order: number;
  lat: number;
  lng: number;
  comment: string;
  image: string;
};

export type InterestPointForUpload = {
  posX: number;
  posY: number;
  comment: string;
  imagesBase64: string[];
};
