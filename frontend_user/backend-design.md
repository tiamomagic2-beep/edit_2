# 백엔드 설계 문서

## 데이터베이스 스키마

### 1. Users 테이블

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(100),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### 2. Projects 테이블

```sql
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  pdf_file_path VARCHAR(500), -- S3 경로
  pdf_file_size BIGINT,
  total_pages INTEGER,
  status VARCHAR(20) DEFAULT 'draft', -- draft, completed, archived
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### 3. Project_Pages 테이블

```sql
CREATE TABLE project_pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  page_number INTEGER NOT NULL,
  text_items JSONB DEFAULT '[]',
  image_items JSONB DEFAULT '[]',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(project_id, page_number)
);
```

### 4. Project_Images 테이블 (이미지 메타데이터)

```sql
CREATE TABLE project_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  image_id VARCHAR(100) NOT NULL, -- 프론트엔드의 이미지 ID
  file_path VARCHAR(500), -- S3 경로
  file_size BIGINT,
  mime_type VARCHAR(100),
  created_at TIMESTAMP DEFAULT NOW()
);
```

## API 엔드포인트 설계

### 인증

- POST /api/auth/login
- POST /api/auth/register
- POST /api/auth/refresh
- POST /api/auth/logout

### 프로젝트 관리

- GET /api/projects - 프로젝트 목록
- POST /api/projects - 새 프로젝트 생성
- GET /api/projects/:id - 프로젝트 상세
- PUT /api/projects/:id - 프로젝트 수정
- DELETE /api/projects/:id - 프로젝트 삭제

### 임시저장/불러오기

- POST /api/projects/:id/save - 전체 저장
- PUT /api/projects/:id/autosave - 자동저장
- GET /api/projects/:id/load - 프로젝트 불러오기
- POST /api/projects/:id/pages/:pageNum - 페이지별 저장

### 파일 관리

- POST /api/files/upload/pdf - PDF 업로드
- POST /api/files/upload/image - 이미지 업로드
- GET /api/files/:id - 파일 다운로드
- DELETE /api/files/:id - 파일 삭제

## 데이터 구조

### TextItem (JSONB)

```json
{
  "id": "uuid",
  "text": "string",
  "x": 100,
  "y": 200,
  "fontSize": 16,
  "fontFamily": "Arial",
  "color": "#000000",
  "align": "left",
  "width": 200
}
```

### ImageItem (JSONB)

```json
{
  "id": "uuid",
  "imageId": "image_reference_id",
  "x": 100,
  "y": 200,
  "width": 300,
  "height": 200,
  "rotation": 0
}
```
