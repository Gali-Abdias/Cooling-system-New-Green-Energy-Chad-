package com.newgreenenergy.cooling_system.dto;

import com.newgreenenergy.cooling_system.model.ClientType;
import lombok.Data;

@Data
public class ClientDTO {
    private Long id;
    private String name;
    private ClientType type;
    private String email;
    private String phone;
    private String address;
    private String notes;
}
