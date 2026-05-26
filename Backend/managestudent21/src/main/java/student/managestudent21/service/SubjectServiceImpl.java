package student.managestudent21.service;

import student.managestudent21.dto.Response;
import student.managestudent21.dto.SubjectDTO;
import student.managestudent21.entity.SubjectEntity;
import student.managestudent21.exception.OurException;
import student.managestudent21.repository.StudentGradeRepository;
import student.managestudent21.repository.SubjectRepository;
import student.managestudent21.utils.Utils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class SubjectServiceImpl implements SubjectService {
    private final SubjectRepository subjectRepository;
    private final StudentGradeRepository studentGradeRepository;

    @Autowired
    public SubjectServiceImpl(SubjectRepository subjectRepository,
                              StudentGradeRepository studentGradeRepository) {
        this.subjectRepository = subjectRepository;
        this.studentGradeRepository = studentGradeRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public Response getAllSubjects() {
        Response response = new Response();
        try {
            response.setStatusCode(200);
            response.setMessage("Success");
            response.setSubjectList(Utils.mapSubjectEntityListToSubjectDTOList(subjectRepository.findAllByOrderBySubjectCodeAsc()));
        } catch (Exception e) {
            response.setStatusCode(500);
            response.setMessage("Error: " + e.getMessage());
        }
        return response;
    }

    @Override
    public Response addSubject(SubjectDTO subjectDTO) {
        Response response = new Response();
        try {
            validateSubject(subjectDTO, null);
            SubjectEntity subject = new SubjectEntity();
            copyFields(subject, subjectDTO);
            SubjectEntity savedSubject = subjectRepository.save(subject);
            response.setStatusCode(200);
            response.setMessage("Success");
            response.setSubject(Utils.mapSubjectEntityToSubjectDTO(savedSubject));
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
    public Response updateSubject(Long subjectId, SubjectDTO subjectDTO) {
        Response response = new Response();
        try {
            SubjectEntity subject = getSubjectOrThrow(subjectId);
            validateSubject(subjectDTO, subjectId);
            copyFields(subject, subjectDTO);
            SubjectEntity savedSubject = subjectRepository.save(subject);
            response.setStatusCode(200);
            response.setMessage("Success");
            response.setSubject(Utils.mapSubjectEntityToSubjectDTO(savedSubject));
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
    public Response deleteSubject(Long subjectId) {
        Response response = new Response();
        try {
            SubjectEntity subject = getSubjectOrThrow(subjectId);
            if (studentGradeRepository.existsBySubject_Id(subjectId)) {
                subject.setActive(false);
                subjectRepository.save(subject);
                response.setStatusCode(200);
                response.setMessage("Subject is used by grades, so it was deactivated");
            } else {
                subjectRepository.delete(subject);
                response.setStatusCode(200);
                response.setMessage("Success");
            }
        } catch (OurException e) {
            response.setStatusCode(404);
            response.setMessage(e.getMessage());
        } catch (Exception e) {
            response.setStatusCode(500);
            response.setMessage("Error: " + e.getMessage());
        }
        return response;
    }

    private void validateSubject(SubjectDTO subjectDTO, Long currentId) {
        if (subjectDTO == null) {
            throw new OurException("Subject data is required");
        }
        if (isBlank(subjectDTO.getSubjectCode())) {
            throw new OurException("Subject code is required");
        }
        if (isBlank(subjectDTO.getSubjectName())) {
            throw new OurException("Subject name is required");
        }
        if (subjectDTO.getCredits() == null || subjectDTO.getCredits() <= 0) {
            throw new OurException("Credits must be greater than 0");
        }
        String subjectCode = subjectDTO.getSubjectCode().trim();
        boolean duplicated = currentId == null
                ? subjectRepository.existsBySubjectCode(subjectCode)
                : subjectRepository.existsBySubjectCodeAndIdNot(subjectCode, currentId);
        if (duplicated) {
            throw new OurException("Subject code already exists");
        }
    }

    private void copyFields(SubjectEntity subject, SubjectDTO subjectDTO) {
        subject.setSubjectCode(subjectDTO.getSubjectCode().trim());
        subject.setSubjectName(subjectDTO.getSubjectName().trim());
        subject.setCredits(subjectDTO.getCredits());
        subject.setActive(subjectDTO.getActive() == null || subjectDTO.getActive());
    }

    private SubjectEntity getSubjectOrThrow(Long subjectId) {
        return subjectRepository.findById(subjectId)
                .orElseThrow(() -> new OurException("Subject id " + subjectId + " not found"));
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }
}
