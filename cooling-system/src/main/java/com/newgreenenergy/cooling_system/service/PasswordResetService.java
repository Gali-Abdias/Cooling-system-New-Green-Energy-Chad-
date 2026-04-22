package com.newgreenenergy.cooling_system.service;

import com.newgreenenergy.cooling_system.model.PasswordResetToken;
import com.newgreenenergy.cooling_system.model.User;
import com.newgreenenergy.cooling_system.repository.PasswordResetTokenRepository;
import com.newgreenenergy.cooling_system.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

@Service
public class PasswordResetService {

    @Autowired
    private PasswordResetTokenRepository tokenRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private EmailService emailService;

    // Token valid for 24 hours
    private static final int EXPIRATION_TIME_IN_MINUTES = 24 * 60;

    @Transactional
    public void processForgotPassword(String email) {
        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isEmpty()) {
            throw new RuntimeException("This email address is not registered in our system.");
        }

        User user = userOpt.get();

        // Reuse existing token if it exists, otherwise create a new one
        String token = UUID.randomUUID().toString();
        PasswordResetToken resetToken = tokenRepository.findByUser(user)
                .orElse(new PasswordResetToken());
        
        resetToken.setToken(token);
        resetToken.setUser(user);
        resetToken.setExpiryDate(LocalDateTime.now().plusMinutes(EXPIRATION_TIME_IN_MINUTES));
        
        tokenRepository.save(resetToken);

        // Send email
        String resetUrl = "http://localhost:5173/reset-password/" + token;
        String subject = "Cooling System - Password Reset Request";
        String userName = user.getFullName() != null ? user.getFullName() : user.getUsername();
        
        String htmlBody = "<div style=\"font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; padding: 20px; background-color: #fcfcfc;\">"
                + "<div style=\"text-align: center; margin-bottom: 20px;\">"
                + "<h2 style=\"color: #0d9488; margin: 0;\">Cooling System</h2>"
                + "</div>"
                + "<div style=\"background-color: #ffffff; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05);\">"
                + "<h3 style=\"color: #333333; margin-top: 0;\">Password Reset Request</h3>"
                + "<p style=\"color: #555555; font-size: 16px;\">Dear <strong>" + userName + "</strong>,</p>"
                + "<p style=\"color: #555555; font-size: 16px; line-height: 1.5;\">We received a request to reset the password for your Cooling System account. If you made this request, please click the button below to set a new password:</p>"
                + "<div style=\"text-align: center; margin: 30px 0;\">"
                + "<a href=\"" + resetUrl + "\" style=\"background-color: #0d9488; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; font-size: 16px; display: inline-block;\">Reset My Password</a>"
                + "</div>"
                + "<p style=\"color: #555555; font-size: 14px; line-height: 1.5;\">Or copy and paste this link into your browser:<br>"
                + "<a href=\"" + resetUrl + "\" style=\"color: #0d9488; word-break: break-all;\">" + resetUrl + "</a></p>"
                + "<p style=\"color: #777777; font-size: 14px; margin-top: 30px;\"><em>This link will expire in 24 hours. If you did not request a password reset, please safely ignore this email; your password will remain unchanged.</em></p>"
                + "</div>"
                + "<div style=\"text-align: center; margin-top: 20px; color: #999999; font-size: 12px;\">"
                + "&copy; " + java.time.Year.now().getValue() + " Cooling System. All rights reserved."
                + "</div>"
                + "</div>";

        boolean sent = emailService.sendHtmlEmail(user.getEmail(), subject, htmlBody);
        
        if (!sent) {
            throw new RuntimeException("We were unable to send the reset email to " + email + ". Please check your connection or try again later. (Check backend logs for details)");
        }
    }

    public boolean validatePasswordResetToken(String token) {
        Optional<PasswordResetToken> tokenOpt = tokenRepository.findByToken(token);
        return tokenOpt.isPresent() && !tokenOpt.get().isExpired();
    }

    @Transactional
    public boolean updatePassword(String token, String newPassword) {
        Optional<PasswordResetToken> tokenOpt = tokenRepository.findByToken(token);
        if (tokenOpt.isEmpty() || tokenOpt.get().isExpired()) {
            return false;
        }

        User user = tokenOpt.get().getUser();
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        // Delete token after successful use
        tokenRepository.delete(tokenOpt.get());

        return true;
    }
}
