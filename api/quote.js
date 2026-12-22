import nodemailer from 'nodemailer';
import Busboy from 'busboy';

export const config = {
  api: {
    bodyParser: false,
  },
};

const MAX_FILE_SIZE = Math.floor(4.5 * 1024 * 1024); // 4.5 MB

function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;

    req.on('data', (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_FILE_SIZE) {
        reject(Object.assign(new Error('Payload too large'), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        const fields = raw ? JSON.parse(raw) : {};
        resolve({ fields, file: null });
      } catch {
        reject(Object.assign(new Error('Invalid JSON payload'), { statusCode: 400 }));
      }
    });

    req.on('error', (err) => reject(err));
  });
}

function parseMultipartBody(req) {
  return new Promise((resolve, reject) => {
    const fields = {};
    let uploadedFile = null;
    let fileTooLarge = false;

    const busboy = Busboy({
      headers: req.headers,
      limits: {
        fileSize: MAX_FILE_SIZE,
        files: 1,
        fields: 30,
      },
    });

    busboy.on('field', (name, value) => {
      fields[name] = value;
    });

    busboy.on('file', (fieldname, file, info) => {
      const { filename, mimeType } = info || {};
      if (!filename) {
        file.resume();
        return;
      }

      const chunks = [];
      file.on('data', (chunk) => {
        chunks.push(chunk);
      });

      file.on('limit', () => {
        fileTooLarge = true;
        chunks.length = 0;
        file.resume();
      });

      file.on('end', () => {
        if (!fileTooLarge && chunks.length > 0) {
          uploadedFile = {
            fieldname,
            filename,
            contentType: mimeType || 'application/octet-stream',
            content: Buffer.concat(chunks),
          };
        }
      });
    });

    busboy.on('filesLimit', () => {
      // Only 1 attachment is accepted; extra files are ignored by busboy
    });

    busboy.on('error', (err) => {
      reject(Object.assign(new Error(err.message || 'Malformed multipart form data'), { statusCode: 400 }));
    });

    busboy.on('finish', () => {
      if (fileTooLarge) {
        reject(
          Object.assign(
            new Error('Uploaded file exceeds the 4.5MB limit. Please paste a Google Drive or Dropbox link instead.'),
            { statusCode: 413 }
          )
        );
        return;
      }
      resolve({ fields, file: uploadedFile });
    });

    req.pipe(busboy);
  });
}

function normalizeFields(raw) {
  const pick = (...keys) => {
    for (const k of keys) {
      if (raw[k] !== undefined && raw[k] !== null && String(raw[k]).trim() !== '') {
        return String(raw[k]).trim();
      }
    }
    return '';
  };

  return {
    name: pick('name', 'fullName', 'Name', 'full_name'),
    phone: pick('phone', 'phoneNumber', 'Phone', 'Phone Number', 'number', 'tel'),
    company: pick('company', 'Company', 'companyName'),
    email: pick('email', 'Work Email', 'workEmail'),
    region: pick('state', 'region', 'location', 'Project State', 'projectState'),
    scope: pick('scope', 'Trade Scope', 'tradeScope'),
    notes: pick('notes', 'Notes or Plan Link', 'projectNotes'),
  };
}

export default async function handler(req, res) {
  setCorsHeaders(res);

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      message: 'Method not allowed. Use POST.',
    });
  }

  const smtpPass = process.env.SMTP_PASS;
  if (!smtpPass) {
    return res.status(500).json({
      success: false,
      message: 'Server email configuration is missing (SMTP_PASS).',
    });
  }

  try {
    const contentType = (req.headers['content-type'] || '').toLowerCase();
    let parsed;

    if (contentType.includes('multipart/form-data')) {
      parsed = await parseMultipartBody(req);
    } else if (contentType.includes('application/json')) {
      parsed = await parseJsonBody(req);
    } else {
      return res.status(400).json({
        success: false,
        message: 'Unsupported Content-Type. Expected multipart/form-data or application/json.',
      });
    }

    const data = normalizeFields(parsed.fields);
    const missing = [];
    if (!data.name) missing.push('name');
    if (!data.email) missing.push('email');

    if (missing.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing required field(s): ${missing.join(', ')}.`,
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
    const smtpPort = Number(process.env.SMTP_PORT || 465);
    const smtpUser = process.env.SMTP_USER || 'basimoutreach@gmail.com';
    const toEmail = process.env.TO_EMAIL || 'basimoutreach@gmail.com';

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    const rows = [
      ['Full Name', data.name],
      ['Email', data.email],
      ['Phone Number', data.phone || 'Not Provided'],
      ...(data.company ? [['Company', data.company]] : []),
      ...(data.region ? [['Project State / Region', data.region]] : []),
      ...(data.scope ? [['Trade / Scope', data.scope]] : []),
      ...(data.notes ? [['Notes / Plan Link', data.notes]] : []),
      ...(parsed.file
        ? [
            [
              'Attachment',
              `${parsed.file.filename} (${(parsed.file.content.length / 1024).toFixed(1)} KB)`,
            ],
          ]
        : []),
    ];

    const htmlRows = rows
      .map(
        ([label, val]) => `
        <tr>
          <td style="padding:10px 14px;border:1px solid #e2e8f0;background:#f8fafc;font-weight:700;color:#0b1a30;width:210px;vertical-align:top;">${escapeHtml(label)}</td>
          <td style="padding:10px 14px;border:1px solid #e2e8f0;color:#1e293b;vertical-align:top;">${escapeHtml(val).replace(/\n/g, '<br />')}</td>
        </tr>`
      )
      .join('');

    const html = `
      <div style="font-family:Arial,Helvetica,sans-serif;max-width:680px;margin:0 auto;color:#1e293b;">
        <div style="background:#0b1a30;color:#ffffff;padding:18px 22px;border-radius:8px 8px 0 0;">
          <h2 style="margin:0;font-size:18px;">New Plan &amp; Quote Request — US Estimates Pro</h2>
        </div>
        <div style="padding:20px;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 8px 8px;background:#ffffff;">
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <tbody>
              ${htmlRows}
            </tbody>
          </table>
          <p style="margin-top:16px;font-size:12px;color:#64748b;">
            Sent via usestimatespro.com quote request. Reply directly to reach ${escapeHtml(data.name)}${data.phone ? ` or call ${escapeHtml(data.phone)}` : ''}.
          </p>
        </div>
      </div>
    `;

    const text = [
      'New Quote Request — US Estimates Pro',
      '======================================',
      ...rows.map(([label, val]) => `${label}: ${val}`),
    ].join('\n');

    const mailOptions = {
      from: `"US Estimates Pro" <${smtpUser}>`,
      to: toEmail,
      replyTo: data.email,
      subject: `New Quote Request: ${data.name}`,
      text,
      html,
    };

    if (parsed.file) {
      mailOptions.attachments = [
        {
          filename: parsed.file.filename,
          content: parsed.file.content,
          contentType: parsed.file.contentType,
        },
      ];
    }

    await transporter.sendMail(mailOptions);

    return res.status(200).json({
      success: true,
      message: 'Quote request sent successfully.',
    });
  } catch (err) {
    const status = err.statusCode || 500;
    console.error('Quote API error:', err);
    return res.status(status).json({
      success: false,
      message:
        status < 500
          ? err.message
          : 'Unable to send quote request right now. Please email basimoutreach@gmail.com directly.',
    });
  }
}
