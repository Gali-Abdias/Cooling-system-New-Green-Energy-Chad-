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
