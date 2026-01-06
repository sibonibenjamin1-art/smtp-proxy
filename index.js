/**
 * SMTP Proxy Server for Microsoft 365
 * Receives HTTP requests and sends emails via SMTP using OAuth2
 * Deployed on Railway to bypass Supabase Edge Functions SMTP port restrictions
 */

const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/', (req, res) => {
    res.json({ status: 'ok', service: 'smtp-proxy' });
});

app.get('/health', (req, res) => {
    res.json({ status: 'healthy' });
});

// Send email via Microsoft 365 SMTP with OAuth2
app.post('/send', async (req, res) => {
    try {
        const { accessToken, fromEmail, to, subject, htmlContent, apiKey } = req.body;

        // Validate API key for security
        if (apiKey !== process.env.API_KEY) {
            return res.status(401).json({ success: false, error: 'Unauthorized' });
        }

        // Validate required fields
        if (!accessToken || !fromEmail || !to || !subject || !htmlContent) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields: accessToken, fromEmail, to, subject, htmlContent'
            });
        }

        console.log(`[smtp-proxy] Sending email from ${fromEmail} to ${to}`);

        // Create XOAUTH2 token for Microsoft 365 SMTP
        const xoauth2Token = Buffer.from(
            `user=${fromEmail}\x01auth=Bearer ${accessToken}\x01\x01`
        ).toString('base64');

        // Create transporter with OAuth2
        const transporter = nodemailer.createTransport({
            host: 'smtp.office365.com',
            port: 587,
            secure: false, // STARTTLS
            auth: {
                type: 'OAuth2',
                user: fromEmail,
                accessToken: accessToken,
            },
            tls: {
                ciphers: 'SSLv3',
                rejectUnauthorized: false
            }
        });

        // Send the email
        const info = await transporter.sendMail({
            from: fromEmail,
            to: to,
            subject: subject,
            html: htmlContent,
        });

        console.log(`[smtp-proxy] ✅ Email sent successfully: ${info.messageId}`);

        res.json({
            success: true,
            messageId: info.messageId
        });

    } catch (error) {
        console.error('[smtp-proxy] ❌ Error sending email:', error);

        // Check if it's an auth error
        const errorMessage = error.message || String(error);
        const requiresReconnect = errorMessage.includes('535') ||
            errorMessage.includes('authentication') ||
            errorMessage.includes('AUTH');

        res.status(500).json({
            success: false,
            error: errorMessage,
            requiresReconnect: requiresReconnect
        });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`[smtp-proxy] Server running on port ${PORT}`);
});
