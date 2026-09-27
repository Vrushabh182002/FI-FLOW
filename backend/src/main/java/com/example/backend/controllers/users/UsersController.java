package com.example.backend.controllers.users;

import com.example.backend.DTOs.users.UsersInfo;
import com.example.backend.services.users.UsersService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/user")
public class UsersController {

    private final UsersService usersService;

    public UsersController(UsersService usersService) {
        this.usersService = usersService;
    }

    @GetMapping("/all-users")
    public ResponseEntity<List<UsersInfo>> getProfileInfo(){
        return ResponseEntity.ok(usersService.getUserInfo());
    }

    @GetMapping("/{id}")
    public ResponseEntity<UsersInfo> getProfileInfoById(@PathVariable Integer id){
        return ResponseEntity.ok(usersService.getUserById(id));
    }
}