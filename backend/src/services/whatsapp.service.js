export function buildWhatsAppRedirect({
  whatsappNumber,
  submissionId,
  submittedAt,
  name,
  service,
  message,
  tracking = {},
}) {
  const lines = [
    "Hi Digital Eyes! I'm looking for digital marketing services for my business. I'd like to discuss my requirements and get a customised quotation.",
    '',
    `*Your Name:* ${name}`,
    `*Service Needed:* ${service}`,
    `*Business Requirements:* ${message}`,
  ];

  const attribution = [
    ['Submission ID', submissionId],
    ['Submitted At', submittedAt],
    ['Current Page', tracking.currentUrl],
    ['Landing Page', tracking.landingUrl],
    ['Referrer', tracking.referrer],
    ['UTM Source', tracking.utmSource],
    ['UTM Medium', tracking.utmMedium],
    ['UTM Campaign', tracking.utmCampaign],
    ['UTM Term', tracking.utmTerm],
    ['UTM Content', tracking.utmContent],
  ].filter(([, value]) => Boolean(value));

  if (attribution.length > 0) {
    lines.push('', '*Lead Attribution:*');
    for (const [label, value] of attribution) {
      lines.push(`- ${label}: ${value}`);
    }
  }

  const encodedMessage = encodeURIComponent(lines.join('\n'));
  return {
    formattedMessage: lines.join('\n'),
    redirectUrl: `https://wa.me/${whatsappNumber}?text=${encodedMessage}`,
  };
}
