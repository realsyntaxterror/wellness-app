package hu.syntaxterror.backend.holiday.service;

import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.Month;
import java.util.Set;

@Service
public class HolidayService {

    public boolean isHoliday(LocalDate date) {
        return getHolidays(date.getYear()).contains(date);
    }

    public Set<LocalDate> getHolidays(int year) {
        LocalDate easterSunday = calculateEasterSunday(year);

        return Set.of(
                LocalDate.of(year, Month.JANUARY, 1),
                LocalDate.of(year, Month.MARCH, 15),
                easterSunday.minusDays(2),
                easterSunday,
                easterSunday.plusDays(1),
                LocalDate.of(year, Month.MAY, 1),
                easterSunday.plusDays(49),
                easterSunday.plusDays(50),
                LocalDate.of(year, Month.AUGUST, 20),
                LocalDate.of(year, Month.OCTOBER, 23),
                LocalDate.of(year, Month.NOVEMBER, 1),
                LocalDate.of(year, Month.DECEMBER, 25),
                LocalDate.of(year, Month.DECEMBER, 26)
        );
    }

    private LocalDate calculateEasterSunday(int year) {
        int a = year % 19;
        int b = year / 100;
        int c = year % 100;
        int d = b / 4;
        int e = b % 4;
        int f = (b + 8) / 25;
        int g = (b - f + 1) / 3;
        int h = (19 * a + b - d - g + 15) % 30;
        int i = c / 4;
        int k = c % 4;
        int l = (32 + 2 * e + 2 * i - h - k) % 7;
        int m = (a + 11 * h + 22 * l) / 451;
        int month = (h + l - 7 * m + 114) / 31;
        int day = ((h + l - 7 * m + 114) % 31) + 1;
        return LocalDate.of(year, month, day);
    }
}
