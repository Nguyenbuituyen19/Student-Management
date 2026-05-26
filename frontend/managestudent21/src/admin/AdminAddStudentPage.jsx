import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import ApiService from "../service/ApiService";

const emptyStudent = {
  studentCode: "",
  fullName: "",
  gender: "",
  dateOfBirth: "",
  className: "",
  gpa: "",
  phoneNumber: "",
  contactEmail: "",
  address: "",
};

const AdminAddStudentPage = () => {
  const [student, setStudent] = useState(emptyStudent);
  const [avatarFile, setAvatarFile] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const navigate = useNavigate();

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setStudent((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setAvatarFile(file);
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  const addStudent = async (event) => {
    event.preventDefault();
    try {
      const result = await ApiService.addStudent(student, avatarFile);
      if (result.statusCode === 200) {
        navigate("/admin/students");
        toast.success("Đã thêm sinh viên");
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || "Không thể thêm sinh viên");
    }
  };

  return (
    <div className="container py-4">
      <h1 className="h3 mb-3">Thêm sinh viên</h1>
      <form className="card border-0 shadow-sm" onSubmit={addStudent}>
        <div className="card-body">
          <div className="row g-3">
            <div className="col-12 col-md-4">
              <label className="form-label">Mã sinh viên</label>
              <input
                type="text"
                name="studentCode"
                className="form-control"
                value={student.studentCode}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="col-12 col-md-8">
              <label className="form-label">Họ tên</label>
              <input
                type="text"
                name="fullName"
                className="form-control"
                value={student.fullName}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="col-12 col-md-4">
              <label className="form-label">Giới tính</label>
              <select
                name="gender"
                className="form-select"
                value={student.gender}
                onChange={handleInputChange}
                required
              >
                <option value="">Chọn giới tính</option>
                <option value="Nam">Nam</option>
                <option value="Nữ">Nữ</option>
                <option value="Khác">Khác</option>
              </select>
            </div>
            <div className="col-12 col-md-4">
              <label className="form-label">Ngày sinh</label>
              <input
                type="date"
                name="dateOfBirth"
                className="form-control"
                value={student.dateOfBirth}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="col-12 col-md-4">
              <label className="form-label">Lớp</label>
              <input
                type="text"
                name="className"
                className="form-control"
                value={student.className}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="col-12 col-md-4">
              <label className="form-label">GPA</label>
              <input
                type="number"
                min="0"
                max="10"
                step="0.01"
                name="gpa"
                className="form-control"
                value={student.gpa}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="col-12 col-md-4">
              <label className="form-label">Số điện thoại</label>
              <input
                type="text"
                name="phoneNumber"
                className="form-control"
                value={student.phoneNumber}
                onChange={handleInputChange}
              />
            </div>
            <div className="col-12 col-md-4">
              <label className="form-label">Email liên hệ</label>
              <input
                type="email"
                name="contactEmail"
                className="form-control"
                value={student.contactEmail}
                onChange={handleInputChange}
              />
            </div>
            <div className="col-12">
              <label className="form-label">Địa chỉ</label>
              <textarea
                name="address"
                className="form-control"
                rows="3"
                value={student.address}
                onChange={handleInputChange}
              />
            </div>
            <div className="col-12 col-md-6">
              <label className="form-label">Ảnh đại diện</label>
              <input
                type="file"
                className="form-control"
                accept="image/*"
                onChange={handleImageChange}
              />
            </div>
            {previewImage && (
              <div className="col-12">
                <img
                  src={previewImage}
                  alt="Preview"
                  className="rounded-circle"
                  style={{ width: "140px", height: "140px", objectFit: "cover" }}
                />
              </div>
            )}
          </div>
        </div>
        <div className="card-footer bg-white d-flex gap-2">
          <button type="submit" className="btn btn-success">
            Lưu sinh viên
          </button>
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => navigate("/admin/students")}
          >
            Quay lại
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminAddStudentPage;
