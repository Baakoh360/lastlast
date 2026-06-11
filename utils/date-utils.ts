export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  
  // Format: Month Day, Year
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const formatTime = (dateString: string): string => {
  const date = new Date(dateString);
  
  // Format: Hour:Minute AM/PM
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};

export const formatDateTime = (dateString: string): string => {
  const date = new Date(dateString);
  
  // Format: Month Day, Year at Hour:Minute AM/PM
  return `${formatDate(dateString)} at ${formatTime(dateString)}`;
};

export const isToday = (dateString: string): boolean => {
  const date = new Date(dateString);
  const today = new Date();
  
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
};

export const isYesterday = (dateString: string): boolean => {
  const date = new Date(dateString);
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  
  return (
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear()
  );
};

export const getRelativeTime = (dateString: string): string => {
  if (isToday(dateString)) {
    return `Today, ${formatTime(dateString)}`;
  } else if (isYesterday(dateString)) {
    return `Yesterday, ${formatTime(dateString)}`;
  } else {
    return formatDateTime(dateString);
  }
};