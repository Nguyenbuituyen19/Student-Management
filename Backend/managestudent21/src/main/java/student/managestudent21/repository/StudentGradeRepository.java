package student.managestudent21.repository;

import student.managestudent21.entity.StudentGradeEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface StudentGradeRepository extends JpaRepository<StudentGradeEntity, Long> {
    @Query("SELECT g FROM StudentGradeEntity g JOIN FETCH g.student JOIN FETCH g.subject WHERE g.student.id = :studentId ORDER BY g.academicYear, g.semester, g.subject.subjectCode")
    List<StudentGradeEntity> findByStudentIdOrdered(Long studentId);

    boolean existsBySubject_Id(Long subjectId);

    boolean existsByStudent_IdAndSubject_IdAndSemesterAndAcademicYear(Long studentId,
                                                                      Long subjectId,
                                                                      String semester,
                                                                      String academicYear);

    boolean existsByStudent_IdAndSubject_IdAndSemesterAndAcademicYearAndIdNot(Long studentId,
                                                                               Long subjectId,
                                                                               String semester,
                                                                               String academicYear,
                                                                               Long id);
}
