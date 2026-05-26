import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaEye } from "react-icons/fa";
import { toast } from "react-toastify";
import { AdvancedStudentFilter, AvatarImage } from "../components";
import ApiService from "../service/ApiService";

const StudentsPage = () => {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [filters, setFilters] = useState({});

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

  useEffect(() => {
    const loadClasses = async () => {
      try {
        const result = await ApiService.getDistinctClasses();
        setClasses(result || []);
      } catch (error) {
        console.log(error);
      }
    };
    loadClasses();
  }, []);

  useEffect(() => {
    loadStudents(filters);
  }, [filters, loadStudents]);

  const handleFilterChange = useCallback((nextFilters) => {
    setFilters(nextFilters);
  }, []);

  return (
    <div>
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
                Xem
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
                  <td className="text-center">
                    <Link
                      to={`/user/students/${student.id}`}
                      className="btn btn-info btn-sm"
                    >
                      <FaEye />
                    </Link>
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

export default StudentsPage;
