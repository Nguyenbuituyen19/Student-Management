package student.managestudent21.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.util.List;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class Response {

    private int statusCode;
    private String message;

    private String token;
    private String expirationTime;
    private String role;

    private StudentDTO student;
    private AccountDTO account;
    private SubjectDTO subject;
    private StudentGradeDTO grade;
    private StudentStatsDTO studentStats;
    private List<StudentDTO> studentList;
    private List<AccountDTO> accountList;
    private List<SubjectDTO> subjectList;
    private List<StudentGradeDTO> gradeList;

    public int getStatusCode() {
        return statusCode;
    }

    public void setStatusCode(int statusCode) {
        this.statusCode = statusCode;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getExpirationTime() {
        return expirationTime;
    }

    public void setExpirationTime(String expirationTime) {
        this.expirationTime = expirationTime;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public StudentDTO getStudent() {
        return student;
    }

    public void setStudent(StudentDTO student) {
        this.student = student;
    }

    public AccountDTO getAccount() {
        return account;
    }

    public void setAccount(AccountDTO account) {
        this.account = account;
    }

    public SubjectDTO getSubject() {
        return subject;
    }

    public void setSubject(SubjectDTO subject) {
        this.subject = subject;
    }

    public StudentGradeDTO getGrade() {
        return grade;
    }

    public void setGrade(StudentGradeDTO grade) {
        this.grade = grade;
    }

    public StudentStatsDTO getStudentStats() {
        return studentStats;
    }

    public void setStudentStats(StudentStatsDTO studentStats) {
        this.studentStats = studentStats;
    }

    public List<StudentDTO> getStudentList() {
        return studentList;
    }

    public void setStudentList(List<StudentDTO> studentList) {
        this.studentList = studentList;
    }

    public List<AccountDTO> getAccountList() {
        return accountList;
    }

    public void setAccountList(List<AccountDTO> accountList) {
        this.accountList = accountList;
    }

    public List<SubjectDTO> getSubjectList() {
        return subjectList;
    }

    public void setSubjectList(List<SubjectDTO> subjectList) {
        this.subjectList = subjectList;
    }

    public List<StudentGradeDTO> getGradeList() {
        return gradeList;
    }

    public void setGradeList(List<StudentGradeDTO> gradeList) {
        this.gradeList = gradeList;
    }
}
