package student.managestudent21.utils;

import student.managestudent21.dto.AccountDTO;
import student.managestudent21.dto.StudentGradeDTO;
import student.managestudent21.dto.StudentDTO;
import student.managestudent21.dto.SubjectDTO;
import student.managestudent21.entity.AccountEntity;
import student.managestudent21.entity.StudentGradeEntity;
import student.managestudent21.entity.StudentEntity;
import student.managestudent21.entity.SubjectEntity;

import java.util.List;
import java.util.stream.Collectors;

public class Utils {

    static public StudentDTO mapStudentEntityToStudentDTO(StudentEntity student) {
        StudentDTO studentDTO = new StudentDTO();
        studentDTO.setId(student.getId());
        studentDTO.setStudentCode(student.getStudentCode());
        studentDTO.setFullName(student.getFullName());
        studentDTO.setGender(student.getGender());
        studentDTO.setDateOfBirth(student.getDateOfBirth());
        studentDTO.setClassName(student.getClassName());
        studentDTO.setGpa(student.getGpa());
        studentDTO.setAcademicRank(student.getAcademicRank());
        studentDTO.setAvatar(student.getAvatar());
        studentDTO.setPhoneNumber(student.getPhoneNumber());
        studentDTO.setContactEmail(student.getContactEmail());
        studentDTO.setAddress(student.getAddress());
        return studentDTO;
    }

    static public List<StudentDTO> mapStudentEntityListToStudentDTOList(List<StudentEntity> studentEntityList) {
        return studentEntityList.stream().map(Utils::mapStudentEntityToStudentDTO).collect(Collectors.toList());
    }

    static public AccountDTO mapAccountEntityToAccountDTO(AccountEntity account) {
        AccountDTO accountDTO = new AccountDTO();
        accountDTO.setId(account.getId());
        accountDTO.setName(account.getName());
        accountDTO.setRole(account.getRole());
        accountDTO.setAvatar(account.getAvatar());
        accountDTO.setEmail(account.getEmail());
        accountDTO.setUserName(account.getUserNameForDisplay());
        if (account.getStudent() != null) {
            accountDTO.setStudentId(account.getStudent().getId());
            accountDTO.setStudentCode(account.getStudent().getStudentCode());
        }
        return accountDTO;
    }

    static public List<AccountDTO> mapAccountEntityListToAccountDTOList(List<AccountEntity> accountEntityList){
        return accountEntityList.stream().map(Utils::mapAccountEntityToAccountDTO).collect(Collectors.toList());
    }

    static public SubjectDTO mapSubjectEntityToSubjectDTO(SubjectEntity subject) {
        SubjectDTO subjectDTO = new SubjectDTO();
        subjectDTO.setId(subject.getId());
        subjectDTO.setSubjectCode(subject.getSubjectCode());
        subjectDTO.setSubjectName(subject.getSubjectName());
        subjectDTO.setCredits(subject.getCredits());
        subjectDTO.setActive(subject.getActive());
        return subjectDTO;
    }

    static public List<SubjectDTO> mapSubjectEntityListToSubjectDTOList(List<SubjectEntity> subjectEntityList) {
        return subjectEntityList.stream().map(Utils::mapSubjectEntityToSubjectDTO).collect(Collectors.toList());
    }

    static public StudentGradeDTO mapStudentGradeEntityToStudentGradeDTO(StudentGradeEntity grade) {
        StudentGradeDTO gradeDTO = new StudentGradeDTO();
        gradeDTO.setId(grade.getId());
        gradeDTO.setScore(grade.getScore());
        gradeDTO.setSemester(grade.getSemester());
        gradeDTO.setAcademicYear(grade.getAcademicYear());
        gradeDTO.setNote(grade.getNote());

        if (grade.getStudent() != null) {
            gradeDTO.setStudentId(grade.getStudent().getId());
            gradeDTO.setStudentCode(grade.getStudent().getStudentCode());
            gradeDTO.setStudentName(grade.getStudent().getFullName());
        }
        if (grade.getSubject() != null) {
            gradeDTO.setSubjectId(grade.getSubject().getId());
            gradeDTO.setSubjectCode(grade.getSubject().getSubjectCode());
            gradeDTO.setSubjectName(grade.getSubject().getSubjectName());
            gradeDTO.setCredits(grade.getSubject().getCredits());
        }
        return gradeDTO;
    }

    static public List<StudentGradeDTO> mapStudentGradeEntityListToStudentGradeDTOList(List<StudentGradeEntity> gradeEntityList) {
        return gradeEntityList.stream().map(Utils::mapStudentGradeEntityToStudentGradeDTO).collect(Collectors.toList());
    }
}
