package com.winthebid.service;

import com.winthebid.dto.AuthDtos.AuthResponse;
import com.winthebid.dto.AuthDtos.LoginRequest;
import com.winthebid.dto.AuthDtos.RegisterRequest;
import com.winthebid.dto.UserDtos.UserResponse;
import com.winthebid.entity.Role;
import com.winthebid.entity.UserAccount;
import com.winthebid.exception.ConflictException;
import com.winthebid.repository.UserAccountRepository;
import com.winthebid.security.JwtService;
import com.winthebid.security.UserPrincipal;
import com.winthebid.util.Text;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserAccountRepository userAccountRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final BidPointService bidPointService;
    private final AuctionMapper auctionMapper;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (userAccountRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("That email is already registered.");
        }
        UserAccount user = new UserAccount();
        user.setFullName(request.fullName().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setPhone(Text.trimToNull(request.phone()));
        user.setRole(Role.USER);
        user.setActive(true);
        user.setBidPoints(0);
        user = userAccountRepository.save(user);
        bidPointService.award(user.getId(), BidPointService.WELCOME, "Welcome points");
        return tokenFor(user);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email().trim(), request.password())
        );
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        UserAccount user = userAccountRepository.findById(principal.getId()).orElseThrow();
        return tokenFor(user);
    }

    private AuthResponse tokenFor(UserAccount user) {
        UserPrincipal principal = new UserPrincipal(user);
        UserResponse body = auctionMapper.toUser(user);
        return new AuthResponse(jwtService.generateToken(principal), jwtService.getExpirationMs(), body);
    }
}
