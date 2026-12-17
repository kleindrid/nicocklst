import { WhatsAppChat } from '../types/phone';

export type ChatOnlineStatus = 'Online' | 'Offline';

export function isChatPeerResponding(
  chat: Pick<WhatsAppChat, 'isTyping' | 'script' | 'scriptIndex'>
): boolean {
  if (chat.isTyping) return true;
  const script = chat.script;
  if (!script || script.length === 0) return false;
  const index = chat.scriptIndex ?? 0;
  if (index >= script.length) return false;
  return script.slice(index).some((step) => step.sender === 'them');
}

export function getChatOnlineStatus(
  chat: Pick<WhatsAppChat, 'isTyping' | 'script' | 'scriptIndex'>
): ChatOnlineStatus {
  return isChatPeerResponding(chat) ? 'Online' : 'Offline';
}
