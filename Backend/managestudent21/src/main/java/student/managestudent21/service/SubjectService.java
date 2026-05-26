package student.managestudent21.service;

import student.managestudent21.dto.Response;
import student.managestudent21.dto.SubjectDTO;

public interface SubjectService {
    Response getAllSubjects();
    Response addSubject(SubjectDTO subjectDTO);
    Response updateSubject(Long subjectId, SubjectDTO subjectDTO);
    Response deleteSubject(Long subjectId);
}
