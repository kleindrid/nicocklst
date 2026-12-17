export function resolveMessageDateLabel(
  msg: { time?: string; dateLabel?: string },
  _currentChapter?: number
): string {
  const explicit = msg.dateLabel?.trim();
  if (explicit) {
    if (explicit.toLowerCase() === 'today') {
      return 'Today';
    }
    return explicit;
  }
  return 'Today';
}
