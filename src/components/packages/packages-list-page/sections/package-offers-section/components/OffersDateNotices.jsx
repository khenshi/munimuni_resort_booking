export default function OffersDateNotices({
  requiresStayDates,
  checkInDate,
  isPastOrTodaySelected,
  activeTab,
  allAvailableCount,
  overnightAvailableCount,
  daytourAvailableCount,
  cottagesAvailableCount,
}) {
  const noticeClass = 'my-1.5 mb-3.5 text-[13px] text-ink/70'

  return (
    <>
      {requiresStayDates && !checkInDate ? (
        <p className={noticeClass}>
          All offers are shown. Pick a check-in date to prioritize available options.
        </p>
      ) : null}

      {requiresStayDates && isPastOrTodaySelected ? (
        <p className={noticeClass}>Check-in date must be a future date (starting tomorrow).</p>
      ) : null}

      {requiresStayDates && checkInDate && activeTab === 'all' && allAvailableCount === 0 ? (
        <p className={noticeClass}>
          No packages are available for the selected date. Unavailable packages are listed below.
        </p>
      ) : null}

      {requiresStayDates &&
      checkInDate &&
      activeTab === 'overnight' &&
      overnightAvailableCount === 0 ? (
        <p className={noticeClass}>
          No overnight offers are available for the selected date. Unavailable offers are listed
          below.
        </p>
      ) : null}

      {requiresStayDates &&
      checkInDate &&
      activeTab === 'daytour' &&
      daytourAvailableCount === 0 ? (
        <p className={noticeClass}>
          No day tour offers are available for the selected date. Unavailable offers are listed
          below.
        </p>
      ) : null}

      {requiresStayDates &&
      checkInDate &&
      activeTab === 'daytour' &&
      cottagesAvailableCount === 0 ? (
        <p className={noticeClass}>
          No cottages are available for the selected date. Unavailable cottages are listed below.
        </p>
      ) : null}
    </>
  )
}
