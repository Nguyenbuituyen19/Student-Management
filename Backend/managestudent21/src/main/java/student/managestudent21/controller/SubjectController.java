package student.managestudent21.controller;

import student.managestudent21.dto.Response;
import student.managestudent21.dto.SubjectDTO;
import student.managestudent21.service.SubjectService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/subjects")
public class SubjectController {
    private final SubjectService subjectService;

    @Autowired
    public SubjectController(SubjectService subjectService) {
        this.subjectService = subjectService;
    }

    @GetMapping
    public ResponseEntity<Response> getAllSubjects() {
        Response response = subjectService.getAllSubjects();
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @PostMapping
    public ResponseEntity<Response> addSubject(@RequestBody SubjectDTO subjectDTO) {
        Response response = subjectService.addSubject(subjectDTO);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Response> updateSubject(@PathVariable Long id, @RequestBody SubjectDTO subjectDTO) {
        Response response = subjectService.updateSubject(id, subjectDTO);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Response> deleteSubject(@PathVariable Long id) {
        Response response = subjectService.deleteSubject(id);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }
}
