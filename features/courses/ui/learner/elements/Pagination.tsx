type PaginationProps = {
  currentPage: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
};

export default function Pagination({
  currentPage,
  totalItems,
  itemsPerPage,
  onPageChange,
}: PaginationProps) {
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const maxVisiblePageNumbers = 6;
  
  const start = (currentPage - 1) * itemsPerPage + 1;
  const end = Math.min(currentPage * itemsPerPage, totalItems);
  
  // Handle page change
  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      onPageChange(page);
    }
  };
  
  const pageNumbers = Array.from({ length: maxVisiblePageNumbers }, (_, i) => i + 1);
  
  return (
    <div className="d-flex justify-content-between align-items-center p-3">
      <div className="text-gray-700 fs-6">
        Showing {start} to {end} of {totalItems} entries
      </div>
      
      <nav aria-label="Page navigation">
        <ul className="pagination mb-0">
          <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
            <button
              className="page-link"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              aria-label="Previous"
            >
              &lsaquo;
            </button>
          </li>
          
          {pageNumbers.map((page) => (
            <li
              key={page}
              className={`page-item ${page === currentPage ? "active" : ""}`}
            >
              <button
                className={`page-link btn btn-sm ${
                  page === currentPage ? "btn-success text-white" : ""
                }`}
                onClick={() => handlePageChange(page)}
                disabled={page > totalPages}
              >
                {page}
              </button>
            </li>
          ))}
          
          <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
            <button
              className="page-link"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              aria-label="Next"
            >
              &rsaquo;
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
};
