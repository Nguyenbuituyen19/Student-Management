package student.managestudent21.service;

import student.managestudent21.dto.Response;
import student.managestudent21.dto.StudentGradeDTO;
import student.managestudent21.entity.AccountEntity;
import student.managestudent21.entity.StudentEntity;
import student.managestudent21.entity.StudentGradeEntity;
import student.managestudent21.entity.SubjectEntity;
import student.managestudent21.exception.OurException;
import student.managestudent21.repository.AccountRepository;
import student.managestudent21.repository.StudentGradeRepository;
import student.managestudent21.repository.StudentRepository;
import student.managestudent21.repository.SubjectRepository;
import student.managestudent21.utils.AcademicRankUtil;
import student.managestudent21.utils.Utils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
@Transactional
public class GradeServiceImpl implements GradeService {
    private final StudentRepository studentRepository;
    private final SubjectRepository subjectRepository;
    private final StudentGradeRepository studentGradeRepository;
    private final AccountRepository accountRepository;

    @Autowired
    public GradeServiceImpl(StudentRepository studentRepository,
                            SubjectRepository subjectRepository,
                            StudentGradeRepository studentGradeRepository,
                            AccountRepository accountRepository) {
        this.studentRepository = studentRepository;
        this.subjectRepository = subjectRepository;
        this.studentGradeRepository = studentGradeRepository;
        this.accountRepository = accountRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public Response getGradesByStudentId(Long studentId) {
        Response response = new Response();
        try {
            getStudentOrThrow(studentId);
            response.setStatusCode(200);
            response.setMessage("Success");
            response.setGradeList(Utils.mapStudentGradeEntityListToStudentGradeDTOList(studentGradeRepository.findByStudentIdOrdered(studentId)));
        } catch (OurException e) {
            response.setStatusCode(404);
            response.setMessage(e.getMessage());
        } catch (Exception e) {
            response.setStatusCode(500);
            response.setMessage("Error: " + e.getMessage());
        }
        return response;
    }

    @Override
    @Transactional(readOnly = true)
    public Response getGradesForAccount(String email) {
        Response response = new Response();
        try {
            AccountEntity account = accountRepository.findByEmail(email)
                    .orElseThrow(() -> new OurException("Account not found"));
            if (account.getStudent() == null) {
                throw new OurException("Account is not linked to a student profile");
            }
            response.setStatusCode(200);
            response.setMessage("Success");
            response.setGradeList(Utils.mapStudentGradeEntityListToStudentGradeDTOList(
                    studentGradeRepository.findByStudentIdOrdered(account.getStudent().getId())));
        } catch (OurException e) {
            response.setStatusCode(404);
            response.setMessage(e.getMessage());
        } catch (Exception e) {
            response.setStatusCode(500);
            response.setMessage("Error: " + e.getMessage());
        }
        return response;
    }

    @Override
    public Response addGrade(Long studentId, StudentGradeDTO gradeDTO) {
        Response response = new Response();
        try {
            StudentEntity student = getStudentOrThrow(studentId);
            SubjectEntity subject = getSubjectOrThrow(gradeDTO == null ? null : gradeDTO.getSubjectId());
            validateGrade(gradeDTO, studentId, null);

            StudentGradeEntity grade = new StudentGradeEntity();
            grade.setStudent(student);
            grade.setSubject(subject);
            copyFields(grade, gradeDTO);
            StudentGradeEntity savedGrade = studentGradeRepository.save(grade);
            recalculateStudentGpa(student);

            response.setStatusCode(200);
            response.setMessage("Success");
            response.setGrade(Utils.mapStudentGradeEntityToStudentGradeDTO(savedGrade));
        } catch (OurException e) {
            response.setStatusCode(e.getMessage().contains("not found") ? 404 : 400);
            response.setMessage(e.getMessage());
        } catch (Exception e) {
            response.setStatusCode(500);
            response.setMessage("Error: " + e.getMessage());
        }
        return response;
    }

    @Override
    public Response updateGrade(Long gradeId, StudentGradeDTO gradeDTO) {
        Response response = new Response();
        try {
            StudentGradeEntity grade = getGradeOrThrow(gradeId);
            Long studentId = grade.getStudent().getId();
            SubjectEntity subject = getSubjectOrThrow(gradeDTO == null ? null : gradeDTO.getSubjectId());
            validateGrade(gradeDTO, studentId, gradeId);

            grade.setSubject(subject);
            copyFields(grade, gradeDTO);
            StudentGradeEntity savedGrade = studentGradeRepository.save(grade);
            recalculateStudentGpa(grade.getStudent());

            response.setStatusCode(200);
            response.setMessage("Success");
            response.setGrade(Utils.mapStudentGradeEntityToStudentGradeDTO(savedGrade));
        } catch (OurException e) {
            response.setStatusCode(e.getMessage().contains("not found") ? 404 : 400);
            response.setMessage(e.getMessage());
        } catch (Exception e) {
            response.setStatusCode(500);
            response.setMessage("Error: " + e.getMessage());
        }
        return response;
    }

    @Override
    public Response deleteGrade(Long gradeId) {
        Response response = new Response();
        try {
            StudentGradeEntity grade = getGradeOrThrow(gradeId);
            StudentEntity student = grade.getStudent();
            studentGradeRepository.delete(grade);
            recalculateStudentGpa(student);
            response.setStatusCode(200);
            response.setMessage("Success");
        } catch (OurException e) {
            response.setStatusCode(404);
            response.setMessage(e.getMessage());
        } catch (Exception e) {
            response.setStatusCode(500);
            response.setMessage("Error: " + e.getMessage());
        }
        return response;
    }

    private void validateGrade(StudentGradeDTO gradeDTO, Long studentId, Long currentId) {
        if (gradeDTO == null) {
            throw new OurException("Grade data is required");
        }
        if (gradeDTO.getSubjectId() == null) {
            throw new OurException("Subject is required");
        }
        if (gradeDTO.getScore() == null) {
            throw new OurException("Score is required");
        }
        if (gradeDTO.getScore().compareTo(BigDecimal.ZERO) < 0 || gradeDTO.getScore().compareTo(BigDecimal.TEN) > 0) {
            throw new OurException("Score must be between 0 and 10");
        }
        if (isBlank(gradeDTO.getSemester())) {
            throw new OurException("Semester is required");
        }
        if (isBlank(gradeDTO.getAcademicYear())) {
            throw new OurException("Academic year is required");
        }
        String semester = gradeDTO.getSemester().trim();
        String academicYear = gradeDTO.getAcademicYear().trim();
        boolean duplicated = currentId == null
                ? studentGradeRepository.existsByStudent_IdAndSubject_IdAndSemesterAndAcademicYear(studentId, gradeDTO.getSubjectId(), semester, academicYear)
                : studentGradeRepository.existsByStudent_IdAndSubject_IdAndSemesterAndAcademicYearAndIdNot(studentId, gradeDTO.getSubjectId(), semester, academicYear, currentId);
        if (duplicated) {
            throw new OurException("This subject already has a score for the selected term");
        }
    }

    private void copyFields(StudentGradeEntity grade, StudentGradeDTO gradeDTO) {
        grade.setScore(gradeDTO.getScore().setScale(2, RoundingMode.HALF_UP));
        grade.setSemester(gradeDTO.getSemester().trim());
        grade.setAcademicYear(gradeDTO.getAcademicYear().trim());
        grade.setNote(clean(gradeDTO.getNote()));
    }

    private void recalculateStudentGpa(StudentEntity student) {
        List<StudentGradeEntity> grades = studentGradeRepository.findByStudentIdOrdered(student.getId());
        if (grades.isEmpty()) {
            studentRepository.save(student);
            return;
        }
        BigDecimal weightedTotal = BigDecimal.ZERO;
        int totalCredits = 0;
        for (StudentGradeEntity grade : grades) {
            int credits = grade.getSubject().getCredits() == null || grade.getSubject().getCredits() <= 0
                    ? 1
                    : grade.getSubject().getCredits();
            weightedTotal = weightedTotal.add(grade.getScore().multiply(new BigDecimal(credits)));
            totalCredits += credits;
        }
        BigDecimal gpa = weightedTotal.divide(new BigDecimal(totalCredits), 2, RoundingMode.HALF_UP);
        student.setGpa(gpa);
        student.setAcademicRank(AcademicRankUtil.calculate(gpa));
        studentRepository.save(student);
    }

    private StudentEntity getStudentOrThrow(Long studentId) {
        return studentRepository.findById(studentId)
                .orElseThrow(() -> new OurException("Student id " + studentId + " not found"));
    }

    private SubjectEntity getSubjectOrThrow(Long subjectId) {
        if (subjectId == null) {
            throw new OurException("Subject is required");
        }
        return subjectRepository.findById(subjectId)
                .orElseThrow(() -> new OurException("Subject id " + subjectId + " not found"));
    }

    private StudentGradeEntity getGradeOrThrow(Long gradeId) {
        return studentGradeRepository.findById(gradeId)
                .orElseThrow(() -> new OurException("Grade id " + gradeId + " not found"));
    }

    private String clean(String value) {
        return isBlank(value) ? "" : value.trim();
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }
}
