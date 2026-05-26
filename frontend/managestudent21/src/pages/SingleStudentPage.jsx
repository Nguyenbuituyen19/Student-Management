/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AvatarImage } from "../components";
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

const SingleStudentPage = () => {
  const [student, setStudent] = useState(emptyStudent);
  const { id } = useParams();

  useEffect(() => {
    const loadStudent = async () => {
      try {
        const result = await ApiService.getStudentById(id);
        if (result.statusCode === 200) {
          setStudent({ ...emptyStudent, ...result.student });
        }
      } catch (error) {
        console.log(error);
      }
    };
    loadStudent();
  }, [id]);

  return (
    <div className="container">
      <div className="card shadow-sm" style={{ maxWidth: "760px", margin: "0 auto" }}>
        <div className="row g-0">
          <div className="col-md-4 p-3 text-center">
            <AvatarImage
              avatar={student.avatar}
              className="rounded-circle img-thumbnail"
              alt={student.fullName}
              style={{ width: "190px", height: "190px", objectFit: "cover" }}
            />
            <div className="mt-2">
              <span className="badge bg-success">{student.academicRank}</span>
            </div>
          </div>
          <div className="col-md-8">
            <div className="card-body">
              <h5 className="card-title">{student.fullName}</h5>
              <div className="row g-2">
                <Info label="Mã sinh viên" value={student.studentCode} />
                <Info label="Giới tính" value={student.gender} />
                <Info label="Ngày sinh" value={student.dateOfBirth} />
                <Info label="Lớp" value={student.className} />
                <Info
                  label="GPA"
                  value={student.gpa ? Number(student.gpa).toFixed(2) : ""}
                />
                <Info label="Số điện thoại" value={student.phoneNumber} />
                <Info label="Email liên hệ" value={student.contactEmail} />
                <Info label="Địa chỉ" value={student.address} />
              </div>
            </div>
          </div>
        </div>
        <div className="card-footer bg-white">
          <Link to="/user/students" className="btn btn-link text-decoration-none">
            Quay lại
          </Link>
        </div>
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

export default SingleStudentPage;
