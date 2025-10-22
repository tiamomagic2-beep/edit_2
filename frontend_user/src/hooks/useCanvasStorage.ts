import { useState } from 'react';
import type { TextItem, ImageItem, SerializableImageItem, StorageData } from '../types';

export const useCanvasStorage = () => {
  const [isLoading, setIsLoading] = useState(false);

  const saveProject = async (
    textItems: TextItem[],
    imageItems: ImageItem[],
    currentPage: number,
    scaleRatio: number,
    backgroundImageSrc?: string
  ) => {
    setIsLoading(true);
    try {
      // 기존 저장된 데이터 불러오기
      const existingDataStr = localStorage.getItem('canvas-project');
      let allData: { [pageNumber: number]: StorageData } = {};

      if (existingDataStr) {
        allData = JSON.parse(existingDataStr);
      }

      // HTMLImageElement를 SerializableImageItem으로 변환
      const serializableImages: SerializableImageItem[] = imageItems.map((item) => ({
        id: item.id,
        imageSrc: item.image.src,
        x: item.x,
        y: item.y,
        width: item.width,
        height: item.height,
        rotation: item.rotation
      }));
      const prevPageData = allData[currentPage] || {};
      // 현재 페이지의 데이터 저장
      const pageData: StorageData = {
        ...prevPageData,
        textItems,
        imageItems: serializableImages,
        lastModified: Date.now(),
        version: '1.0.0',
        scaleRatio
        // backgroundImageSrc
      };
      if (backgroundImageSrc !== undefined) {
        pageData.backgroundImageSrc = backgroundImageSrc;
      }

      allData[currentPage] = pageData;
      localStorage.setItem('canvas-project', JSON.stringify(allData));

      console.log(`페이지 ${currentPage} 저장 완료`);
    } catch (error) {
      console.error('Save failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadProject = async (
    currentPage: number
  ): Promise<{
    textItems: TextItem[];
    imageItems: ImageItem[];
    scaleRatio?: number;
  } | null> => {
    setIsLoading(true);
    try {
      const data = localStorage.getItem('canvas-project');
      if (!data) return null;

      const allData: { [pageNumber: number]: StorageData } = JSON.parse(data);
      const pageData = allData[currentPage];

      if (!pageData) {
        console.log(`페이지 ${currentPage}에 저장된 데이터가 없습니다`);
        return null;
      }

      // SerializableImageItem을 ImageItem으로 복원
      const imageItems: ImageItem[] = await Promise.all(
        pageData.imageItems.map(async (item) => {
          const img = new Image();
          img.src = item.imageSrc;
          await new Promise((resolve) => {
            img.onload = resolve;
          });

          return {
            id: item.id,
            image: img,
            x: item.x,
            y: item.y,
            width: item.width,
            height: item.height,
            rotation: item.rotation
          };
        })
      );

      return {
        textItems: pageData.textItems,
        imageItems,
        scaleRatio: pageData.scaleRatio
      };
    } catch (error) {
      console.error('Load failed:', error);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  // 저장된 페이지 목록 가져오기
  const getSavedPages = (): number[] => {
    try {
      const data = localStorage.getItem('canvas-project');
      if (!data) return [];

      const allData: { [pageNumber: number]: StorageData } = JSON.parse(data);
      return Object.keys(allData)
        .map((page) => parseInt(page))
        .sort((a, b) => a - b);
    } catch (error) {
      console.error('저장된 페이지 목록 조회 실패:', error);
      return [];
    }
  };

  // 특정 페이지 데이터 삭제
  const deletePage = (pageNumber: number): boolean => {
    try {
      const data = localStorage.getItem('canvas-project');
      if (!data) return false;

      const allData: { [pageNumber: number]: StorageData } = JSON.parse(data);
      if (allData[pageNumber]) {
        delete allData[pageNumber];
        localStorage.setItem('canvas-project', JSON.stringify(allData));
        console.log(`페이지 ${pageNumber} 삭제 완료`);
        return true;
      }
      return false;
    } catch (error) {
      console.error('페이지 삭제 실패:', error);
      return false;
    }
  };

  return { saveProject, loadProject, getSavedPages, deletePage, isLoading };
};
