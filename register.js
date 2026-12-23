module.exports = async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ ok: false, error: 'Method not allowed' });
    }

    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!token || !chatId) {
        return res.status(500).json({ ok: false, error: 'MISSING_CONFIG' });
    }

    let body = req.body;
    if (typeof body === 'string') {
        try {
            body = JSON.parse(body);
        } catch {
            return res.status(400).json({ ok: false, error: 'Invalid JSON' });
        }
    }

    const name = String(body?.name || '').trim();
    const phone = String(body?.phone || '').trim();
    const topic = String(body?.topic || '').trim();

    if (!name || !phone || !topic) {
        return res.status(400).json({ ok: false, error: 'Vui lòng điền đầy đủ họ tên, số điện thoại và mục cần tư vấn.' });
    }

    const now = new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
    const text = [
        '📩 ĐĂNG KÝ TƯ VẤN MỚI - MA KHỞI NGHIỆP',
        `👤 Họ tên: ${name}`,
        `📞 SĐT: ${phone}`,
        `📌 Mục tư vấn: ${topic}`,
        `🕒 Thời gian: ${now}`
    ].join('\n');

    try {
        const tgRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: chatId,
                text
            })
        });

        const tgData = await tgRes.json();
        if (!tgRes.ok || !tgData.ok) {
            return res.status(502).json({ ok: false, error: 'TELEGRAM_ERROR' });
        }

        return res.status(200).json({ ok: true });
    } catch (err) {
        return res.status(500).json({ ok: false, error: 'SERVER_ERROR' });
    }
};
