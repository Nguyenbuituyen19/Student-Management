package student.managestudent21.service;

import student.managestudent21.dto.Response;
import student.managestudent21.dto.StudentDTO;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface StudentService {
    Response getAllStudent(String query, String className, List<String> ranks, String sortBy, String sortDir);
    Response getStudentById(Long studentId);
    Response addStudent(StudentDTO student, MultipartFile avatarFile);
    Response deleteStudentById(Long studentId);
    Response updateStudentById(StudentDTO student, MultipartFile avatarFile, Long studentId);
    List<String> getDistinctClasses();
    Response getStudentStats();
    byte[] exportStudentsToExcel(String query, String className, List<String> ranks, String sortBy, String sortDir);
    Response getProfileForAccount(String email);
    Response updateProfileForAccount(String email, StudentDTO student, MultipartFile avatarFile);
}
