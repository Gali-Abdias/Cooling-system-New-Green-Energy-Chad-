package com.newgreenenergy.cooling_system.service;

import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired(required = false)
    private JavaMailSender mailSender;

    public boolean sendWelcomeEmail(String to, String fullName, String username, String rawPassword, String role) {
        String subject = "Welcome to Cooling System - Your Account Credentials";
        
        String htmlBody = "<div style=\"font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; background-color: #ffffff;\">"
                + "<div style=\"background-color: #0d9488; padding: 30px; text-align: center;\">"
                + "<h1 style=\"color: #ffffff; margin: 0; font-size: 24px;\">Welcome to the Team!</h1>"
                + "</div>"
                + "<div style=\"padding: 40px 30px; color: #334155;\">"
                + "<p style=\"font-size: 18px; margin-bottom: 20px;\">Hello <strong>" + fullName + "</strong>,</p>"
                + "<p style=\"line-height: 1.6; margin-bottom: 30px;\">An account has been created for you in the <strong>Cooling System</strong> management platform as a <strong>" + role + "</strong>. You can now log in and start managing your tasks.</p>"
                + "<div style=\"background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 25px; margin-bottom: 30px;\">"
                + "<h3 style=\"margin-top: 0; color: #0d9488; font-size: 16px; text-transform: uppercase; letter-spacing: 0.05em;\">Your Login Credentials</h3>"
                + "<p style=\"margin: 10px 0; font-size: 16px;\"><strong>Username/Email:</strong> " + username + "</p>"
                + "<p style=\"margin: 10px 0; font-size: 16px;\"><strong>Default Password:</strong> <code style=\"background-color: #e2e8f0; padding: 2px 6px; border-radius: 4px;\">" + rawPassword + "</code></p>"
                + "</div>"
                + "<div style=\"text-align: center; margin-bottom: 30px;\">"
                + "<a href=\"http://localhost:5173/login\" style=\"background-color: #0d9488; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px; display: inline-block;\">Log In to Your Account</a>"
                + "</div>"
                + "<p style=\"font-size: 14px; color: #64748b; line-height: 1.6;\"><em>Note: For security reasons, we recommend that you change your password immediately after your first login.</em></p>"
                + "</div>"
                + "<div style=\"background-color: #f1f5f9; padding: 20px; text-align: center; color: #94a3b8; font-size: 12px;\">"
                + "&copy; " + java.time.Year.now().getValue() + " Cooling System - Green Energy Solutions. All rights reserved."
                + "</div>"
                + "</div>";

        return sendHtmlEmail(to, subject, htmlBody);
    }

    public boolean sendHtmlEmail(String to, String subject, String htmlBody) {
        if (mailSender == null) {
            System.err.println("CRITICAL: JavaMailSender is null! Ensure spring-boot-starter-mail is in pom.xml and the server has been RESTARTED.");
            return false;
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlBody, true); // true indicates HTML
            
            mailSender.send(message);
            System.out.println("Email successfully sent to: " + to);
            return true;
        } catch (Exception e) {
            System.err.println("ERROR: Failed to send HTML email to " + to);
            System.err.println("Error details: " + e.getMessage());
            e.printStackTrace();
            return false;
        }
    }
}
