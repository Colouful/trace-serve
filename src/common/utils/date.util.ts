export function getCompareDate(
  type: 'prev' | 'next',
  startDate: Date,
  endDate: Date,
): { startDate: Date; endDate: Date } {
  const diff = endDate.getTime() - startDate.getTime();

  if (type === 'prev') {
    return {
      startDate: new Date(startDate.getTime() - diff),
      endDate: new Date(startDate.getTime() - 1),
    };
  } else {
    return {
      startDate: new Date(endDate.getTime() + 1),
      endDate: new Date(endDate.getTime() + diff),
    };
  }
}

