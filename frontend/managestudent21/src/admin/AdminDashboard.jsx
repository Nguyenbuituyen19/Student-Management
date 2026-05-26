import { useEffect, useMemo, useState } from "react";
import { FaChartPie, FaStar, FaUserGraduate } from "react-icons/fa";
import { toast } from "react-toastify";
import ApiService from "../service/ApiService";

const RANK_COLORS = {
  Giỏi: "#198754",
  Khá: "#0d6efd",
  "Trung bình": "#ffc107",
  Yếu: "#dc3545",
};

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalStudents: 0,
    averageGpa: 0,
    rankCounts: {},
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const result = await ApiService.getStudentStats();
        if (result.statusCode === 200) {
          setStats(result.studentStats);
        }
      } catch (error) {
        console.log(error);
        toast.error("Không tải được thống kê sinh viên");
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  const chartData = useMemo(() => {
    const entries = Object.entries(RANK_COLORS).map(([rank, color]) => ({
      rank,
      color,
      count: Number(stats.rankCounts?.[rank] || 0),
    }));
    const total = entries.reduce((sum, item) => sum + item.count, 0);
    let current = 0;
    const gradientParts = entries.map((item) => {
      const start = current;
      const angle = total === 0 ? 0 : (item.count / total) * 360;
      current += angle;
      return `${item.color} ${start}deg ${current}deg`;
    });

    return {
      entries,
      total,
      background:
        total === 0
          ? "#e9ecef"
          : `conic-gradient(${gradientParts.join(", ")})`,
    };
  }, [stats.rankCounts]);

  return (
    <div className="container-fluid py-3">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <h2 className="h4 mb-1">Dashboard tổng quan</h2>
          <p className="text-muted mb-0">Thống kê nhanh tình hình sinh viên</p>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-12 col-md-6 col-xl-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex align-items-center justify-content-between">
              <div>
                <p className="text-muted mb-1">Tổng số SV</p>
                <h3 className="mb-0">{loading ? "..." : stats.totalStudents}</h3>
              </div>
              <div className="rounded-2 bg-primary-subtle text-primary p-3">
                <FaUserGraduate size={24} />
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-6 col-xl-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex align-items-center justify-content-between">
              <div>
                <p className="text-muted mb-1">GPA trung bình hệ thống</p>
                <h3 className="mb-0">
                  {loading ? "..." : Number(stats.averageGpa || 0).toFixed(2)}
                </h3>
              </div>
              <div className="rounded-2 bg-success-subtle text-success p-3">
                <FaStar size={24} />
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-xl-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex align-items-center justify-content-between">
              <div>
                <p className="text-muted mb-1">Nhóm học lực</p>
                <h3 className="mb-0">{chartData.total}</h3>
              </div>
              <div className="rounded-2 bg-warning-subtle text-warning p-3">
                <FaChartPie size={24} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <div className="row g-4 align-items-center">
            <div className="col-12 col-lg-5 d-flex justify-content-center">
              <div
                className="rounded-circle position-relative"
                style={{
                  width: "240px",
                  height: "240px",
                  background: chartData.background,
                }}
                aria-label="Biểu đồ tỷ lệ học lực"
              >
                <div
                  className="position-absolute top-50 start-50 translate-middle rounded-circle bg-white d-flex flex-column align-items-center justify-content-center"
                  style={{ width: "132px", height: "132px" }}
                >
                  <span className="text-muted">Tổng</span>
                  <strong className="fs-3">{chartData.total}</strong>
                </div>
              </div>
            </div>

            <div className="col-12 col-lg-7">
              <h3 className="h5 mb-3">Tỷ lệ học lực</h3>
              <div className="row g-3">
                {chartData.entries.map((item) => {
                  const percent =
                    chartData.total === 0
                      ? 0
                      : Math.round((item.count / chartData.total) * 100);
                  return (
                    <div className="col-12 col-sm-6" key={item.rank}>
                      <div className="border rounded-2 p-3">
                        <div className="d-flex align-items-center justify-content-between">
                          <div className="d-flex align-items-center gap-2">
                            <span
                              className="rounded-circle"
                              style={{
                                width: "12px",
                                height: "12px",
                                backgroundColor: item.color,
                              }}
                            />
                            <strong>{item.rank}</strong>
                          </div>
                          <span className="text-muted">{percent}%</span>
                        </div>
                        <div className="fs-4 mt-2">{item.count}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
