import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import ApiService from "../service/ApiService";

const emptySubject = {
  subjectCode: "",
  subjectName: "",
  credits: 3,
  active: true,
};

const AdminSubjectsPage = () => {
  const [subjects, setSubjects] = useState([]);
  const [formData, setFormData] = useState(emptySubject);
  const [editingId, setEditingId] = useState(null);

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

  useEffect(() => {
    loadSubjects();
  }, []);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const submit = async (event) => {
    event.preventDefault();
    try {
      const payload = {
        ...formData,
        credits: Number(formData.credits),
      };
      const result = editingId
        ? await ApiService.updateSubject(editingId, payload)
        : await ApiService.addSubject(payload);
      if (result.statusCode === 200) {
        toast.success(editingId ? "Đã cập nhật môn học" : "Đã thêm môn học");
        setFormData(emptySubject);
        setEditingId(null);
        loadSubjects();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Không lưu được môn học");
    }
  };

  const editSubject = (subject) => {
    setEditingId(subject.id);
    setFormData({
      subjectCode: subject.subjectCode || "",
      subjectName: subject.subjectName || "",
      credits: subject.credits || 1,
      active: subject.active !== false,
    });
  };

  const deleteSubject = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa môn học này?")) {
      return;
    }
    try {
      const result = await ApiService.deleteSubject(id);
      if (result.statusCode === 200) {
        toast.success(result.message || "Đã xóa môn học");
        loadSubjects();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Không xóa được môn học");
    }
  };

  return (
    <div className="container-fluid">
      <div className="row g-4">
        <div className="col-12 col-xl-4">
          <form className="card border-0 shadow-sm" onSubmit={submit}>
            <div className="card-header bg-white">
              <h1 className="h5 mb-0">
                {editingId ? "Cập nhật môn học" : "Thêm môn học"}
              </h1>
            </div>
            <div className="card-body">
              <div className="mb-3">
                <label className="form-label">Mã môn</label>
                <input
                  className="form-control"
                  name="subjectCode"
                  value={formData.subjectCode}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Tên môn</label>
                <input
                  className="form-control"
                  name="subjectName"
                  value={formData.subjectName}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Tín chỉ</label>
                <input
                  type="number"
                  min="1"
                  className="form-control"
                  name="credits"
                  value={formData.credits}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-check">
                <input
                  type="checkbox"
                  className="form-check-input"
                  id="subjectActive"
                  name="active"
                  checked={formData.active}
                  onChange={handleChange}
                />
                <label htmlFor="subjectActive" className="form-check-label">
                  Đang sử dụng
                </label>
              </div>
            </div>
            <div className="card-footer bg-white d-flex gap-2">
              <button type="submit" className="btn btn-success">
                {editingId ? "Lưu thay đổi" : "Thêm môn"}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => {
                    setEditingId(null);
                    setFormData(emptySubject);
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
              <h2 className="h5 mb-0">Danh sách môn học</h2>
            </div>
            <div className="table-responsive">
              <table className="table table-striped align-middle mb-0">
                <thead>
                  <tr>
                    <th>Mã môn</th>
                    <th>Tên môn</th>
                    <th>Tín chỉ</th>
                    <th>Trạng thái</th>
                    <th className="text-center">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {subjects.map((subject) => (
                    <tr key={subject.id}>
                      <td>{subject.subjectCode}</td>
                      <td>{subject.subjectName}</td>
                      <td>{subject.credits}</td>
                      <td>
                        <span
                          className={`badge ${
                            subject.active ? "bg-success" : "bg-secondary"
                          }`}
                        >
                          {subject.active ? "Đang dùng" : "Ngừng dùng"}
                        </span>
                      </td>
                      <td>
                        <div className="d-flex justify-content-center gap-2">
                          <button
                            type="button"
                            className="btn btn-warning btn-sm"
                            onClick={() => editSubject(subject)}
                          >
                            Sửa
                          </button>
                          {ApiService.isSuperAdmin() && (
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => deleteSubject(subject.id)}
                            >
                              Xóa
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {subjects.length === 0 && (
                    <tr>
                      <td colSpan="5" className="text-center text-muted py-4">
                        Chưa có môn học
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

export default AdminSubjectsPage;
