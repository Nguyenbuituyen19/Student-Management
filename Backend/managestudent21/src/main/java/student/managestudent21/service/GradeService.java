package student.managestudent21.service;

import student.managestudent21.dto.Response;
import student.managestudent21.dto.StudentGradeDTO;

public interface GradeService {
    Response getGradesByStudentId(Long studentId);
    Response getGradesForAccount(String email);
    Response addGrade(Long studentId, StudentGradeDTO gradeDTO);
    Response updateGrade(Long gradeId, StudentGradeDTO gradeDTO);
    Response deleteGrade(Long gradeId);
}
