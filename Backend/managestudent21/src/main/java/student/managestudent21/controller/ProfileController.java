package student.managestudent21.controller;

import student.managestudent21.dto.Response;
import student.managestudent21.dto.StudentDTO;
import student.managestudent21.service.GradeService;
import student.managestudent21.service.StudentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {
    private final StudentService studentService;
    private final GradeService gradeService;

    @Autowired
    public ProfileController(StudentService studentService, GradeService gradeService) {
        this.studentService = studentService;
        this.gradeService = gradeService;
    }

    @GetMapping("/me")
    public ResponseEntity<Response> getMyProfile() {
        String email = getLoggedInEmail();
        Response response = studentService.getProfileForAccount(email);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @PatchMapping(value = "/me", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Response> updateMyProfile(@ModelAttribute StudentDTO student,
                                                    @RequestPart(value = "avatarFile", required = false) MultipartFile avatarFile) {
        String email = getLoggedInEmail();
        Response response = studentService.updateProfileForAccount(email, student, avatarFile);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/grades")
    public ResponseEntity<Response> getMyGrades() {
        String email = getLoggedInEmail();
        Response response = gradeService.getGradesForAccount(email);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    private String getLoggedInEmail() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return authentication.getName();
    }
}
