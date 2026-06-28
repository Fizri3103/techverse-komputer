import { CartItem } from '../types';
import { formatCurrency } from './formatCurrency';

interface GenerateLinkParams {
  orderId: string;
  userName: string;
  items: CartItem[];
  totalAmount: number;
  phoneContact?: string; // Optional custom contact phone
}

/**
 * Generates a WhatsApp API redirection URL with formatted checkout message
 */
export function generateWhatsAppLink({
  orderId,
  userName,
  items,
  totalAmount,
  phoneContact = '6287882896515' // Default dummy store WhatsApp number (Indonesia country code prefix)
}: GenerateLinkParams): string {
  
  const itemsList = items
    .map((item, index) => {
      const subtotal = item.Price * item.quantity;
      return `${index + 1}. ${item.quantity}x ${item.Name} - ${formatCurrency(subtotal)}`;
    })
    .join('\n');

  const textMessage = `Halo TechVerse Komputer,
Saya ingin mengonfirmasi pesanan saya:
*Order ID:* ${orderId}
*Nama:* ${userName}

*Detail Pesanan:*
${itemsList}

*Total Pembayaran:* ${formatCurrency(totalAmount)}
Mohon info rekening pembayarannya. Terima kasih!`;

  const encodedText = encodeURIComponent(textMessage);
  return `https://wa.me/${phoneContact}?text=${encodedText}`;
}
