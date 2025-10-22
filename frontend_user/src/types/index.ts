export type TextItem = {
  id: string;
  text: string;
  x: number;
  y: number;
  fontSize: number;
  fontFamily: string;
  color: string;
  align: 'left' | 'center' | 'right';
  width: number;
  scaleWithAnchor?: boolean;
};

export type ImageItem = {
  id: string;
  image: HTMLImageElement;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
};

export type SerializableImageItem = {
  id: string;
  imageSrc: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
};

export type StorageData = {
  textItems: TextItem[];
  imageItems: SerializableImageItem[];
  lastModified: number;
  version: string;
  scaleRatio?: number;
  pdfWidth: number;
  pdfHeight: number;
  backgroundImageSrc?: string;
};
