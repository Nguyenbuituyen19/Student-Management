import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaEdit, FaEye, FaFileExcel, FaTrashAlt } from "react-icons/fa";
import { IoMdAddCircle } from "react-icons/io";
import { toast } from "react-toastify";
import { AdvancedStudentFilter, AvatarImage } from "../components";
import ApiService from "../service/ApiService";

const AdminStudentsPage = () => {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [filters, setFilters] = useState({});
  const canManageInfo = ApiService.canManageStudentInfo();

  const loadStudents = useCallback(async (currentFilters = {}) => {
    try {
      const result = await ApiService.getAllStudent(currentFilters);
      if (result.statusCode === 200) {
        setStudents(result.studentList || []);
      }
    } catch (error) {
      console.log(error);
      toast.error("Không tải được danh sách sinh viên");
    }
  }, []);

  const loadClasses = async () => {
    try {
      const result = await ApiService.getDistinctClasses();
      setClasses(result || []);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    loadClasses();
  }, []);

  useEffect(() => {
    loadStudents(filters);
  }, [filters, loadStudents]);

  const deleteStudentById = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa sinh viên này?")) {
      return;
    }
    try {
      const result = await ApiService.deleteStudentById(id);
      if (result.statusCode === 200) {
        loadStudents(filters);
        loadClasses();
        toast.success("Đã xóa sinh viên");
      }
    } catch (error) {
      console.log(error);
      toast.error("Không thể xóa sinh viên");
    }
  };

  const exportExcel = async () => {
    try {
      const blob = await ApiService.exportStudents(filters);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "students.xlsx";
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.log(error);
      toast.error("Không xuất được Excel");
    }
  };

  const handleFilterChange = useCallback((nextFilters) => {
    setFilters(nextFilters);
  }, []);

  return (
    <div className="container-fluid py-3">
      <div className="d-flex flex-wrap gap-2 align-items-center justify-content-between mb-3">
        {canManageInfo ? (
          <Link
            to="/admin/addStudent"
            className="btn btn-success d-flex align-items-center gap-2"
          >
            <IoMdAddCircle style={{ fontSize: "20px" }} />
            <span>Thêm sinh viên</span>
          </Link>
        ) : (
          <div />
        )}
        {canManageInfo && (
          <button
            type="button"
            className="btn btn-outline-success d-flex align-items-center gap-2"
            onClick={exportExcel}
          >
            <FaFileExcel />
            <span>Xuất Excel</span>
          </button>
        )}
      </div>

      <AdvancedStudentFilter classes={classes} onChange={handleFilterChange} />

      <div className="table-responsive">
        <table className="table table-striped table-bordered align-middle">
          <thead>
            <tr>
              <th scope="col">STT</th>
              <th scope="col">Mã SV</th>
              <th scope="col">Họ tên</th>
              <th scope="col">Giới tính</th>
              <th scope="col">Ngày sinh</th>
              <th scope="col">Lớp</th>
              <th scope="col">GPA</th>
              <th scope="col">Học lực</th>
              <th scope="col" className="text-center">
                Thao tác
              </th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 ? (
              <tr>
                <td colSpan="9" className="text-center text-muted py-4">
                  Không có sinh viên phù hợp
                </td>
              </tr>
            ) : (
              students.map((student, index) => (
                <tr key={student.id}>
                  <th scope="row">{index + 1}</th>
                  <td>{student.studentCode}</td>
                  <td>
                    <div className="d-flex align-items-center">
                      <AvatarImage
                        avatar={student.avatar}
                        alt={student.fullName}
                        className="rounded-circle me-2"
                        style={{
                          width: "40px",
                          height: "40px",
                          objectFit: "cover",
                        }}
                      />
                      {student.fullName}
                    </div>
                  </td>
                  <td>{student.gender}</td>
                  <td>{student.dateOfBirth}</td>
                  <td>{student.className}</td>
                  <td>{student.gpa ? Number(student.gpa).toFixed(2) : "0.00"}</td>
                  <td>{student.academicRank}</td>
                  <td>
                    <div className="d-flex justify-content-center gap-2">
                      <Link
                        to={`/admin/students/${student.id}`}
                        className="btn btn-info btn-sm"
                      >
                        <FaEye />
                      </Link>
                      {canManageInfo && (
                        <Link
                          to={`/admin/updateStudent/${student.id}`}
                          className="btn btn-warning btn-sm"
                        >
                          <FaEdit />
                        </Link>
                      )}
                      {canManageInfo && (
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => deleteStudentById(student.id)}
                        >
                          <FaTrashAlt />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminStudentsPage;
