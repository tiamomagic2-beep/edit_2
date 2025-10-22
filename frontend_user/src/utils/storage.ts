// src/utils/storage.ts - Firebase Firestore 버전
import { FirestoreService } from '../services/firestoreService';
import type { TextItem, ImageItem } from '../types';

// 현재 사용자 ID (실제 앱에서는 인증 시스템에서 가져옴)
const CURRENT_USER_ID = 'demo-user-123';

// Firebase 기반 프로젝트 저장소 API
export class ProjectStorageAPI {
  // 프로젝트 생성
  static async createProject(name: string, pdfFile?: File): Promise<string> {
    try {
      return await FirestoreService.createProject(CURRENT_USER_ID, name, pdfFile);
    } catch (error) {
      console.error('Create project error:', error);
      throw new Error('프로젝트 생성에 실패했습니다.');
    }
  }

  // 프로젝트 저장
  static async saveProject(
    projectId: string,
    itemsByPage: Record<number, { textItems: TextItem[]; imageItems: ImageItem[] }>
  ): Promise<void> {
    try {
      await FirestoreService.saveProject(projectId, itemsByPage);
    } catch (error) {
      console.error('Save project error:', error);
      throw new Error('프로젝트 저장에 실패했습니다.');
    }
  }

  // 프로젝트 불러오기
  static async loadProject(projectId: string): Promise<{
    project: any;
    itemsByPage: Record<number, { textItems: TextItem[]; imageItems: ImageItem[] }>;
  }> {
    try {
      const [project, itemsByPage] = await Promise.all([
        FirestoreService.getProject(projectId),
        FirestoreService.loadProjectPages(projectId)
      ]);

      if (!project) {
        throw new Error('프로젝트를 찾을 수 없습니다.');
      }

      return { project, itemsByPage };
    } catch (error) {
      console.error('Load project error:', error);
      throw new Error('프로젝트 불러오기에 실패했습니다.');
    }
  }

  // 자동저장 (페이지별 저장)
  static async autoSave(
    projectId: string,
    pageNumber: number,
    textItems: TextItem[],
    imageItems: ImageItem[]
  ): Promise<void> {
    try {
      await FirestoreService.savePage(projectId, pageNumber, textItems, imageItems);
    } catch (error) {
      console.error('Auto save error:', error);
      // 자동저장 실패는 사용자에게 알리지 않음 (백그라운드 작업)
    }
  }

  // 프로젝트 목록 조회
  static async getProjectList(): Promise<Array<{ id: string; name: string; updatedAt: Date }>> {
    try {
      const projects = await FirestoreService.getProjectList(CURRENT_USER_ID);
      return projects.map((project) => ({
        id: project.id,
        name: project.name,
        updatedAt: project.updatedAt.toDate()
      }));
    } catch (error) {
      console.error('Get project list error:', error);
      throw new Error('프로젝트 목록 조회에 실패했습니다.');
    }
  }

  // 프로젝트 삭제
  static async deleteProject(projectId: string): Promise<void> {
    try {
      await FirestoreService.deleteProject(projectId);
    } catch (error) {
      console.error('Delete project error:', error);
      throw new Error('프로젝트 삭제에 실패했습니다.');
    }
  }

  // 이미지 업로드
  static async uploadImage(projectId: string, imageFile: File): Promise<string> {
    try {
      return await FirestoreService.uploadImage(projectId, imageFile);
    } catch (error) {
      console.error('Upload image error:', error);
      throw new Error('이미지 업로드에 실패했습니다.');
    }
  }
}
