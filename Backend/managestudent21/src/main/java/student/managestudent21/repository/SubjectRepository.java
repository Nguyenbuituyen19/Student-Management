package student.managestudent21.repository;

import student.managestudent21.entity.SubjectEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SubjectRepository extends JpaRepository<SubjectEntity, Long> {
    Optional<SubjectEntity> findBySubjectCode(String subjectCode);
    boolean existsBySubjectCode(String subjectCode);
    boolean existsBySubjectCodeAndIdNot(String subjectCode, Long id);
    List<SubjectEntity> findAllByOrderBySubjectCodeAsc();
    List<SubjectEntity> findByActiveTrueOrderBySubjectCodeAsc();
}
