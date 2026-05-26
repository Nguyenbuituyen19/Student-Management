import { useState } from "react";
import { toast } from "react-toastify";
import ApiService from "../service/ApiService";

const emptyForm = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

const ChangePasswordForm = () => {
  const [formData, setFormData] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (formData.newPassword !== formData.confirmPassword) {
      toast.error("Mật khẩu xác nhận không khớp");
      return;
    }
    setSaving(true);
    try {
      const result = await ApiService.changeMyPassword(formData);
      if (result.statusCode === 200) {
        setFormData(emptyForm);
        toast.success("Đã đổi mật khẩu");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Không thể đổi mật khẩu");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="card border-0 shadow-sm" onSubmit={submit}>
      <div className="card-header bg-white">
        <h2 className="h5 mb-0">Đổi mật khẩu</h2>
      </div>
      <div className="card-body">
        <div className="row g-3">
          <div className="col-12 col-md-4">
            <label className="form-label">Mật khẩu hiện tại</label>
            <input
              type="password"
              className="form-control"
              name="currentPassword"
              value={formData.currentPassword}
              onChange={handleChange}
              required
            />
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label">Mật khẩu mới</label>
            <input
              type="password"
              className="form-control"
              name="newPassword"
              value={formData.newPassword}
              onChange={handleChange}
              minLength="6"
              required
            />
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label">Xác nhận mật khẩu</label>
            <input
              type="password"
              className="form-control"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              minLength="6"
              required
            />
          </div>
        </div>
      </div>
      <div className="card-footer bg-white">
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "Đang lưu..." : "Lưu mật khẩu"}
        </button>
      </div>
    </form>
  );
};

export default ChangePasswordForm;
