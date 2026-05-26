/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { AvatarImage, TranscriptTable } from "../components";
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

const StudentInfoPage = () => {
  const [profile, setProfile] = useState(emptyProfile);
  const [grades, setGrades] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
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
        setError(
          error.response?.data?.message ||
            "Tài khoản chưa được liên kết hồ sơ sinh viên"
        );
        toast.error("Không tải được thông tin sinh viên");
      }
    };
    loadData();
  }, []);

  if (error) {
    return (
      <div className="alert alert-warning" role="alert">
        {error}
      </div>
    );
  }

  return (
    <div className="pb-4">
      <div className="row g-4">
        <div className="col-12 col-lg-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body text-center">
              <AvatarImage
                avatar={profile.avatar}
                alt={profile.fullName}
                className="rounded-circle img-thumbnail"
                style={{ width: "210px", height: "210px", objectFit: "cover" }}
              />
              <h1 className="h4 mt-3 mb-1">{profile.fullName}</h1>
              <p className="text-muted mb-2">{profile.studentCode}</p>
              <span className="badge bg-success">{profile.academicRank}</span>
              <div className="mt-3">
                <Link to="/profile" className="btn btn-outline-primary btn-sm">
                  Cập nhật hồ sơ
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-8">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white">
              <h2 className="h5 mb-0">Thông tin sinh viên</h2>
            </div>
            <div className="card-body">
              <div className="row g-3">
                <Info label="Mã sinh viên" value={profile.studentCode} />
                <Info label="Họ tên" value={profile.fullName} />
                <Info label="Giới tính" value={profile.gender} />
                <Info label="Ngày sinh" value={profile.dateOfBirth} />
                <Info label="Lớp" value={profile.className} />
                <Info
                  label="GPA"
                  value={profile.gpa ? Number(profile.gpa).toFixed(2) : ""}
                />
                <Info label="Học lực" value={profile.academicRank} />
                <Info label="Số điện thoại" value={profile.phoneNumber} />
                <Info label="Email liên hệ" value={profile.contactEmail} />
                <Info label="Địa chỉ" value={profile.address} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <TranscriptTable grades={grades} />
      </div>
    </div>
  );
};

const Info = ({ label, value }) => (
  <div className="col-12 col-md-6">
    <div className="text-muted small">{label}</div>
    <div className="fw-semibold">{value || "Chưa cập nhật"}</div>
  </div>
);

export default StudentInfoPage;
