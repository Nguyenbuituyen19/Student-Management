import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import ApiService from "../service/ApiService";
import AvatarImage from "./AvatarImage";

const Navbar = () => {
  const [currentAccount, setCurrentAccount] = useState({
    id: 0,
    role: "USER",
    name: "",
    email: "",
    userName: "",
    avatar: "",
  });
  const navigate = useNavigate();

  const loadCurrentAccount = async () => {
    try {
      const result = await ApiService.getLoggedInAccountNotPassword();
      if (result.statusCode === 200) {
        setCurrentAccount(result.account);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    loadCurrentAccount();
  }, []);

  const handleLogout = () => {
    ApiService.logout();
    navigate("/login");
  };

  return (
    <nav
      className="navbar navbar-expand-lg mb-4 py-2 h-100 px-3"
      style={{ backgroundColor: "#0a1d3e" }}
    >
      <Link className="navbar-brand text-light" to="/user">
        <img
          src="/logoAdmin.png"
          alt="Logo"
          className="navbar-brand"
          style={{ height: "45px", width: "auto", objectFit: "contain", backgroundColor: "white", padding: "4px", borderRadius: "4px" }}
        />
      </Link>
      <button
        className="navbar-toggler"
        type="button"
        data-bs-toggle="collapse"
        data-bs-target="#navbarSupportedContent"
        aria-controls="navbarSupportedContent"
        aria-expanded="false"
        aria-label="Toggle navigation"
      >
        <span className="navbar-toggler-icon"></span>
      </button>

      <div className="collapse navbar-collapse" id="navbarSupportedContent">
        <ul className="navbar-nav me-auto">
          <li className="nav-item">
            <NavLink
              className={({ isActive }) =>
                `nav-link ${isActive ? "text-warning" : "text-light"}`
              }
              to="/user"
              end
              style={{ padding: "5px 20px", fontSize: "18px" }}
            >
              Thông tin sinh viên
            </NavLink>
          </li>
          <li className="nav-item">
            <NavLink
              className={({ isActive }) =>
                `nav-link ${isActive ? "text-warning" : "text-light"}`
              }
              to="/user/students"
              style={{ padding: "5px 20px", fontSize: "18px" }}
            >
              Danh sách sinh viên
            </NavLink>
          </li>
        </ul>
      </div>

      <div className="dropdown">
        <a
          className="nav-link dropdown-toggle text-light d-flex align-items-center"
          id="navbarDropdown"
          role="button"
          data-bs-toggle="dropdown"
          aria-expanded="false"
          style={{ cursor: "pointer" }}
        >
          <AvatarImage
            avatar={currentAccount.avatar}
            type="account"
            className="rounded-circle"
            height="35"
            width="35"
            alt="Avatar"
            style={{ objectFit: "cover", marginRight: "10px" }}
            loading="lazy"
          />
          <span>{currentAccount.userName || currentAccount.name}</span>
        </a>
        <ul
          className="dropdown-menu dropdown-menu-end shadow"
          aria-labelledby="navbarDropdown"
          style={{
            minWidth: "170px",
            borderRadius: "8px",
            overflow: "hidden",
            padding: "0",
          }}
        >
          <li>
            <Link
              className="dropdown-item d-flex align-items-center p-2"
              to="/profile"
              style={{ fontSize: "16px", color: "#333" }}
            >
              <i className="bi bi-person-circle me-2"></i>
              Hồ sơ
            </Link>
          </li>
          <li>
            <hr className="dropdown-divider" />
          </li>
          <li>
            <button
              className="dropdown-item d-flex align-items-center p-2"
              onClick={handleLogout}
              style={{ fontSize: "16px", color: "#ff4d4d" }}
              type="button"
            >
              <i className="bi bi-box-arrow-right me-2"></i>
              Đăng xuất
            </button>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
