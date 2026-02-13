package com.sree.homeradar.repository;

import com.sree.homeradar.model.entity.AuthProvider;
import com.sree.homeradar.model.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    Optional<User> findByOauthIdAndAuthProvider(String oauthId, AuthProvider authProvider);

    boolean existsByEmail(String email);
}
