package com.winthebid.service;

import com.winthebid.entity.Auction;
import com.winthebid.entity.Notification;
import com.winthebid.entity.NotificationType;
import com.winthebid.entity.UserAccount;
import com.winthebid.repository.NotificationRepository;
import com.winthebid.util.Text;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;

    @Transactional
    public Notification notifyUser(
            UserAccount user,
            String title,
            String message,
            NotificationType type,
            Auction auction
    ) {
        Notification notification = new Notification();
        notification.setUser(user);
        notification.setTitle(Text.limit(title, 160));
        notification.setMessage(Text.limit(message, 1000));
        notification.setType(type);
        notification.setRead(false);
        notification.setRelatedAuction(auction);
        return notificationRepository.save(notification);
    }
}
