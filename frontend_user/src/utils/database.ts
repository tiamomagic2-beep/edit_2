// src/utils/database.ts
import Dexie, { type Table } from 'dexie';
import type { SerializableImageItem, TextItem } from '../types';

export interface ProjectData {
  id?: number;
  name: string;
  textItems: TextItem[];
  imageItems: SerializableImageItem[];
  imageBlobs: { [key: string]: Blob }; // 이미지 실제 데이터
  createdAt: Date;
  updatedAt: Date;
}

export class AppDatabase extends Dexie {
  projects!: Table<ProjectData>;

  constructor() {
    super('CanvasPrototypeDB');
    this.version(1).stores({
      projects: '++id, name, createdAt, updatedAt'
    });
  }
}

export const db = new AppDatabase();
