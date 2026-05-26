import { Link, NavLink } from "react-router-dom";
import { BiSolidUserAccount } from "react-icons/bi";
import { FaBook, FaClipboardList } from "react-icons/fa";
import { MdDashboard } from "react-icons/md";
import { PiStudentBold } from "react-icons/pi";
import ApiService from "../service/ApiService";

const AdminSidebar = () => {
  return (
    <aside
      className="d-flex flex-column flex-shrink-0 p-3 text-dark bg-white"
      style={{ width: "18%", minWidth: "220px", height: "100vh", borderRight: "1px solid #dee2e6" }}
    >
      <Link
        to="/admin"
        className="d-flex flex-column align-items-center justify-content-center text-white text-decoration-none"
      >
        <img
          src="/logoAdmin.png"
          alt=""
          width="160"
          height="55"
          className="me-2"
          style={{ objectFit: "contain" }}
        />
      </Link>
      <hr className="bg-secondary" />
      <ul className="nav nav-pills flex-column mb-auto">
        {ApiService.canViewDashboard() && (
          <li className="nav-item my-2">
            <NavLink
              to="/admin"
              className="nav-link text-dark d-flex align-items-center"
              end
            >
              <MdDashboard style={{ fontSize: "1.5rem", marginRight: "15px" }} />
              <span style={{ fontSize: "1.2rem" }}>Dashboard</span>
            </NavLink>
          </li>
        )}
        {ApiService.canManageAccounts() && (
          <li className="nav-item my-2">
            <NavLink
              to="/admin/accounts"
              className="nav-link text-dark d-flex align-items-center"
            >
              <BiSolidUserAccount
                style={{ fontSize: "1.5rem", marginRight: "15px" }}
              />
              <span style={{ fontSize: "1.2rem" }}>Tài khoản</span>
            </NavLink>
          </li>
        )}
        <li className="nav-item my-2">
          <NavLink
            to="/admin/students"
            className="nav-link text-dark d-flex align-items-center"
          >
            <PiStudentBold style={{ fontSize: "1.5rem", marginRight: "15px" }} />
            <span style={{ fontSize: "1.2rem" }}>Sinh viên</span>
          </NavLink>
        </li>
        {ApiService.canManageGrades() && (
          <>
            <li className="nav-item my-2">
              <NavLink
                to="/admin/subjects"
                className="nav-link text-dark d-flex align-items-center"
              >
                <FaBook style={{ fontSize: "1.4rem", marginRight: "15px" }} />
                <span style={{ fontSize: "1.2rem" }}>Môn học</span>
              </NavLink>
            </li>
            <li className="nav-item my-2">
              <NavLink
                to="/admin/grades"
                className="nav-link text-dark d-flex align-items-center"
              >
                <FaClipboardList
                  style={{ fontSize: "1.4rem", marginRight: "15px" }}
                />
                <span style={{ fontSize: "1.2rem" }}>Điểm</span>
              </NavLink>
            </li>
          </>
        )}
      </ul>
      <hr className="bg-secondary" />
    </aside>
  );
};

export default AdminSidebar;
