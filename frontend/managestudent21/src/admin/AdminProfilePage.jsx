import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AvatarImage, ChangePasswordForm } from "../components";
import ApiService from "../service/ApiService";

const AdminProfilePage = () => {
  const [currentAccount, setCurrentAccount] = useState({
    id: 0,
    role: "SUPER_ADMIN",
    name: "",
    email: "",
    userName: "",
    avatar: "",
  });

  const loadInforCurrentAccount = async () => {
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
    loadInforCurrentAccount();
  }, []);

  return (
    <section className="shadow" style={{ backgroundColor: "whitesmoke" }}>
      <div className="container py-5">
        <div className="row g-4">
          <div className="col-lg-3">
            <div className="card mb-4 border-0 shadow-sm">
              <div className="card-body text-center">
                <AvatarImage
                  avatar={currentAccount.avatar}
                  type="account"
                  alt={currentAccount.name}
                  className="img-fluid rounded-circle"
                  style={{
                    width: "210px",
                    height: "210px",
                    objectFit: "cover",
                  }}
                />
                <h5 className="my-3">{currentAccount.name}</h5>
                {ApiService.isSuperAdmin() && (
                  <Link
                    type="button"
                    className="btn btn-outline-primary"
                    to="/admin/editProfile"
                  >
                    Chỉnh sửa
                  </Link>
                )}
              </div>
            </div>
          </div>

          <div className="col-lg-9">
            <div className="card mb-4 border-0 shadow-sm">
              <div className="card-body">
                <Info label="ID" value={currentAccount.id} />
                <Info label="Role" value={currentAccount.role} />
                <Info label="Name" value={currentAccount.name} />
                <Info label="Username" value={currentAccount.userName} />
                <Info label="Email" value={currentAccount.email} last />
              </div>
            </div>
            <ChangePasswordForm />
          </div>
        </div>
      </div>
    </section>
  );
};

const Info = ({ label, value, last = false }) => (
  <>
    <div className="row">
      <div className="col-sm-3">
        <h5 className="mb-0">{label}</h5>
      </div>
      <div className="col-sm-9">
        <p className="text-muted mb-0">{value}</p>
      </div>
    </div>
    {!last && <hr />}
  </>
);

export default AdminProfilePage;
