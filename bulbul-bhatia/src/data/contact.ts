export const brand = {
  name: 'AstroMaya',
  by: 'Tarot & Kundli',
  siteUrl: 'https://astromaya.online',
}

// Central contact config. Leave a value empty to hide it everywhere on the site.
// Set whatsappNumber (country code, no '+', e.g. '91XXXXXXXXXX') to turn on
// WhatsApp booking, the WhatsApp buttons and the booking form.
export const contactConfig = {
  phone: '',
  email: '',
  whatsappNumber: '',
  instagram: '',
  youtube: '',
  facebook: '',
  whatsappMessage: 'Hi AstroMaya, I would like to book a Tarot reading / Kundli consultation.',
}

export const hasWhatsApp = Boolean(contactConfig.whatsappNumber)

export function whatsappLink(message?: string) {
  const text = encodeURIComponent(message ?? contactConfig.whatsappMessage)
  return `https://wa.me/${contactConfig.whatsappNumber}?text=${text}`
}
