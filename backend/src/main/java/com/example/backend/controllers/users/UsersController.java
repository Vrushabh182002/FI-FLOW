package com.example.backend.controllers.users;

import com.example.backend.DTOs.users.UsersInfo;
import com.example.backend.common.ApiResponse;
import com.example.backend.services.users.UsersService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/users")
public class UsersController {

    private final UsersService usersService;

    public UsersController(UsersService usersService) {
        this.usersService = usersService;
    }

    @GetMapping("/all-users")
    public ResponseEntity<ApiResponse<List<UsersInfo>>> getProfileInfo(){
//        return ResponseEntity.ok(usersService.getUserInfo());
        List<UsersInfo> users = usersService.getUserInfo();

        ApiResponse<List<UsersInfo>> response = ApiResponse.success(
                HttpStatus.OK.value(),
                "Users fetched successfully",
                users
        );

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<UsersInfo>> getProfileInfoById(@PathVariable Integer id){
//        return ResponseEntity.ok(usersService.getUserById(id));
        UsersInfo user = usersService.getUserById(id);

        ApiResponse<UsersInfo> response = ApiResponse.success(
                HttpStatus.OK.value(),
                "User fetched successfully",
                user
        );

        return ResponseEntity.ok(response);
    }
}