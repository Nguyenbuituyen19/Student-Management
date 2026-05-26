import axios from "axios";

export default class ApiService {
  static BASE_URL = "http://localhost:8080/api";
  static FILE_BASE_URL = "http://localhost:8080";

  static getHeader() {
    const token = localStorage.getItem("token");
    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  }

  static getAuthHeader() {
    const token = localStorage.getItem("token");
    return {
      Authorization: `Bearer ${token}`,
    };
  }

  static buildStudentFormData(student, avatarFile) {
    const formData = new FormData();
    [
      "studentCode",
      "fullName",
      "gender",
      "dateOfBirth",
      "className",
      "gpa",
      "phoneNumber",
      "contactEmail",
      "address",
    ].forEach((field) => {
      if (student[field] !== undefined && student[field] !== null) {
        formData.append(field, student[field]);
      }
    });
    if (avatarFile) {
      formData.append("avatarFile", avatarFile);
    }
    return formData;
  }

  static getStudentAvatarSources(avatar) {
    if (!avatar) {
      return ["/user.jpg"];
    }
    if (
      avatar.startsWith("http") ||
      avatar.startsWith("blob:") ||
      avatar.startsWith("data:") ||
      avatar.startsWith("/")
    ) {
      return [avatar, "/user.jpg"];
    }
    return [
      `/images/${avatar}`,
      "/user.jpg",
    ];
  }

  static getAccountAvatarSources(avatar) {
    if (!avatar) {
      return ["/user.jpg"];
    }
    if (
      avatar.startsWith("http") ||
      avatar.startsWith("blob:") ||
      avatar.startsWith("data:") ||
      avatar.startsWith("/")
    ) {
      return [avatar, "/user.jpg"];
    }
    return [`/images/${avatar}`, "/user.jpg"];
  }

  static getStudentAvatarUrl(avatar) {
    return this.getStudentAvatarSources(avatar)[0];
  }

  static getAccountAvatarUrl(avatar) {
    return this.getAccountAvatarSources(avatar)[0];
  }

  static buildStudentParams(filters = {}) {
    return {
      query: filters.query || undefined,
      className: filters.className || undefined,
      ranks:
        filters.ranks && filters.ranks.length > 0
          ? filters.ranks.join(",")
          : undefined,
      sortBy: filters.sortBy || undefined,
      sortDir: filters.sortDir || undefined,
    };
  }

  // ==================== STUDENT ====================

  static async getAllStudent(filters = {}) {
    const response = await axios.get(`${this.BASE_URL}/students`, {
      headers: this.getAuthHeader(),
      params: this.buildStudentParams(filters),
    });
    return response.data;
  }

  static async getStudentById(id) {
    const response = await axios.get(`${this.BASE_URL}/students/${id}`, {
      headers: this.getAuthHeader(),
    });
    return response.data;
  }

  static async addStudent(student, avatarFile) {
    const response = await axios.post(
      `${this.BASE_URL}/students`,
      this.buildStudentFormData(student, avatarFile),
      {
        headers: this.getAuthHeader(),
      }
    );
    return response.data;
  }

  static async updateStudent(student, studentId, avatarFile) {
    const response = await axios.put(
      `${this.BASE_URL}/students/${studentId}`,
      this.buildStudentFormData(student, avatarFile),
      {
        headers: this.getAuthHeader(),
      }
    );
    return response.data;
  }

  static async searchStudentByName(name) {
    return this.getAllStudent({ query: name });
  }

  static async getDistinctDepartment() {
    return this.getDistinctClasses();
  }

  static async getDistinctClasses() {
    const response = await axios.get(`${this.BASE_URL}/students/classes`, {
      headers: this.getAuthHeader(),
    });
    return response.data;
  }

  static async findStudentByDepartment(department) {
    return this.getAllStudent({ className: department });
  }

  static async deleteStudentById(id) {
    const response = await axios.delete(`${this.BASE_URL}/students/${id}`, {
      headers: this.getAuthHeader(),
    });
    return response.data;
  }

  static async getStudentStats() {
    const response = await axios.get(`${this.BASE_URL}/students/stats`, {
      headers: this.getAuthHeader(),
    });
    return response.data;
  }

  static async exportStudents(filters = {}) {
    const response = await axios.get(`${this.BASE_URL}/students/export`, {
      headers: this.getAuthHeader(),
      params: this.buildStudentParams(filters),
      responseType: "blob",
    });
    return response.data;
  }

  // ==================== PROFILE ====================

  static async getMyProfile() {
    const response = await axios.get(`${this.BASE_URL}/profile/me`, {
      headers: this.getAuthHeader(),
    });
    return response.data;
  }

  static async updateMyProfile(profile, avatarFile) {
    const formData = new FormData();
    ["phoneNumber", "contactEmail", "address"].forEach((field) => {
      formData.append(field, profile[field] || "");
    });
    if (avatarFile) {
      formData.append("avatarFile", avatarFile);
    }
    const response = await axios.patch(`${this.BASE_URL}/profile/me`, formData, {
      headers: this.getAuthHeader(),
    });
    return response.data;
  }

  static async getMyGrades() {
    const response = await axios.get(`${this.BASE_URL}/profile/grades`, {
      headers: this.getAuthHeader(),
    });
    return response.data;
  }

  static async changeMyPassword(changePasswordRequest) {
    const response = await axios.patch(
      `${this.BASE_URL}/accounts/me/password`,
      changePasswordRequest,
      {
        headers: this.getHeader(),
      }
    );
    return response.data;
  }

  // ==================== SUBJECT ====================

  static async getAllSubjects() {
    const response = await axios.get(`${this.BASE_URL}/subjects`, {
      headers: this.getHeader(),
    });
    return response.data;
  }

  static async addSubject(subject) {
    const response = await axios.post(`${this.BASE_URL}/subjects`, subject, {
      headers: this.getHeader(),
    });
    return response.data;
  }

  static async updateSubject(subjectId, subject) {
    const response = await axios.put(
      `${this.BASE_URL}/subjects/${subjectId}`,
      subject,
      {
        headers: this.getHeader(),
      }
    );
    return response.data;
  }

  static async deleteSubject(subjectId) {
    const response = await axios.delete(`${this.BASE_URL}/subjects/${subjectId}`, {
      headers: this.getHeader(),
    });
    return response.data;
  }

  // ==================== GRADE ====================

  static async getStudentGrades(studentId) {
    const response = await axios.get(`${this.BASE_URL}/students/${studentId}/grades`, {
      headers: this.getAuthHeader(),
    });
    return response.data;
  }

  static async addStudentGrade(studentId, grade) {
    const response = await axios.post(
      `${this.BASE_URL}/students/${studentId}/grades`,
      grade,
      {
        headers: this.getHeader(),
      }
    );
    return response.data;
  }

  static async updateGrade(gradeId, grade) {
    const response = await axios.put(`${this.BASE_URL}/grades/${gradeId}`, grade, {
      headers: this.getHeader(),
    });
    return response.data;
  }

  static async deleteGrade(gradeId) {
    const response = await axios.delete(`${this.BASE_URL}/grades/${gradeId}`, {
      headers: this.getHeader(),
    });
    return response.data;
  }

  // ==================== ACCOUNT ====================

  static async getAllAccount() {
    const response = await axios.get(`${this.BASE_URL}/accounts`, {
      headers: this.getHeader(),
    });
    return response.data;
  }

  static async getAccountById(id) {
    const response = await axios.get(`${this.BASE_URL}/accounts/${id}`, {
      headers: this.getHeader(),
    });
    return response.data;
  }

  static async addAccount(account) {
    const response = await axios.post(
      `${this.BASE_URL}/accounts/addAccount`,
      account,
      {
        headers: this.getHeader(),
      }
    );
    return response.data;
  }

  static async updateAccount(accountId, account) {
    const response = await axios.put(
      `${this.BASE_URL}/accounts/updateAccount/${accountId}`,
      account,
      {
        headers: this.getHeader(),
      }
    );
    return response.data;
  }

  static async deleteAccountById(id) {
    const response = await axios.delete(
      `${this.BASE_URL}/accounts/deleteAccountById/${id}`,
      {
        headers: this.getHeader(),
      }
    );
    return response.data;
  }

  static async findAccountByName(name) {
    const response = await axios.get(
      `${this.BASE_URL}/accounts/findByName?name=${name}`,
      {
        headers: this.getHeader(),
      }
    );
    return response.data;
  }

  static async findAccountByRole(role) {
    const response = await axios.get(
      `${this.BASE_URL}/accounts/findByRole?role=${role}`,
      {
        headers: this.getHeader(),
      }
    );
    return response.data;
  }

  static async getLoggedInAccountNotPassword() {
    const response = await axios.get(
      `${this.BASE_URL}/accounts/getLoggedInAccountNotPassword`,
      {
        headers: this.getHeader(),
      }
    );
    return response.data;
  }

  static async updatePasswordLoggedInAccount(accountId, changePasswordRequest) {
    const response = await axios.put(
      `${this.BASE_URL}/accounts/updatePasswordLoggedInAccount/${accountId}`,
      changePasswordRequest,
      {
        headers: this.getHeader(),
      }
    );
    return response.data;
  }

  // ==================== AUTHENTICATION CHECKER ====================

  static logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
  }

  static isAuthenticated() {
    const token = localStorage.getItem("token");
    return !!token;
  }

  static getRole() {
    const role = localStorage.getItem("role") || "";
    return role.startsWith("ROLE_") ? role.replace("ROLE_", "") : role;
  }

  static hasAnyRole(roles = []) {
    const role = this.getRole();
    return roles.includes(role) || (role === "ADMIN" && roles.includes("SUPER_ADMIN"));
  }

  static isAdmin() {
    return this.canAccessAdminArea();
  }

  static isUser() {
    return this.getRole() === "USER";
  }

  static isSuperAdmin() {
    return this.hasAnyRole(["SUPER_ADMIN"]);
  }

  static isInfoAdmin() {
    return this.hasAnyRole(["INFO_ADMIN"]);
  }

  static isGradeAdmin() {
    return this.hasAnyRole(["GRADE_ADMIN"]);
  }

  static canAccessAdminArea() {
    return this.hasAnyRole(["INFO_ADMIN", "GRADE_ADMIN", "SUPER_ADMIN"]);
  }

  static canManageStudentInfo() {
    return this.hasAnyRole(["INFO_ADMIN", "SUPER_ADMIN"]);
  }

  static canManageGrades() {
    return this.hasAnyRole(["GRADE_ADMIN", "SUPER_ADMIN"]);
  }

  static canManageAccounts() {
    return this.hasAnyRole(["SUPER_ADMIN"]);
  }

  static canViewDashboard() {
    return this.hasAnyRole(["INFO_ADMIN", "SUPER_ADMIN"]);
  }

  // ==================== AUTH ====================

  static async login(loginDetail) {
    const response = await axios.post(`${this.BASE_URL}/auth/login`, loginDetail);
    return response.data;
  }
}
