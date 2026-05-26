package student.managestudent21.controller;

import student.managestudent21.dto.Response;
import student.managestudent21.dto.StudentGradeDTO;
import student.managestudent21.dto.StudentDTO;
import student.managestudent21.service.GradeService;
import student.managestudent21.service.StudentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Arrays;
import java.util.List;

@RestController
@RequestMapping("/api/students")
public class StudentController {

    private final StudentService studentService;
    private final GradeService gradeService;

    @Autowired
    public StudentController(StudentService studentService, GradeService gradeService) {
        this.studentService = studentService;
        this.gradeService = gradeService;
    }

    @GetMapping
    public ResponseEntity<Response> getAllStudent(@RequestParam(required = false) String query,
                                                  @RequestParam(required = false) String className,
                                                  @RequestParam(required = false) String ranks,
                                                  @RequestParam(required = false) String sortBy,
                                                  @RequestParam(required = false) String sortDir) {
        Response response = studentService.getAllStudent(query, className, parseRanks(ranks), sortBy, sortDir);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Response> getStudentById(@PathVariable Long id) {
        Response response = studentService.getStudentById(id);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/{id}/grades")
    public ResponseEntity<Response> getStudentGrades(@PathVariable Long id) {
        Response response = gradeService.getGradesByStudentId(id);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @PostMapping("/{id}/grades")
    public ResponseEntity<Response> addStudentGrade(@PathVariable Long id, @RequestBody StudentGradeDTO gradeDTO) {
        Response response = gradeService.addGrade(id, gradeDTO);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Response> addStudent(@ModelAttribute StudentDTO student,
                                               @RequestPart(value = "avatarFile", required = false) MultipartFile avatarFile) {
        Response response = studentService.addStudent(student, avatarFile);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Response> deleteStudentById(@PathVariable Long id) {
        Response response = studentService.deleteStudentById(id);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Response> updateStudentById(@ModelAttribute StudentDTO student,
                                                      @RequestPart(value = "avatarFile", required = false) MultipartFile avatarFile,
                                                      @PathVariable Long id) {
        Response response = studentService.updateStudentById(student, avatarFile, id);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/classes")
    public ResponseEntity<List<String>> getDistinctClasses() {
        return ResponseEntity.ok(studentService.getDistinctClasses());
    }

    @GetMapping("/stats")
    public ResponseEntity<Response> getStudentStats() {
        Response response = studentService.getStudentStats();
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/export")
    public ResponseEntity<byte[]> exportStudents(@RequestParam(required = false) String query,
                                                 @RequestParam(required = false) String className,
                                                 @RequestParam(required = false) String ranks,
                                                 @RequestParam(required = false) String sortBy,
                                                 @RequestParam(required = false) String sortDir) {
        byte[] workbook = studentService.exportStudentsToExcel(query, className, parseRanks(ranks), sortBy, sortDir);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"));
        headers.setContentDisposition(ContentDisposition.attachment().filename("students.xlsx").build());
        return ResponseEntity.ok().headers(headers).body(workbook);
    }

    private List<String> parseRanks(String ranks) {
        if (ranks == null || ranks.trim().isEmpty()) {
            return List.of();
        }
        return Arrays.stream(ranks.split(","))
                .map(String::trim)
                .filter(rank -> !rank.isEmpty())
                .toList();
    }
}
