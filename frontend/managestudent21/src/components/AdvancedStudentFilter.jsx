/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { FaChevronDown, FaChevronUp, FaFilter, FaRotateLeft } from "react-icons/fa6";

const RANKS = ["Giỏi", "Khá", "Trung bình", "Yếu"];

const defaultFilters = {
  query: "",
  className: "",
  ranks: [],
  sortBy: "",
  sortDir: "asc",
};

const AdvancedStudentFilter = ({ classes = [], onChange, onReset }) => {
  const [isOpen, setIsOpen] = useState(true);
  const [filters, setFilters] = useState(defaultFilters);
  const [queryDraft, setQueryDraft] = useState("");

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setFilters((prev) => ({ ...prev, query: queryDraft.trim() }));
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [queryDraft]);

  useEffect(() => {
    onChange(filters);
  }, [filters, onChange]);

  const handleRankChange = (rank) => {
    setFilters((prev) => {
      const hasRank = prev.ranks.includes(rank);
      return {
        ...prev,
        ranks: hasRank
          ? prev.ranks.filter((item) => item !== rank)
          : [...prev.ranks, rank],
      };
    });
  };

  const handleSortChange = (value) => {
    if (!value) {
      setFilters((prev) => ({ ...prev, sortBy: "", sortDir: "asc" }));
      return;
    }
    const [sortBy, sortDir] = value.split(":");
    setFilters((prev) => ({ ...prev, sortBy, sortDir }));
  };

  const resetFilters = () => {
    setQueryDraft("");
    setFilters(defaultFilters);
    onReset?.();
  };

  const selectedSort = filters.sortBy
    ? `${filters.sortBy}:${filters.sortDir}`
    : "";

  return (
    <section className="border rounded-2 bg-white mb-3">
      <div className="d-flex align-items-center justify-content-between px-3 py-2 border-bottom">
        <div className="d-flex align-items-center gap-2 fw-semibold">
          <FaFilter />
          <span>Bộ lọc nâng cao</span>
        </div>
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label="Toggle advanced filters"
        >
          {isOpen ? <FaChevronUp /> : <FaChevronDown />}
        </button>
      </div>

      {isOpen && (
        <div className="p-3">
          <div className="row g-3 align-items-end">
            <div className="col-12 col-lg-4">
              <label className="form-label fw-semibold">Tên hoặc mã SV</label>
              <input
                type="search"
                className="form-control"
                placeholder="Nhập tên hoặc mã sinh viên"
                value={queryDraft}
                onChange={(event) => setQueryDraft(event.target.value)}
              />
            </div>

            <div className="col-12 col-md-6 col-lg-3">
              <label className="form-label fw-semibold">Lớp</label>
              <select
                className="form-select"
                value={filters.className}
                onChange={(event) =>
                  setFilters((prev) => ({
                    ...prev,
                    className: event.target.value,
                  }))
                }
              >
                <option value="">Tất cả lớp</option>
                {classes.map((className) => (
                  <option value={className} key={className}>
                    {className}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12 col-md-6 col-lg-3">
              <label className="form-label fw-semibold">Sắp xếp</label>
              <select
                className="form-select"
                value={selectedSort}
                onChange={(event) => handleSortChange(event.target.value)}
              >
                <option value="">Mặc định</option>
                <option value="fullName:asc">Tên A-Z</option>
                <option value="gpa:asc">Điểm tăng dần</option>
                <option value="gpa:desc">Điểm giảm dần</option>
              </select>
            </div>

            <div className="col-12 col-lg-2 d-grid">
              <button
                type="button"
                className="btn btn-outline-danger d-flex align-items-center justify-content-center gap-2"
                onClick={resetFilters}
              >
                <FaRotateLeft />
                <span>Đặt lại</span>
              </button>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-3 mt-3">
            {RANKS.map((rank) => (
              <div className="form-check" key={rank}>
                <input
                  className="form-check-input"
                  type="checkbox"
                  id={`rank-${rank}`}
                  checked={filters.ranks.includes(rank)}
                  onChange={() => handleRankChange(rank)}
                />
                <label className="form-check-label" htmlFor={`rank-${rank}`}>
                  {rank}
                </label>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

export default AdvancedStudentFilter;
