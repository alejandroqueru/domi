const SECONDS_PER_DAY: u64 = 86_400;
const DAYS_FROM_YEAR_ZERO_TO_1970: u64 = 719_468;
const MONTHS_PER_YEAR: u32 = 12;
const YEAR_MONTH_BASE: u32 = 100;

pub fn year_and_month(year_month: u32) -> (u32, u32) {
    (year_month / YEAR_MONTH_BASE, year_month % YEAR_MONTH_BASE)
}

pub fn is_valid_month(year_month: u32) -> bool {
    let (_, month) = year_and_month(year_month);

    (1..=MONTHS_PER_YEAR).contains(&month)
}

pub fn months_between(first: u32, last: u32) -> u32 {
    let (first_year, first_month) = year_and_month(first);
    let (last_year, last_month) = year_and_month(last);

    (last_year * MONTHS_PER_YEAR + last_month) - (first_year * MONTHS_PER_YEAR + first_month) + 1
}

fn is_leap_year(year: u32) -> bool {
    (year.is_multiple_of(4) && !year.is_multiple_of(100)) || year.is_multiple_of(400)
}

fn days_in_month(year: u32, month: u32) -> u32 {
    match month {
        2 if is_leap_year(year) => 29,
        2 => 28,
        4 | 6 | 9 | 11 => 30,
        _ => 31,
    }
}

pub fn due_day(year: u32, month: u32, payment_day: u32) -> u32 {
    payment_day.min(days_in_month(year, month))
}

pub fn day_start(year: u32, month: u32, day: u32) -> u64 {
    let year = u64::from(if month <= 2 { year - 1 } else { year });
    let month = u64::from(month);

    let era = year / 400;
    let year_of_era = year - era * 400;
    let day_of_year = (153 * ((month + 9) % 12) + 2) / 5 + u64::from(day) - 1;
    let day_of_era = year_of_era * 365 + year_of_era / 4 - year_of_era / 100 + day_of_year;

    (era * 146_097 + day_of_era - DAYS_FROM_YEAR_ZERO_TO_1970) * SECONDS_PER_DAY
}

pub fn days(count: u32) -> u64 {
    u64::from(count) * SECONDS_PER_DAY
}
