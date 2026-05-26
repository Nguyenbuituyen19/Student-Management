package student.managestudent21.service;

import student.managestudent21.dto.AccountDTO;
import student.managestudent21.dto.ChangePasswordRequest;
import student.managestudent21.dto.LoginRequest;
import student.managestudent21.dto.Response;
import student.managestudent21.entity.AccountEntity;
import student.managestudent21.exception.OurException;
import student.managestudent21.repository.AccountRepository;
import student.managestudent21.utils.JWTUtils;
import student.managestudent21.utils.Utils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class AccountServiceImpl implements AccountService {

    private final AccountRepository accountRepository;
    private final PasswordEncoder passwordEncoder;
    private final JWTUtils jwtUtils;
    private final AuthenticationManager authenticationManager;
    private final student.managestudent21.repository.StudentRepository studentRepository;

    @Autowired
    public AccountServiceImpl(AccountRepository accountRepository, PasswordEncoder passwordEncoder, JWTUtils jwtUtils, AuthenticationManager authenticationManager, student.managestudent21.repository.StudentRepository studentRepository) {
        this.accountRepository = accountRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtils = jwtUtils;
        this.authenticationManager = authenticationManager;
        this.studentRepository = studentRepository;
    }

    @Override
    public Response login(LoginRequest loginRequest) {
        Response response = new Response();
        try {
            this.authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(loginRequest.getEmail(),
                    loginRequest.getPassword()));
            var account = this.accountRepository.findByEmail(loginRequest.getEmail())
                    .orElseThrow(() -> new OurException("Account email not found"));
            var token = this.jwtUtils.generateToken(account);
            response.setStatusCode(200);
            response.setToken(token);
            response.setRole(account.getRole());
            response.setExpirationTime("7 Days");
            response.setMessage("Login success");
        } catch (OurException e) {
            response.setStatusCode(404);
            response.setMessage(e.getMessage());
        } catch (Exception e) {
            response.setStatusCode(500);
            response.setMessage("Error Occurred During USer Login: " + e.getMessage());
        }

        return response;
    }

    @Override
    public Response getAllAccount() {
        Response response = new Response();
        try {
            List<AccountEntity> accountEntityList = this.accountRepository.findAll();
            if (accountEntityList.isEmpty()) {
                response.setStatusCode(400);
                response.setMessage("No account found");
            } else {
                List<AccountDTO> accountDTOList = Utils.mapAccountEntityListToAccountDTOList(accountEntityList);
                response.setStatusCode(200);
                response.setMessage("Success");
                response.setAccountList(accountDTOList);
            }
        } catch (Exception e) {
            response.setStatusCode(500);
            response.setMessage("Error: " + e.getMessage());
        }
        return response;
    }

    @Override
    public Response getAccountById(Long accountId) {
        Response response = new Response();
        try {
            Optional<AccountEntity> optionalAccountEntity = this.accountRepository.findById(accountId);
            if (optionalAccountEntity.isEmpty()) {
                response.setStatusCode(400);
                response.setMessage("Account id " + accountId + " not found");
            } else {
                AccountEntity existAccount = optionalAccountEntity.get();
                AccountDTO accountDTO = Utils.mapAccountEntityToAccountDTO(existAccount);
                response.setStatusCode(200);
                response.setMessage("Success");
                response.setAccount(accountDTO);
            }
        } catch (Exception e) {
            response.setStatusCode(500);
            response.setMessage("Error: " + e.getMessage());
        }
        return response;
    }

    @Override
    public Response addAccount(AccountEntity account) {
        Response response = new Response();
        try {
            if (this.accountExistByEmail(account.getEmail())) {
                response.setStatusCode(400);
                response.setMessage("Account email already exist");
            } else {
                if ("USER".equals(account.getRole()) && account.getStudent() != null && account.getStudent().getId() != null) {
                    var studentOpt = this.studentRepository.findById(account.getStudent().getId());
                    if (studentOpt.isEmpty()) {
                        response.setStatusCode(400);
                        response.setMessage("Student not found with ID: " + account.getStudent().getId());
                        return response;
                    }
                    var existingAccountForStudent = this.accountRepository.findByStudent_Id(account.getStudent().getId());
                    if (existingAccountForStudent.isPresent()) {
                        response.setStatusCode(400);
                        response.setMessage("This student already has a registered account!");
                        return response;
                    }
                    account.setStudent(studentOpt.get());
                } else {
                    account.setStudent(null);
                }

                account.setPassword(this.passwordEncoder.encode(account.getPassword()));
                AccountEntity savedAccount = this.accountRepository.save(account);
                AccountDTO accountDTO = Utils.mapAccountEntityToAccountDTO(savedAccount);
                response.setStatusCode(200);
                response.setMessage("Success");
                response.setAccount(accountDTO);
            }
        } catch (Exception e) {
            response.setStatusCode(500);
            response.setMessage("Error: " + e.getMessage());
        }
        return response;
    }

    @Override
    public Response updateAccount(Long accountId, AccountEntity account) {
        Response response = new Response();
        try {
            Optional<AccountEntity> optionalAccountEntity = this.accountRepository.findById(accountId);
            if (optionalAccountEntity.isEmpty()) {
                response.setStatusCode(400);
                response.setMessage("Account id " + accountId + " not found");
            } else {
                AccountEntity existAccount = optionalAccountEntity.get();
                existAccount.setName(account.getName());
                existAccount.setAvatar(account.getAvatar());
                existAccount.setUserName(account.getUserNameForDisplay());
                existAccount.setRole(account.getRole());
                existAccount.setEmail(account.getEmail());

                if ("USER".equals(account.getRole()) && account.getStudent() != null && account.getStudent().getId() != null) {
                    var studentOpt = this.studentRepository.findById(account.getStudent().getId());
                    if (studentOpt.isEmpty()) {
                        response.setStatusCode(400);
                        response.setMessage("Student not found with ID: " + account.getStudent().getId());
                        return response;
                    }
                    var existingAccountForStudent = this.accountRepository.findByStudent_Id(account.getStudent().getId());
                    if (existingAccountForStudent.isPresent() && !existingAccountForStudent.get().getId().equals(accountId)) {
                        response.setStatusCode(400);
                        response.setMessage("This student already has a registered account!");
                        return response;
                    }
                    existAccount.setStudent(studentOpt.get());
                } else {
                    existAccount.setStudent(null);
                }

                AccountEntity updatedAccount = this.accountRepository.save(existAccount);
                AccountDTO accountDTO = Utils.mapAccountEntityToAccountDTO(updatedAccount);
                response.setStatusCode(200);
                response.setMessage("Success");
                response.setAccount(accountDTO);
            }
        } catch (Exception e) {
            response.setStatusCode(500);
            response.setMessage("Error: " + e.getMessage());
        }
        return response;
    }

    @Override
    public Response deleteAccountById(Long accountId) {
        Response response = new Response();
        try {
            if (!this.accountRepository.existsById(accountId)) {
                response.setStatusCode(400);
                response.setMessage("Account id " + accountId + " not found");
            } else {
                this.accountRepository.deleteById(accountId);
                response.setStatusCode(200);
                response.setMessage("Success");
            }
        } catch (Exception e) {
            response.setStatusCode(500);
            response.setMessage("Error: " + e.getMessage());
        }
        return response;
    }

    @Override
    public Response findAccountByName(String name) {
        Response response = new Response();
        try {
            List<AccountEntity> accountEntityList = this.accountRepository.findByNameContaining(name);
            if (accountEntityList.isEmpty()) {
                response.setStatusCode(400);
                response.setMessage("No student found");
            } else {
                List<AccountDTO> accountDTOList = Utils.mapAccountEntityListToAccountDTOList(accountEntityList);
                response.setStatusCode(200);
                response.setMessage("Success");
                response.setAccountList(accountDTOList);
            }
        } catch (Exception e) {
            response.setStatusCode(500);
            response.setMessage("Error: " + e.getMessage());
        }
        return response;
    }

    @Override
    public Response findAccountByRole(String role) {
        Response response = new Response();
        try {
            List<AccountEntity> accountEntityList = this.accountRepository.findByRole(role);
            if (accountEntityList.isEmpty()) {
                response.setStatusCode(400);
                response.setMessage("No account found");
            } else {
                List<AccountDTO> accountDTOList = Utils.mapAccountEntityListToAccountDTOList(accountEntityList);
                response.setStatusCode(200);
                response.setMessage("Success");
                response.setAccountList(accountDTOList);
            }
        } catch (Exception e) {
            response.setStatusCode(500);
            response.setMessage("Error: " + e.getMessage());
        }
        return response;
    }

    @Override
    public Response getLoggedInAccountNotPassword(String email) {
        // hàm lấy thông tin tài khoản đang đăng nhập
        Response response = new Response();
        try {
            Optional<AccountEntity> optionalAccountEntity = this.accountRepository.findByEmail(email);
            if (optionalAccountEntity.isEmpty()){
                response.setStatusCode(400);
                response.setMessage("Account email not found");
            }
            else {
                AccountEntity existAccount = optionalAccountEntity.get();
                AccountDTO accountDTO = Utils.mapAccountEntityToAccountDTO(existAccount);
                response.setStatusCode(200);
                response.setMessage("Success");
                response.setAccount(accountDTO);
            }
        } catch (Exception e) {
            response.setStatusCode(500);
            response.setMessage("Error: " + e.getMessage());
        }
        return response;
    }

    @Override
    public Response updateMyPassword(ChangePasswordRequest changePasswordRequest, String requesterEmail) {
        Response response = new Response();
        try {
            AccountEntity account = this.accountRepository.findByEmail(requesterEmail)
                    .orElseThrow(() -> new OurException("Account email not found"));
            return changePassword(account, changePasswordRequest);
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
    public Response updatePasswordLoggedInAccount(Long idAccount, ChangePasswordRequest changePasswordRequest, String requesterEmail) {
        Response response = new Response();
        try {
            Optional<AccountEntity> optionalAccountEntity = this.accountRepository.findById(idAccount);
            if (optionalAccountEntity.isEmpty()){
                response.setStatusCode(400);
                response.setMessage("Account id " + idAccount + " not found");
            }
            else {
                AccountEntity existAccount = optionalAccountEntity.get();
                if (!existAccount.getEmail().equals(requesterEmail)) {
                    response.setStatusCode(403);
                    response.setMessage("You can only change your own password");
                    return response;
                }
                return changePassword(existAccount, changePasswordRequest);
            }
        }
        catch (Exception e) {
            response.setStatusCode(500);
            response.setMessage("Error: " + e.getMessage());
        }
        return response;
    }

    private boolean accountExistByEmail(String email) {
        return this.accountRepository.findByEmail(email).isPresent();
    }

    private Response changePassword(AccountEntity account, ChangePasswordRequest changePasswordRequest) {
        Response response = new Response();
        if (changePasswordRequest == null
                || isBlank(changePasswordRequest.getCurrentPassword())
                || isBlank(changePasswordRequest.getNewPassword())
                || isBlank(changePasswordRequest.getConfirmPassword())) {
            response.setStatusCode(400);
            response.setMessage("Current password, new password and confirm password are required");
            return response;
        }
        if (!changePasswordRequest.getNewPassword().equals(changePasswordRequest.getConfirmPassword())) {
            response.setStatusCode(400);
            response.setMessage("Confirm password does not match");
            return response;
        }
        if (changePasswordRequest.getNewPassword().length() < 6) {
            response.setStatusCode(400);
            response.setMessage("New password must be at least 6 characters");
            return response;
        }
        if (!this.passwordEncoder.matches(changePasswordRequest.getCurrentPassword(), account.getPassword())) {
            response.setStatusCode(401);
            response.setMessage("Password incorrect");
            return response;
        }
        if (this.passwordEncoder.matches(changePasswordRequest.getNewPassword(), account.getPassword())) {
            response.setStatusCode(400);
            response.setMessage("New password must be different from current password");
            return response;
        }

        account.setPassword(this.passwordEncoder.encode(changePasswordRequest.getNewPassword()));
        AccountEntity updatedAccount = this.accountRepository.save(account);
        AccountDTO accountDTO = Utils.mapAccountEntityToAccountDTO(updatedAccount);
        response.setStatusCode(200);
        response.setMessage("Success");
        response.setAccount(accountDTO);
        return response;
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }
}
