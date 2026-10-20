package hu.syntaxterror.backend.settings.repository;

import hu.syntaxterror.backend.settings.model.domain.BookingSettingsEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookingSettingsRepository extends JpaRepository<BookingSettingsEntity, Long> {
}
