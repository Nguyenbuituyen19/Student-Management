import { Navigate, RouterProvider, createBrowserRouter } from "react-router-dom";
import {
  AddStudentPage,
  EditStudentPage,
  HomePage,
  ProfilePage,
  SingleStudentPage,
  StudentInfoPage,
  StudentsPage,
} from "./pages";
import {
  AdminHomePage,
  AdminDashboard,
  AdminAccountsPage,
  AdminStudentsPage,
  AdminSingleAccountPage,
  AdminAddAccountPage,
  AdminUpdateAccountPage,
  AdminSingleStudentPage,
  AdminAddStudentPage,
  AdminUpdateStudentPage,
  AdminProfilePage,
  AdminEditProfilePage,
  AdminSubjectsPage,
  AdminGradesPage,
} from "./admin";
import { LoginPage, RegisterPage } from "./auth";
import { AdminRoute, RoleRoute, UserRoute } from "./service/guard";
import ApiService from "./service/ApiService";

const AdminIndex = () =>
  ApiService.canViewDashboard() ? (
    <AdminDashboard />
  ) : (
    <Navigate to="/admin/grades" replace />
  );

const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/login" replace />,
  },
  {
    path: "/user",
    element: <UserRoute element={<HomePage />} />,
    children: [
      {
        index: true,
        element: <StudentInfoPage />,
      },
      {
        path: "students",
        element: <StudentsPage />,
      },
      {
        path: "students/:id",
        element: <SingleStudentPage />,
      },
      {
        path: "addStudent",
        element: <AddStudentPage />,
      },
      {
        path: "updateStudent/:id",
        element: <EditStudentPage />,
      },
      {
        path: "profileLoggedInAccount",
        element: <Navigate to="/profile" replace />,
      },
      {
        path: "editLoggedInProfile",
        element: <Navigate to="/profile" replace />,
      },
    ],
  },
  {
    path: "/profile",
    element: <UserRoute element={<HomePage />} />,
    children: [
      {
        index: true,
        element: <ProfilePage />,
      },
    ],
  },
  {
    path: "/admin",
    element: <AdminRoute element={<AdminHomePage />} />,
    children: [
      {
        index: true,
        element: <AdminIndex />,
      },
      {
        path: "accounts",
        element: (
          <RoleRoute element={<AdminAccountsPage />} roles={["SUPER_ADMIN"]} />
        ),
      },
      {
        path: "students",
        element: <AdminStudentsPage />,
      },
      {
        path: "accounts/:id",
        element: (
          <RoleRoute element={<AdminSingleAccountPage />} roles={["SUPER_ADMIN"]} />
        ),
      },
      {
        path: "addAccount",
        element: (
          <RoleRoute element={<AdminAddAccountPage />} roles={["SUPER_ADMIN"]} />
        ),
      },
      {
        path: "updateAccount/:id",
        element: (
          <RoleRoute element={<AdminUpdateAccountPage />} roles={["SUPER_ADMIN"]} />
        ),
      },
      {
        path: "students/:id",
        element: <AdminSingleStudentPage />,
      },
      {
        path: "addStudent",
        element: (
          <RoleRoute
            element={<AdminAddStudentPage />}
            roles={["INFO_ADMIN", "SUPER_ADMIN"]}
          />
        ),
      },
      {
        path: "updateStudent/:id",
        element: (
          <RoleRoute
            element={<AdminUpdateStudentPage />}
            roles={["INFO_ADMIN", "SUPER_ADMIN"]}
          />
        ),
      },
      {
        path: "subjects",
        element: (
          <RoleRoute
            element={<AdminSubjectsPage />}
            roles={["GRADE_ADMIN", "SUPER_ADMIN"]}
          />
        ),
      },
      {
        path: "grades",
        element: (
          <RoleRoute
            element={<AdminGradesPage />}
            roles={["GRADE_ADMIN", "SUPER_ADMIN"]}
          />
        ),
      },
      {
        path: "profile",
        element: <AdminProfilePage />,
      },
      {
        path: "editProfile",
        element: (
          <RoleRoute element={<AdminEditProfilePage />} roles={["SUPER_ADMIN"]} />
        ),
      },
    ],
  },
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/register",
    element: <RegisterPage />,
  },
  {
    path: "*",
    element: <Navigate to="/login" replace />,
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
