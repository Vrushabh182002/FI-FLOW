package com.example.backend.services.users;

import com.example.backend.DTOs.users.UsersInfo;
import com.example.backend.models.auth.User;
import com.example.backend.repository.users.UsersRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UsersService {

    private final UsersRepository usersRepository;

    public UsersService(UsersRepository usersRepository) {
        this.usersRepository = usersRepository;
    }

    // Get All Profile Information
    public List<UsersInfo> getUserInfo(){
        return usersRepository.findAllByActiveFlag(1).stream().map(this::toUserInfo).toList();
    }

    // Get Profile Information By Id
    public UsersInfo getUserById(Integer id) {
        return usersRepository.findById(id).map(this::toUserInfo).orElseThrow(() -> new RuntimeException("Active User not found with id: " + id));
    }

    // Update Profile Information By Id
    public UsersInfo updateUserInfo(Integer id, UsersInfo userInfo) {

        User user = usersRepository.findById(id).orElseThrow(() -> new RuntimeException("Active User not found with id: " + id));
        user.setId(id);
        user.setName(userInfo.getName());
        user.setUsername(userInfo.getUsername());
        user.setEmail(userInfo.getEmail());
        user.setRole(userInfo.getRole());

        User updatedUser = usersRepository.save(user);

        return toUserInfo(updatedUser);
    }

    // Deactivate Profile Information By Id
    public UsersInfo deactivateUserInfo(Integer id){
        User user = usersRepository.findByIdAndActiveFlag(id,1).orElseThrow(() -> new RuntimeException("Active User not found with id: " + id));
        user.setActiveFlag(0);

        User updatedUser = usersRepository.save(user);
        return toUserInfo(updatedUser);
    }

    // Mapping the profile information
    private UsersInfo toUserInfo(User profile) {
        UsersInfo usersInfo = new UsersInfo();
        usersInfo.setId(Long.valueOf(profile.getId()));
        usersInfo.setName(profile.getName());
        usersInfo.setEmail(profile.getEmail());
        usersInfo.setUsername(profile.getUsername());
        usersInfo.setRole(profile.getRole());
        return usersInfo;
    }
}