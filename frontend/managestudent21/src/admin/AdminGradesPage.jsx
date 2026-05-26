import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { AvatarImage } from "../components";
import ApiService from "../service/ApiService";

const emptyGrade = {
  subjectId: "",
  score: "",
  semester: "HK1",
  academicYear: "2025-2026",
  note: "",
};

const AdminGradesPage = () => {
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [grades, setGrades] = useState([]);
  const [formData, setFormData] = useState(emptyGrade);
  const [editingId, setEditingId] = useState(null);

  const selectedStudent = useMemo(
    () => students.find((student) => String(student.id) === String(selectedStudentId)),
    [students, selectedStudentId]
  );

  const activeSubjects = subjects.filter((subject) => subject.active !== false);

  const loadStudents = async () => {
    try {
      const result = await ApiService.getAllStudent({
        sortBy: "studentCode",
        sortDir: "asc",
      });
      if (result.statusCode === 200) {
        const list = result.studentList || [];
        setStudents(list);
        if (!selectedStudentId && list.length > 0) {
          setSelectedStudentId(String(list[0].id));
        }
      }
    } catch (error) {
      toast.error("Không tải được danh sách sinh viên");
    }
  };

  const loadSubjects = async () => {
    try {
      const result = await ApiService.getAllSubjects();
      if (result.statusCode === 200) {
        setSubjects(result.subjectList || []);
      }
    } catch (error) {
      toast.error("Không tải được danh sách môn học");
    }
  };

  const loadGrades = async (studentId) => {
    if (!studentId) {
      setGrades([]);
      return;
    }
    try {
      const result = await ApiService.getStudentGrades(studentId);
      if (result.statusCode === 200) {
        setGrades(result.gradeList || []);
      }
    } catch (error) {
      toast.error("Không tải được bảng điểm");
    }
  };

  useEffect(() => {
    loadStudents();
    loadSubjects();
  }, []);

  useEffect(() => {
    loadGrades(selectedStudentId);
    setEditingId(null);
    setFormData(emptyGrade);
  }, [selectedStudentId]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!selectedStudentId) {
      toast.error("Vui lòng chọn sinh viên");
      return;
    }
    try {
      const payload = {
        ...formData,
        subjectId: Number(formData.subjectId),
        score: Number(formData.score),
      };
      const result = editingId
        ? await ApiService.updateGrade(editingId, payload)
        : await ApiService.addStudentGrade(selectedStudentId, payload);
      if (result.statusCode === 200) {
        toast.success(editingId ? "Đã cập nhật điểm" : "Đã thêm điểm");
        setEditingId(null);
        setFormData(emptyGrade);
        await loadGrades(selectedStudentId);
        await loadStudents();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Không lưu được điểm");
    }
  };

  const editGrade = (grade) => {
    setEditingId(grade.id);
    setFormData({
      subjectId: grade.subjectId || "",
      score: grade.score || "",
      semester: grade.semester || "HK1",
      academicYear: grade.academicYear || "2025-2026",
      note: grade.note || "",
    });
  };

  const deleteGrade = async (gradeId) => {
    if (!window.confirm("Bạn có chắc muốn xóa điểm này?")) {
      return;
    }
    try {
      const result = await ApiService.deleteGrade(gradeId);
      if (result.statusCode === 200) {
        toast.success("Đã xóa điểm");
        await loadGrades(selectedStudentId);
        await loadStudents();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Không xóa được điểm");
    }
  };

  return (
    <div className="container-fluid">
      <div className="row g-4">
        <div className="col-12 col-xl-4">
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-header bg-white">
              <h1 className="h5 mb-0">Chọn sinh viên</h1>
            </div>
            <div className="card-body">
              <select
                className="form-select"
                value={selectedStudentId}
                onChange={(event) => setSelectedStudentId(event.target.value)}
              >
                {students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.studentCode} - {student.fullName}
                  </option>
                ))}
              </select>
              {selectedStudent && (
                <div className="d-flex align-items-center gap-3 mt-3">
                  <AvatarImage
                    avatar={selectedStudent.avatar}
                    alt={selectedStudent.fullName}
                    className="rounded-circle"
                    style={{ width: "64px", height: "64px", objectFit: "cover" }}
                  />
                  <div>
                    <div className="fw-semibold">{selectedStudent.fullName}</div>
                    <div className="text-muted small">{selectedStudent.className}</div>
                    <div className="small">
                      GPA:{" "}
                      <strong>
                        {selectedStudent.gpa
                          ? Number(selectedStudent.gpa).toFixed(2)
                          : "0.00"}
                      </strong>{" "}
                      - {selectedStudent.academicRank}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <form className="card border-0 shadow-sm" onSubmit={submit}>
            <div className="card-header bg-white">
              <h2 className="h5 mb-0">{editingId ? "Cập nhật điểm" : "Nhập điểm"}</h2>
            </div>
            <div className="card-body">
              <div className="mb-3">
                <label className="form-label">Môn học</label>
                <select
                  className="form-select"
                  name="subjectId"
                  value={formData.subjectId}
                  onChange={handleChange}
                  required
                >
                  <option value="">Chọn môn</option>
                  {activeSubjects.map((subject) => (
                    <option key={subject.id} value={subject.id}>
                      {subject.subjectCode} - {subject.subjectName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mb-3">
                <label className="form-label">Điểm</label>
                <input
                  type="number"
                  min="0"
                  max="10"
                  step="0.01"
                  className="form-control"
                  name="score"
                  value={formData.score}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="row g-2">
                <div className="col-6">
                  <label className="form-label">Học kỳ</label>
                  <input
                    className="form-control"
                    name="semester"
                    value={formData.semester}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="col-6">
                  <label className="form-label">Năm học</label>
                  <input
                    className="form-control"
                    name="academicYear"
                    value={formData.academicYear}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              <div className="mt-3">
                <label className="form-label">Ghi chú</label>
                <textarea
                  className="form-control"
                  name="note"
                  rows="2"
                  value={formData.note}
                  onChange={handleChange}
                />
              </div>
            </div>
            <div className="card-footer bg-white d-flex gap-2">
              <button type="submit" className="btn btn-success">
                {editingId ? "Lưu điểm" : "Thêm điểm"}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => {
                    setEditingId(null);
                    setFormData(emptyGrade);
                  }}
                >
                  Hủy
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="col-12 col-xl-8">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white">
              <h2 className="h5 mb-0">Bảng điểm</h2>
            </div>
            <div className="table-responsive">
              <table className="table table-striped align-middle mb-0">
                <thead>
                  <tr>
                    <th>Mã môn</th>
                    <th>Tên môn</th>
                    <th>Tín chỉ</th>
                    <th>Điểm</th>
                    <th>Học kỳ</th>
                    <th>Năm học</th>
                    <th className="text-center">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {grades.map((grade) => (
                    <tr key={grade.id}>
                      <td>{grade.subjectCode}</td>
                      <td>{grade.subjectName}</td>
                      <td>{grade.credits}</td>
                      <td>{Number(grade.score).toFixed(2)}</td>
                      <td>{grade.semester}</td>
                      <td>{grade.academicYear}</td>
                      <td>
                        <div className="d-flex justify-content-center gap-2">
                          <button
                            type="button"
                            className="btn btn-warning btn-sm"
                            onClick={() => editGrade(grade)}
                          >
                            Sửa
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => deleteGrade(grade.id)}
                          >
                            Xóa
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {grades.length === 0 && (
                    <tr>
                      <td colSpan="7" className="text-center text-muted py-4">
                        Sinh viên chưa có điểm
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminGradesPage;
