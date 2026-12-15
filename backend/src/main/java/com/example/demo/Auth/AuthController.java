package com.example.demo.Auth;

import com.example.demo.Csv.CsvFile;
import com.example.demo.Csv.CsvImportService;
import com.example.demo.Entities.Pvz;
import com.example.demo.Entities.User;
import com.example.demo.Repositories.NotificationsRepository;
import com.example.demo.Repositories.OperationsRepository;
import com.example.demo.Repositories.ScheduleRepository;
import com.example.demo.Repositories.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import java.nio.charset.StandardCharsets;
import java.util.Comparator;
import java.util.List;
import java.util.TreeMap;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class AuthController {
    private static final String USER_ID = "userId";
    private final UserRepository users;
    private final CsvImportService imports;
    private final NotificationsRepository notifications;
    private final OperationsRepository operations;
    private final ScheduleRepository schedules;
    private final BCryptPasswordEncoder passwords = new BCryptPasswordEncoder();

    public AuthController(UserRepository users, NotificationsRepository notifications,
                        OperationsRepository operations, ScheduleRepository schedules, CsvImportService imports) {
        this.imports = imports;
        this.users = users;
        this.notifications = notifications;
        this.operations = operations;
        this.schedules = schedules;
    }

    @PostMapping("/api/login")
    @Transactional(readOnly = true)
    public LoginResponse login(@RequestBody LoginRequest request, HttpServletRequest httpRequest) {
        if (request.login() == null || request.login().isBlank() || request.password() == null
                || request.password().isBlank()
                || request.password().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid login or password format");
        }

        User user = users.findByLogin(request.login())
                .filter(account -> passwords.matches(request.password(), account.getPassword()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));
        LoginResponse data = dashboard(user);
        HttpSession session = httpRequest.getSession();
        httpRequest.changeSessionId();
        session.setAttribute(USER_ID, user.getId());
        return data;
    }

    @GetMapping("/api/dashboard")
    @Transactional(readOnly = true)
    public LoginResponse dashboard(HttpServletRequest request) {
        return dashboard(users.findById(requireUserId(request))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED)));
    }

    @PostMapping("/api/import/{kind}")
    @Transactional
    public Object importCsv(@PathVariable String kind, @RequestParam("file") MultipartFile file,
            @RequestHeader(value = "X-Import-Preview", required = false) String confirmation,
            HttpServletRequest request) {
        User user = users.findById(requireUserId(request))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        var preview = imports.process(user, kind, file, confirmation);
        return confirmation == null ? preview : dashboard(user);
    }

    @ExceptionHandler(CsvFile.Invalid.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ImportError importError(CsvFile.Invalid exception) {
        return new ImportError(exception.getMessage(), exception.details());
    }

    public record ImportError(String message, List<String> details) {}

    @PatchMapping("/api/notifications/{id}/read")
    @Transactional
    public NotificationReadStatus updateNotificationReadStatus(@PathVariable Long id,
            @RequestBody NotificationReadRequest body, HttpServletRequest request) {
        Long userId = requireUserId(request);
        if (body.read() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Missing read status");
        }
        var notice = notifications.findForUpdate(id, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        notice.setRead(body.read());
        return new NotificationReadStatus(notice.getRead_at());
    }

    private Long requireUserId(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session == null || !(session.getAttribute(USER_ID) instanceof Long userId)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }
        return userId;
    }

    public record NotificationReadRequest(Boolean read) {}
    public record NotificationReadStatus(String readAt) {}

    @PostMapping("/api/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
    }

    private LoginResponse dashboard(User user) {
        List<Pvz> points = user.getPickupPoints().stream()
                .sorted(Comparator.comparing(Pvz::getId))
                .toList();
        var regions = new TreeMap<Long, LoginResponse.Region>();
        var home = user.getRegion();
        regions.put(home.getId(), new LoginResponse.Region(home.getId(), home.getName()));
        var pickupPoints = points.stream().map(point -> {
            var region = point.getRegion();
            regions.put(region.getId(), new LoginResponse.Region(region.getId(), region.getName()));
            return new LoginResponse.PickupPoint(point.getId(), point.getCode(), region.getId(),
                    point.getAddress(), point.getCapacity_per_hour());
        }).toList();

        var operationRows = points.isEmpty() ? List.<LoginResponse.Operation>of()
                : operations.findByPvzIn(points).stream()
                    .map(row -> new LoginResponse.Operation(row.getId(), row.getSourceId(),
                            row.getPvz().getId(), row.getTimestamp(), row.getType()))
                    .toList();
        var workDays = points.isEmpty() ? List.<LoginResponse.WorkDay>of()
                : schedules.findByPvzIn(points).stream()
                    .map(row -> new LoginResponse.WorkDay(row.getId(), row.getPvz().getId(),
                            row.getWorkDate(), row.getOpen_time(), row.getClose_time(), row.isClosed()))
                    .toList();
        var notices = notifications.findByRecipientId(user.getId()).stream()
                .map(row -> new LoginResponse.Notice(row.getId(),
                        row.getType() == null ? null : row.getType().name(),
                        row.getLevel() == null ? null : row.getLevel().name(), row.getTitle(),
                        row.getText(), row.getOccurred_at(), row.getCreated_at(), row.getRead_at(), row.getDetails()))
                .toList();
        return new LoginResponse(new LoginResponse.Profile(user.getId(), user.getLogin(), user.getName(),
                user.getLast_name(), user.getEmail(), user.getRole(), home.getId()), operationRows, notices,
                pickupPoints, workDays, List.copyOf(regions.values()));
    }
}
