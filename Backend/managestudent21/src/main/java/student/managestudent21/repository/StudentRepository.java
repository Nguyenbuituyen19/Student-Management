package student.managestudent21.repository;

import student.managestudent21.entity.StudentEntity;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface StudentRepository extends JpaRepository<StudentEntity, Long>, JpaSpecificationExecutor<StudentEntity> {
    Optional<StudentEntity> findByStudentCode(String studentCode);
    boolean existsByStudentCode(String studentCode);
    boolean existsByStudentCodeAndIdNot(String studentCode, Long id);

    @Query("SELECT DISTINCT s.className FROM StudentEntity s WHERE s.className IS NOT NULL ORDER BY s.className")
    List<String> getDistinctClasses();
}
