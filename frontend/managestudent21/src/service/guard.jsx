import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import ApiService from "./ApiService";

export const ProtectedRoute = ({ element: Component }) => {
  const location = useLocation();

  return ApiService.isAuthenticated() ? (
    Component
  ) : (
    <Navigate to="/login" replace state={{ from: location }} />
  );
};

export const AdminRoute = ({ element: Component }) => {
  const location = useLocation();

  return ApiService.isAuthenticated() && ApiService.canAccessAdminArea() ? (
    Component
  ) : (
    <Navigate to="/login" replace state={{ from: location }} />
  );
};

export const UserRoute = ({ element: Component }) => {
  const location = useLocation();

  return ApiService.isAuthenticated() && ApiService.isUser() ? (
    Component
  ) : (
    <Navigate to="/login" replace state={{ from: location }} />
  );
};

export const RoleRoute = ({ element: Component, roles = [] }) => {
  const location = useLocation();

  return ApiService.isAuthenticated() && ApiService.hasAnyRole(roles) ? (
    Component
  ) : (
    <Navigate to="/login" replace state={{ from: location }} />
  );
};
