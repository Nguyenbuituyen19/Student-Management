package student.managestudent21.controller;

import student.managestudent21.dto.Response;
import student.managestudent21.dto.StudentGradeDTO;
import student.managestudent21.service.GradeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/grades")
public class GradeController {
    private final GradeService gradeService;

    @Autowired
    public GradeController(GradeService gradeService) {
        this.gradeService = gradeService;
    }

    @PutMapping("/{id}")
    public ResponseEntity<Response> updateGrade(@PathVariable Long id, @RequestBody StudentGradeDTO gradeDTO) {
        Response response = gradeService.updateGrade(id, gradeDTO);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Response> deleteGrade(@PathVariable Long id) {
        Response response = gradeService.deleteGrade(id);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }
}
