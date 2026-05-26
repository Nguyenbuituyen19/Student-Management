/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AvatarImage, TranscriptTable } from "../components";
import ApiService from "../service/ApiService";

const emptyStudent = {
  id: 0,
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

const AdminSingleStudentPage = () => {
  const [student, setStudent] = useState(emptyStudent);
  const [grades, setGrades] = useState([]);
  const { id } = useParams();

  useEffect(() => {
    const loadStudent = async () => {
      try {
        const [studentResult, gradesResult] = await Promise.all([
          ApiService.getStudentById(id),
          ApiService.getStudentGrades(id),
        ]);
        if (studentResult.statusCode === 200) {
          setStudent({ ...emptyStudent, ...studentResult.student });
        }
        if (gradesResult.statusCode === 200) {
          setGrades(gradesResult.gradeList || []);
        }
      } catch (error) {
        console.log(error);
      }
    };
    loadStudent();
  }, [id]);

  return (
    <div className="container py-4">
      <div className="card shadow-sm" style={{ maxWidth: "820px", margin: "0 auto" }}>
        <div className="row g-0">
          <div className="col-md-4 p-3 text-center">
            <AvatarImage
              avatar={student.avatar}
              className="rounded-circle img-thumbnail"
              alt={student.fullName}
              style={{ width: "200px", height: "200px", objectFit: "cover" }}
            />
            <div className="mt-2">
              <span className="badge bg-success">{student.academicRank}</span>
            </div>
          </div>
          <div className="col-md-8">
            <div className="card-body">
              <h5 className="card-title">{student.fullName}</h5>
              <div className="row g-3">
                <Info label="Mã sinh viên" value={student.studentCode} />
                <Info label="Giới tính" value={student.gender} />
                <Info label="Ngày sinh" value={student.dateOfBirth} />
                <Info label="Lớp" value={student.className} />
                <Info
                  label="GPA"
                  value={student.gpa ? Number(student.gpa).toFixed(2) : ""}
                />
                <Info label="Học lực" value={student.academicRank} />
                <Info label="Số điện thoại" value={student.phoneNumber} />
                <Info label="Email liên hệ" value={student.contactEmail} />
                <Info label="Địa chỉ" value={student.address} />
              </div>
            </div>
          </div>
        </div>
        <div className="card-footer bg-white d-flex gap-2">
          <Link to="/admin/students" className="btn btn-outline-secondary">
            Quay lại
          </Link>
          {ApiService.canManageStudentInfo() && (
            <Link to={`/admin/updateStudent/${student.id}`} className="btn btn-warning">
              Chỉnh sửa
            </Link>
          )}
          {ApiService.canManageGrades() && (
            <Link to="/admin/grades" className="btn btn-primary">
              Quản lý điểm
            </Link>
          )}
        </div>
      </div>

      <div className="mt-4">
        <TranscriptTable grades={grades} />
      </div>
    </div>
  );
};

const Info = ({ label, value }) => (
  <div className="col-12 col-sm-6">
    <div className="text-muted small">{label}</div>
    <div className="fw-semibold">{value || "Chưa cập nhật"}</div>
  </div>
);

export default AdminSingleStudentPage;
