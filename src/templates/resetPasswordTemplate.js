const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const resetPasswordTemplate = ({ name, resetUrl }) => {
  const safeName = escapeHtml(name);
  const safeUrl = escapeHtml(resetUrl);
  return `
<!DOCTYPE html>
<html>

<head>
<meta charset="UTF-8" />
<title>Reset Password</title>
</head>

<body style="margin:0;padding:0;background:#f5f7fb;font-family:Arial,sans-serif;">

<table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 0;">
<tr>
<td align="center">

<table width="600" cellpadding="0" cellspacing="0"
style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 10px 25px rgba(0,0,0,.08);">

<tr>
<td style="background:#4f46e5;padding:25px;text-align:center;">

<h1 style="color:#fff;margin:0;">
🧠 MindAI
</h1>

<p style="color:#dbeafe;margin-top:8px;">
AI Mental Health Consultation Platform
</p>

</td>
</tr>

<tr>

<td style="padding:40px;">

<h2 style="margin-top:0;color:#111827;">
Reset Your Password
</h2>

<p style="color:#4b5563;font-size:16px;">
Hi <strong>${safeName}</strong>,
</p>

<p style="color:#4b5563;line-height:1.8;">
We received a request to reset your password.
Click the button below to create a new password.
</p>

<div style="text-align:center;margin:35px 0;">

<a
href="${safeUrl}"
style="
background:#4f46e5;
color:white;
padding:15px 35px;
text-decoration:none;
border-radius:8px;
display:inline-block;
font-weight:bold;
font-size:16px;
">
Reset Password
</a>

</div>

<p style="color:#6b7280;font-size:14px;">
This link will expire in
<strong>15 minutes</strong>.
</p>

<p style="color:#6b7280;font-size:14px;">
If you didn't request this password reset,
you can safely ignore this email.
</p>

<hr style="margin:30px 0;border:none;border-top:1px solid #e5e7eb;" />

<p style="font-size:12px;color:#9ca3af;">
If the button doesn't work,
copy and paste the following URL into your browser:
</p>

<p style="font-size:12px;color:#2563eb;word-break:break-all;">
${safeUrl}
</p>

</td>

</tr>

<tr>

<td
style="
background:#f9fafb;
padding:20px;
text-align:center;
font-size:12px;
color:#9ca3af;
">

© ${new Date().getFullYear()} MindAI

</td>

</tr>

</table>

</td>

</tr>

</table>

</body>

</html>
`;
};

module.exports = resetPasswordTemplate;