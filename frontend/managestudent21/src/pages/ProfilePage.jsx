/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { AvatarImage, ChangePasswordForm, TranscriptTable } from "../components";
import ApiService from "../service/ApiService";

const emptyProfile = {
  studentCode: "",
  fullName: "",
  gender: "",
  dateOfBirth: "",
  className: "",
  gpa: "",
  academicRank: "",
  avatar: "",
  phoneNumber: "",
  contactEmail: "",
  address: "",
};

const ProfilePage = () => {
  const [profile, setProfile] = useState(emptyProfile);
  const [grades, setGrades] = useState([]);
  const [avatarFile, setAvatarFile] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const [profileResult, gradesResult] = await Promise.all([
          ApiService.getMyProfile(),
          ApiService.getMyGrades(),
        ]);
        if (profileResult.statusCode === 200) {
          setProfile({ ...emptyProfile, ...profileResult.student });
        }
        if (gradesResult.statusCode === 200) {
          setGrades(gradesResult.gradeList || []);
        }
      } catch (error) {
        console.log(error);
        toast.error("Không tải được hồ sơ cá nhân");
      }
    };
    loadProfile();
  }, []);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handleAvatarChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setAvatarFile(file);
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  const updateProfile = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const result = await ApiService.updateMyProfile(profile, avatarFile);
      if (result.statusCode === 200) {
        setProfile({ ...emptyProfile, ...result.student });
        setAvatarFile(null);
        setPreviewImage(null);
        toast.success("Đã cập nhật hồ sơ");
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || "Không thể cập nhật hồ sơ");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container py-4">
      <div className="row g-4">
        <div className="col-12 col-lg-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body text-center">
              <AvatarImage
                avatar={previewImage || profile.avatar}
                alt={profile.fullName}
                className="rounded-circle img-thumbnail"
                style={{ width: "210px", height: "210px", objectFit: "cover" }}
              />
              <h1 className="h4 mt-3 mb-1">{profile.fullName}</h1>
              <p className="text-muted mb-2">{profile.studentCode}</p>
              <span className="badge bg-success">{profile.academicRank}</span>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-8">
          <form className="card border-0 shadow-sm" onSubmit={updateProfile}>
            <div className="card-header bg-white">
              <h2 className="h5 mb-0">Hồ sơ cá nhân</h2>
            </div>
            <div className="card-body">
              <div className="row g-3">
                <ReadOnlyField label="Mã sinh viên" value={profile.studentCode} />
                <ReadOnlyField label="Họ tên" value={profile.fullName} />
                <ReadOnlyField label="Ngày sinh" value={profile.dateOfBirth} />
                <ReadOnlyField label="Lớp" value={profile.className} />
                <ReadOnlyField
                  label="GPA"
                  value={profile.gpa ? Number(profile.gpa).toFixed(2) : ""}
                />
                <ReadOnlyField label="Học lực" value={profile.academicRank} />

                <div className="col-12 col-md-6">
                  <label className="form-label">Số điện thoại</label>
                  <input
                    type="text"
                    className="form-control"
                    name="phoneNumber"
                    value={profile.phoneNumber || ""}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="col-12 col-md-6">
                  <label className="form-label">Email liên hệ</label>
                  <input
                    type="email"
                    className="form-control"
                    name="contactEmail"
                    value={profile.contactEmail || ""}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="col-12">
                  <label className="form-label">Địa chỉ</label>
                  <textarea
                    className="form-control"
                    name="address"
                    rows="3"
                    value={profile.address || ""}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="col-12">
                  <label className="form-label">Đổi ảnh đại diện</label>
                  <input
                    type="file"
                    className="form-control"
                    accept="image/*"
                    onChange={handleAvatarChange}
                  />
                </div>
              </div>
            </div>
            <div className="card-footer bg-white">
              <button type="submit" className="btn btn-success" disabled={saving}>
                {saving ? "Đang lưu..." : "Lưu hồ sơ"}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="mt-4">
        <TranscriptTable grades={grades} />
      </div>

      <div className="mt-4">
        <ChangePasswordForm />
      </div>
    </div>
  );
};

const ReadOnlyField = ({ label, value }) => (
  <div className="col-12 col-md-6">
    <label className="form-label">{label}</label>
    <input
      className="form-control"
      value={value || ""}
      readOnly
      style={{ backgroundColor: "#e9ecef", cursor: "not-allowed" }}
    />
  </div>
);

export default ProfilePage;
