package student.managestudent21.service;

import student.managestudent21.dto.Response;
import student.managestudent21.dto.StudentDTO;
import student.managestudent21.dto.StudentStatsDTO;
import student.managestudent21.entity.AccountEntity;
import student.managestudent21.entity.StudentEntity;
import student.managestudent21.exception.OurException;
import student.managestudent21.repository.AccountRepository;
import student.managestudent21.repository.StudentGradeRepository;
import student.managestudent21.repository.StudentRepository;
import student.managestudent21.utils.AcademicRankUtil;
import student.managestudent21.utils.Utils;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.regex.Pattern;

@Service
@Transactional
public class StudentServiceImpl implements StudentService {
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");

    private final StudentRepository studentRepository;
    private final AccountRepository accountRepository;
    private final StudentGradeRepository studentGradeRepository;
    private final FileStorageService fileStorageService;
    private final org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

    @Autowired
    public StudentServiceImpl(StudentRepository studentRepository,
                              AccountRepository accountRepository,
                              StudentGradeRepository studentGradeRepository,
                              FileStorageService fileStorageService,
                              org.springframework.security.crypto.password.PasswordEncoder passwordEncoder) {
        this.studentRepository = studentRepository;
        this.accountRepository = accountRepository;
        this.studentGradeRepository = studentGradeRepository;
        this.fileStorageService = fileStorageService;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional(readOnly = true)
    public Response getAllStudent(String query, String className, List<String> ranks, String sortBy, String sortDir) {
        Response response = new Response();
        try {
            List<StudentEntity> students = findStudents(query, className, ranks, sortBy, sortDir);
            response.setStatusCode(200);
            response.setMessage("Success");
            response.setStudentList(Utils.mapStudentEntityListToStudentDTOList(students));
        } catch (Exception e) {
            response.setStatusCode(500);
            response.setMessage("Error: " + e.getMessage());
        }
        return response;
    }

    @Override
    @Transactional(readOnly = true)
    public Response getStudentById(Long studentId) {
        Response response = new Response();
        try {
            StudentEntity student = getStudentOrThrow(studentId);
            response.setStatusCode(200);
            response.setMessage("Success");
            response.setStudent(Utils.mapStudentEntityToStudentDTO(student));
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
    public Response addStudent(StudentDTO studentDTO, MultipartFile avatarFile) {
        Response response = new Response();
        try {
            validateManagedStudent(studentDTO, null);
            StudentEntity student = new StudentEntity();
            copyManagedFields(student, studentDTO);
            String avatar = fileStorageService.saveStudentAvatar(avatarFile);
            if (avatar != null) {
                student.setAvatar(avatar);
            }
            StudentEntity savedStudent = studentRepository.save(student);

            // TỰ ĐỘNG TẠO TÀI KHOẢN CHO SINH VIÊN
            AccountEntity account = new AccountEntity();
            account.setRole("USER");
            account.setName(savedStudent.getFullName());
            // Ưu tiên contact email của sinh viên, nếu trống thì tạo email sinh viên mặc định
            String email = savedStudent.getContactEmail();
            if (email == null || email.trim().isEmpty()) {
                email = savedStudent.getStudentCode().toLowerCase() + "@student.tlu.edu.vn";
            }
            account.setEmail(email);
            account.setUserName(savedStudent.getStudentCode().toLowerCase());
            // Mật khẩu mặc định là 123456
            account.setPassword(this.passwordEncoder.encode("123456"));
            account.setAvatar(savedStudent.getAvatar());
            account.setStudent(savedStudent);
            
            this.accountRepository.save(account);

            response.setStatusCode(200);
            response.setMessage("Success");
            response.setStudent(Utils.mapStudentEntityToStudentDTO(savedStudent));
        } catch (OurException e) {
            response.setStatusCode(400);
            response.setMessage(e.getMessage());
        } catch (Exception e) {
            response.setStatusCode(500);
            response.setMessage("Error: " + e.getMessage());
        }
        return response;
    }

    @Override
    public Response deleteStudentById(Long studentId) {
        Response response = new Response();
        try {
            StudentEntity student = getStudentOrThrow(studentId);
            Optional<AccountEntity> linkedAccount = accountRepository.findByStudent_Id(studentId);
            linkedAccount.ifPresent(account -> accountRepository.delete(account));
            studentRepository.delete(student);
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

    @Override
    public Response updateStudentById(StudentDTO studentDTO, MultipartFile avatarFile, Long studentId) {
        Response response = new Response();
        try {
            StudentEntity existingStudent = getStudentOrThrow(studentId);
            validateManagedStudent(studentDTO, studentId);
            copyManagedFields(existingStudent, studentDTO);
            String avatar = fileStorageService.saveStudentAvatar(avatarFile);
            if (avatar != null) {
                existingStudent.setAvatar(avatar);
            }
            StudentEntity updatedStudent = studentRepository.save(existingStudent);
            response.setStatusCode(200);
            response.setMessage("Success");
            response.setStudent(Utils.mapStudentEntityToStudentDTO(updatedStudent));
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
    @Transactional(readOnly = true)
    public List<String> getDistinctClasses() {
        return studentRepository.getDistinctClasses();
    }

    @Override
    @Transactional(readOnly = true)
    public Response getStudentStats() {
        Response response = new Response();
        try {
            List<StudentEntity> students = studentRepository.findAll();
            StudentStatsDTO stats = new StudentStatsDTO();
            stats.setTotalStudents(students.size());
            stats.setAverageGpa(calculateAverageGpa(students));
            stats.setRankCounts(countRanks(students));
            response.setStatusCode(200);
            response.setMessage("Success");
            response.setStudentStats(stats);
        } catch (Exception e) {
            response.setStatusCode(500);
            response.setMessage("Error: " + e.getMessage());
        }
        return response;
    }

    @Override
    @Transactional(readOnly = true)
    public byte[] exportStudentsToExcel(String query, String className, List<String> ranks, String sortBy, String sortDir) {
        List<StudentEntity> students = findStudents(query, className, ranks, sortBy, sortDir);
        try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream outputStream = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet("Students");
            Row header = sheet.createRow(0);
            String[] headers = {"M\u00e3 SV", "H\u1ecd t\u00ean", "Gi\u1edbi t\u00ednh", "Ng\u00e0y sinh", "L\u1edbp", "GPA", "H\u1ecdc l\u1ef1c", "S\u1ed1 \u0111i\u1ec7n tho\u1ea1i", "Email li\u00ean h\u1ec7", "\u0110\u1ecba ch\u1ec9"};
            for (int i = 0; i < headers.length; i++) {
                header.createCell(i).setCellValue(headers[i]);
            }

            for (int i = 0; i < students.size(); i++) {
                StudentEntity student = students.get(i);
                Row row = sheet.createRow(i + 1);
                row.createCell(0).setCellValue(valueOrEmpty(student.getStudentCode()));
                row.createCell(1).setCellValue(valueOrEmpty(student.getFullName()));
                row.createCell(2).setCellValue(valueOrEmpty(student.getGender()));
                row.createCell(3).setCellValue(student.getDateOfBirth() == null ? "" : student.getDateOfBirth().toString());
                row.createCell(4).setCellValue(valueOrEmpty(student.getClassName()));
                row.createCell(5).setCellValue(student.getGpa() == null ? "" : student.getGpa().toPlainString());
                row.createCell(6).setCellValue(valueOrEmpty(student.getAcademicRank()));
                row.createCell(7).setCellValue(valueOrEmpty(student.getPhoneNumber()));
                row.createCell(8).setCellValue(valueOrEmpty(student.getContactEmail()));
                row.createCell(9).setCellValue(valueOrEmpty(student.getAddress()));
            }

            for (int i = 0; i < headers.length; i++) {
                sheet.autoSizeColumn(i);
            }
            workbook.write(outputStream);
            return outputStream.toByteArray();
        } catch (IOException e) {
            throw new OurException("Could not export Excel: " + e.getMessage());
        }
    }

    @Override
    @Transactional(readOnly = true)
    public Response getProfileForAccount(String email) {
        Response response = new Response();
        try {
            StudentEntity student = getStudentProfileForAccount(email);
            response.setStatusCode(200);
            response.setMessage("Success");
            response.setStudent(Utils.mapStudentEntityToStudentDTO(student));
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
    public Response updateProfileForAccount(String email, StudentDTO studentDTO, MultipartFile avatarFile) {
        Response response = new Response();
        try {
            StudentEntity student = getStudentProfileForAccount(email);
            validateContactEmail(studentDTO.getContactEmail());
            student.setPhoneNumber(clean(studentDTO.getPhoneNumber()));
            student.setContactEmail(clean(studentDTO.getContactEmail()));
            student.setAddress(clean(studentDTO.getAddress()));
            String avatar = fileStorageService.saveStudentAvatar(avatarFile);
            if (avatar != null) {
                student.setAvatar(avatar);
            }
            StudentEntity updatedStudent = studentRepository.save(student);
            response.setStatusCode(200);
            response.setMessage("Success");
            response.setStudent(Utils.mapStudentEntityToStudentDTO(updatedStudent));
        } catch (OurException e) {
            response.setStatusCode(e.getMessage().contains("not linked") ? 404 : 400);
            response.setMessage(e.getMessage());
        } catch (Exception e) {
            response.setStatusCode(500);
            response.setMessage("Error: " + e.getMessage());
        }
        return response;
    }

    private List<StudentEntity> findStudents(String query, String className, List<String> ranks, String sortBy, String sortDir) {
        Specification<StudentEntity> specification = Specification.where(null);

        if (!isBlank(query)) {
            String queryValue = "%" + query.trim().toLowerCase(Locale.ROOT) + "%";
            specification = specification.and((root, criteriaQuery, criteriaBuilder) ->
                    criteriaBuilder.or(
                            criteriaBuilder.like(criteriaBuilder.lower(root.get("fullName")), queryValue),
                            criteriaBuilder.like(criteriaBuilder.lower(root.get("studentCode")), queryValue)
                    ));
        }

        if (!isBlank(className)) {
            specification = specification.and((root, criteriaQuery, criteriaBuilder) ->
                    criteriaBuilder.equal(root.get("className"), className.trim()));
        }

        List<String> normalizedRanks = normalizeRanks(ranks);
        if (!normalizedRanks.isEmpty()) {
            specification = specification.and((root, criteriaQuery, criteriaBuilder) ->
                    root.get("academicRank").in(normalizedRanks));
        }

        return studentRepository.findAll(specification, buildSort(sortBy, sortDir));
    }

    private Sort buildSort(String sortBy, String sortDir) {
        String property = "id";
        if (!isBlank(sortBy)) {
            String normalizedSort = sortBy.trim();
            if ("name".equalsIgnoreCase(normalizedSort) || "fullName".equalsIgnoreCase(normalizedSort)) {
                property = "fullName";
            } else if ("gpa".equalsIgnoreCase(normalizedSort)) {
                property = "gpa";
            } else if ("studentCode".equalsIgnoreCase(normalizedSort)) {
                property = "studentCode";
            } else if ("className".equalsIgnoreCase(normalizedSort)) {
                property = "className";
            }
        }

        Sort.Direction direction = "desc".equalsIgnoreCase(sortDir) ? Sort.Direction.DESC : Sort.Direction.ASC;
        return Sort.by(direction, property);
    }

    private List<String> normalizeRanks(List<String> ranks) {
        List<String> normalizedRanks = new ArrayList<>();
        if (ranks == null) {
            return normalizedRanks;
        }
        for (String rank : ranks) {
            if (!isBlank(rank)) {
                normalizedRanks.add(rank.trim());
            }
        }
        return normalizedRanks;
    }

    private void validateManagedStudent(StudentDTO student, Long currentId) {
        if (student == null) {
            throw new OurException("Student data is required");
        }
        if (isBlank(student.getStudentCode())) {
            throw new OurException("Student code is required");
        }
        if (isBlank(student.getFullName())) {
            throw new OurException("Full name is required");
        }
        if (isBlank(student.getGender())) {
            throw new OurException("Gender is required");
        }
        if (student.getDateOfBirth() == null) {
            throw new OurException("Date of birth is required");
        }
        if (isBlank(student.getClassName())) {
            throw new OurException("Class is required");
        }
        if (student.getGpa() == null) {
            throw new OurException("GPA is required");
        }
        if (student.getGpa().compareTo(BigDecimal.ZERO) < 0 || student.getGpa().compareTo(BigDecimal.TEN) > 0) {
            throw new OurException("GPA must be between 0 and 10");
        }
        validateContactEmail(student.getContactEmail());

        String studentCode = student.getStudentCode().trim();
        boolean duplicated = currentId == null
                ? studentRepository.existsByStudentCode(studentCode)
                : studentRepository.existsByStudentCodeAndIdNot(studentCode, currentId);
        if (duplicated) {
            throw new OurException("Student code already exists");
        }
    }

    private void validateContactEmail(String contactEmail) {
        if (!isBlank(contactEmail) && !EMAIL_PATTERN.matcher(contactEmail.trim()).matches()) {
            throw new OurException("Contact email is invalid");
        }
    }

    private void copyManagedFields(StudentEntity target, StudentDTO source) {
        target.setStudentCode(source.getStudentCode().trim());
        target.setFullName(source.getFullName().trim());
        target.setGender(source.getGender().trim());
        target.setDateOfBirth(source.getDateOfBirth());
        target.setClassName(source.getClassName().trim());
        boolean hasGrades = target.getId() != null && !studentGradeRepository.findByStudentIdOrdered(target.getId()).isEmpty();
        if (!hasGrades) {
            target.setGpa(source.getGpa().setScale(2, RoundingMode.HALF_UP));
            target.setAcademicRank(AcademicRankUtil.calculate(source.getGpa()));
        }
        target.setPhoneNumber(clean(source.getPhoneNumber()));
        target.setContactEmail(clean(source.getContactEmail()));
        target.setAddress(clean(source.getAddress()));
    }

    private StudentEntity getStudentProfileForAccount(String email) {
        AccountEntity account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new OurException("Account not found"));
        if (account.getStudent() == null) {
            throw new OurException("Account is not linked to a student profile");
        }
        return account.getStudent();
    }

    private StudentEntity getStudentOrThrow(Long studentId) {
        return studentRepository.findById(studentId)
                .orElseThrow(() -> new OurException("Student id " + studentId + " not found"));
    }

    private BigDecimal calculateAverageGpa(List<StudentEntity> students) {
        if (students.isEmpty()) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }
        BigDecimal total = students.stream()
                .map(StudentEntity::getGpa)
                .filter(gpa -> gpa != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        return total.divide(new BigDecimal(students.size()), 2, RoundingMode.HALF_UP);
    }

    private Map<String, Long> countRanks(List<StudentEntity> students) {
        Map<String, Long> counts = new LinkedHashMap<>();
        counts.put(AcademicRankUtil.RANK_GIOI, 0L);
        counts.put(AcademicRankUtil.RANK_KHA, 0L);
        counts.put(AcademicRankUtil.RANK_TRUNG_BINH, 0L);
        counts.put(AcademicRankUtil.RANK_YEU, 0L);
        for (StudentEntity student : students) {
            String rank = student.getAcademicRank();
            if (!counts.containsKey(rank) && !isBlank(rank)) {
                counts.put(rank, 0L);
            }
            if (!isBlank(rank)) {
                counts.put(rank, counts.get(rank) + 1);
            }
        }
        return counts;
    }

    private String clean(String value) {
        return isBlank(value) ? "" : value.trim();
    }

    private String valueOrEmpty(String value) {
        return value == null ? "" : value;
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }
}
