import { Donor } from '../types';

export function buildAutoBloodMessage(donor: Donor, senderName?: string): string {
  const fromText = senderName ? ` from ${senderName}` : '';
  return `Hello ${donor.fullName}, I am contacting you via BloodHub${fromText}. We urgently need ${donor.bloodGroup} blood and saw your profile listed in our verified network. Are you currently available to donate? Please let us know.`;
}

export function buildWhatsAppUrl(donor: Donor, senderName?: string): string | null {
  const raw = (donor.whatsapp || donor.phone || '').replace(/[^0-9]/g, '');
  if (!raw || raw.length < 6) return null;
  // Normalize Bangladeshi 01XXXXXXXXX numbers to 8801XXXXXXXXX if needed
  const normalized = raw.startsWith('01') && raw.length === 11 ? `88${raw}` : raw;
  const msg = buildAutoBloodMessage(donor, senderName);
  return `https://wa.me/${normalized}?text=${encodeURIComponent(msg)}`;
}

export function buildGmailComposeUrl(donor: Donor, senderName?: string): string | null {
  const email = donor.email?.trim();
  if (!email || !email.includes('@')) return null;
  const subject = `Urgent ${donor.bloodGroup} Blood Donation Request via BloodHub`;
  const body = buildAutoBloodMessage(donor, senderName);
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildMailtoUrl(donor: Donor, senderName?: string): string | null {
  const email = donor.email?.trim();
  if (!email || !email.includes('@')) return null;
  const subject = `Urgent ${donor.bloodGroup} Blood Donation Request via BloodHub`;
  const body = buildAutoBloodMessage(donor, senderName);
  return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function normalizeSocialUrl(rawLink?: string, autoMessage?: string): string | null {
  const trimmed = rawLink?.trim();
  if (!trimmed) return null;

  let url = trimmed;
  if (trimmed.startsWith('@')) {
    url = `https://t.me/${trimmed.slice(1)}`;
  } else if (!/^https?:\/\//i.test(trimmed)) {
    if (trimmed.includes('facebook.com') || trimmed.includes('fb.com') || trimmed.includes('m.me') || trimmed.includes('t.me') || trimmed.includes('instagram.com')) {
      url = `https://${trimmed}`;
    } else {
      // Assume Facebook / Messenger username if bare handle
      url = `https://m.me/${trimmed}`;
    }
  }

  // Telegram supports ?text= natively
  if (autoMessage && (url.includes('t.me/') || url.includes('telegram.me/'))) {
    const sep = url.includes('?') ? '&' : '?';
    return `${url}${sep}text=${encodeURIComponent(autoMessage)}`;
  }

  return url;
}
