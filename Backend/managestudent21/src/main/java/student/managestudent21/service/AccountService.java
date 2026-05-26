package student.managestudent21.service;

import student.managestudent21.dto.ChangePasswordRequest;
import student.managestudent21.dto.LoginRequest;
import student.managestudent21.dto.Response;
import student.managestudent21.entity.AccountEntity;

public interface AccountService {
    Response login(LoginRequest loginRequest);
    Response getAllAccount();
    Response getAccountById(Long accountId);
    Response addAccount(AccountEntity account);
    Response updateAccount(Long accountId, AccountEntity account);
    Response deleteAccountById(Long accountId);
    Response findAccountByName(String name);
    Response findAccountByRole(String role);
    Response getLoggedInAccountNotPassword(String email); // lấy thông tin tài khoản đang đăng nhập
    Response updateMyPassword(ChangePasswordRequest changePasswordRequest, String requesterEmail);
    Response updatePasswordLoggedInAccount(Long idAccount, ChangePasswordRequest changePasswordRequest, String requesterEmail);
}
