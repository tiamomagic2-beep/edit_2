import React from 'react';
import './Pagination.css';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPrevPage: () => void;
  onNextPage: () => void;
}

const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  onPrevPage,
  onNextPage
}) => {
  // 현재 페이지가 속한 5개 페이지 블록의 시작 페이지 계산
  const getCurrentBlockStart = () => {
    return Math.floor((currentPage - 1) / 5) * 5 + 1;
  };

  // 현재 페이지가 속한 5개 페이지 블록의 끝 페이지 계산
  const getCurrentBlockEnd = () => {
    const start = getCurrentBlockStart();
    return Math.min(start + 4, totalPages);
  };

  // 현재 블록에서 표시할 페이지 번호들 생성
  const getPageNumbers = () => {
    const start = getCurrentBlockStart();
    const end = getCurrentBlockEnd();
    const pages = [];
    
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    
    return pages;
  };

  const pageNumbers = getPageNumbers();

  return (
    <div className="pagination-container">
      {/* 이전 페이지 블록 버튼 */}
      <button
        onClick={onPrevPage}
        disabled={currentPage <= 1}
        className="pagination-nav-btn pagination-prev-btn"
      >
        <span>&lt;</span>
      </button>

      {/* 페이지 번호 컨테이너 */}
      <div className="pagination-pages-container">
        {pageNumbers.map((pageNum) => (
          <button
            key={pageNum}
            onClick={() => onPageChange(pageNum)}
            className={`pagination-page-btn ${
              pageNum === currentPage ? 'pagination-page-btn--active' : ''
            }`}
          >
            {pageNum}
          </button>
        ))}
      </div>

      {/* 다음 페이지 블록 버튼 */}
      <button
        onClick={onNextPage}
        disabled={currentPage >= totalPages}
        className="pagination-nav-btn pagination-next-btn"
      >
        <span>&gt;</span>
      </button>
    </div>
  );
};

export default Pagination;
