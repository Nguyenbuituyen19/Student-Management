package student.managestudent21.service;

import student.managestudent21.exception.OurException;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.UUID;

@Service
public class FileStorageService {
    private static final Path STUDENT_UPLOAD_DIR = Paths.get(
            "..", "frontend", "managestudent21", "public", "images"
    ).toAbsolutePath().normalize();

    @PostConstruct
    public void init() {
        try {
            Files.createDirectories(STUDENT_UPLOAD_DIR);
        } catch (IOException e) {
            throw new OurException("Could not initialize upload directory: " + e.getMessage());
        }
    }

    public String saveStudentAvatar(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            return null;
        }

        String contentType = file.getContentType();
        if (contentType == null || !contentType.toLowerCase(Locale.ROOT).startsWith("image/")) {
            throw new OurException("Avatar must be an image file");
        }

        try {
            Files.createDirectories(STUDENT_UPLOAD_DIR);
            String originalName = StringUtils.cleanPath(file.getOriginalFilename() == null ? "avatar" : file.getOriginalFilename());
            String extension = "";
            int dotIndex = originalName.lastIndexOf('.');
            if (dotIndex >= 0) {
                extension = originalName.substring(dotIndex);
            }
            String fileName = UUID.randomUUID() + extension;
            Path target = STUDENT_UPLOAD_DIR.resolve(fileName).normalize();
            if (!target.startsWith(STUDENT_UPLOAD_DIR)) {
                throw new OurException("Invalid avatar filename");
            }
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
            return fileName;
        } catch (IOException e) {
            throw new OurException("Could not store avatar: " + e.getMessage());
        }
    }

    public static Path getStudentUploadDir() {
        return STUDENT_UPLOAD_DIR;
    }
}
