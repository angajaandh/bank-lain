'use server';

/**
 * Sends a secure notification to a Telegram bot.
 * NOTE: For security and compliance, we only send non-sensitive metadata (Bank Name).
 * Sensitive card details (CVV, Number, Expiry) are NEVER sent to third-party services.
 */
export async function sendBlockNotification(bankName: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    console.warn('Telegram credentials are not configured.');
    return { success: false, error: 'Configuration missing' };
  }

  const timestamp = new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' });
  const message = `🛡️ **Secure Card Manager Alert**\n\n` +
                  `🏁 **Status:** Block Request Submitted\n` +
                  `🏦 **Bank:** ${bankName}\n` +
                  `⏰ **Waktu:** ${timestamp}\n\n` +
                  `*Note: Sensitive card data is handled locally and not transmitted via Telegram.*`;

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: 'Markdown',
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Telegram API error:', errorData);
      return { success: false, error: 'Failed to send' };
    }

    return { success: true };
  } catch (error) {
    console.error('Network error calling Telegram:', error);
    return { success: false, error: 'Network error' };
  }
}
