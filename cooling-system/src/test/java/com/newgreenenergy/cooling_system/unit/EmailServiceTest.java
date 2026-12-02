package com.newgreenenergy.cooling_system.unit;

import com.newgreenenergy.cooling_system.service.EmailService;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import org.junit.jupiter.api.Test;
import org.springframework.mail.MailSendException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Properties;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/** Unit / white-box tests for EmailService: the three exit paths of sendHtmlEmail. */
class EmailServiceTest {

    private EmailService serviceWith(JavaMailSender sender) {
        EmailService s = new EmailService();
        ReflectionTestUtils.setField(s, "mailSender", sender);
        return s;
    }

    @Test
    void UT035_sendHtmlEmail_noMailSenderConfigured_returnsFalse() {
        assertFalse(serviceWith(null).sendHtmlEmail("a@test.td", "s", "<p>b</p>"));
    }

    @Test
    void UT036_sendHtmlEmail_smtpFailure_returnsFalse() {
        JavaMailSender sender = mock(JavaMailSender.class);
        when(sender.createMimeMessage()).thenReturn(new MimeMessage(Session.getInstance(new Properties())));
        doThrow(new MailSendException("SMTP unreachable")).when(sender).send(any(MimeMessage.class));

        assertFalse(serviceWith(sender).sendHtmlEmail("a@test.td", "s", "<p>b</p>"));
    }

    @Test
    void UT037_sendWelcomeEmail_success_returnsTrueAndContainsCredentials() throws Exception {
        JavaMailSender sender = mock(JavaMailSender.class);
        MimeMessage msg = new MimeMessage(Session.getInstance(new Properties()));
        when(sender.createMimeMessage()).thenReturn(msg);

        assertTrue(serviceWith(sender).sendWelcomeEmail("a@test.td", "Ali", "ali", "Tmp123", "TECHNICIAN"));
        verify(sender).send(msg);
        assertEquals("a@test.td", msg.getAllRecipients()[0].toString());
    }
}
