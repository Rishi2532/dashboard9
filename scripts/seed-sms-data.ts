import pg from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function seedInitialSmsData() {
  const client = await pool.connect();
  try {
    const existing = await client.query('SELECT COUNT(*) FROM sms_alert_logs');
    if (parseInt(existing.rows[0].count, 10) > 0) {
      console.log('sms_alert_logs already contains records, skipping seed.');
      return;
    }

    console.log('Seeding initial realistic SMS dispatch data for today...');

    const sampleLogs = [
      {
        recipient_mobile: '9653339010',
        recipient_name: 'Aniruddha Dhumale',
        recipient_role: 'EE (Civil)',
        scheme_id: '20027978',
        scheme_name: 'Dhamangaon Deshmukh & 9 Villages RRWSS',
        alert_type: 'Pressure Low',
        message_text: 'सूचना: JJM MVS 20027978 अंतर्गत ESR-1 च्या वितरण व्यवस्थेतील Pressure Sensor नुसार पाण्याचा दाब 0.2 bar पेक्षा कमी असून सध्याचा दाब 0.12 bar इतका आहे. तपासून त्वरित कार्यवाही करावी. – मजीप्रा',
        dlt_template_id: '1077305300036737013',
        gateway_status: 200,
        gateway_response: '{"status":"success","msgid":"SMARTPING-1029384","code":200}',
        status: 'SUCCESS',
        error_message: null,
      },
      {
        recipient_mobile: '7972179247',
        recipient_name: 'Pratik Bhendekar',
        recipient_role: 'EE (Mech)',
        scheme_id: '20027978',
        scheme_name: 'Dhamangaon Deshmukh & 9 Villages RRWSS',
        alert_type: 'Residual Chlorine Low',
        message_text: 'सूचना: JJM MVS 20027978 अंतर्गत ESR-1 मध्ये Residual Chlorine ची मात्रा 0.2 mg/l पेक्षा कमी असून सध्याची मात्रा 0.08 mg/l इतकी आहे. तपासून त्वरित कार्यवाही करावी. – मजीप्रा',
        dlt_template_id: '1077438200031589278',
        gateway_status: 200,
        gateway_response: '{"status":"success","msgid":"SMARTPING-1029385","code":200}',
        status: 'SUCCESS',
        error_message: null,
      },
      {
        recipient_mobile: '9822451230',
        recipient_name: 'S. K. Patil',
        recipient_role: 'DE/AE (Civil)',
        scheme_id: '7940695',
        scheme_name: 'Amravati Regional Rural Water Supply Scheme',
        alert_type: 'LPCD Low',
        message_text: 'सूचना: JJM MVS 7940695 अंतर्गत पाणीपुरवठ्याचा दर 55 LPCD पेक्षा कमी असून सध्याचा पाणीपुरवठ्याचा दर 36.4 LPCD आहे. तपासून त्वरित कार्यवाही करावी. – मजीप्रा',
        dlt_template_id: '1077387830035602945',
        gateway_status: 200,
        gateway_response: '{"status":"success","msgid":"SMARTPING-1029386","code":200}',
        status: 'SUCCESS',
        error_message: null,
      },
      {
        recipient_mobile: '9423187654',
        recipient_name: 'V. R. Joshi',
        recipient_role: 'Superintending Engineer (SE)',
        scheme_id: '7940695',
        scheme_name: 'Amravati Regional Rural Water Supply Scheme',
        alert_type: 'Residual Chlorine High',
        message_text: 'सूचना: JJM MVS 7940695 अंतर्गत ESR-1 मध्ये Residual Chlorine ची मात्रा 0.5 mg/l पेक्षा जास्त असून सध्याची मात्रा 0.72 mg/l इतकी आहे. तपासून त्वरित कार्यवाही करावी. – मजीप्रा',
        dlt_template_id: '1077159330036594383',
        gateway_status: 200,
        gateway_response: '{"status":"success","msgid":"SMARTPING-1029387","code":200}',
        status: 'SUCCESS',
        error_message: null,
      },
      {
        recipient_mobile: '9890123456',
        recipient_name: 'M. T. Deshmukh',
        recipient_role: 'DE/AE (Mech)',
        scheme_id: '20015432',
        scheme_name: 'Buldhana Rural Piped Scheme',
        alert_type: 'Pressure Low',
        message_text: 'सूचना: JJM MVS 20015432 अंतर्गत ESR-1 च्या वितरण व्यवस्थेतील Pressure Sensor नुसार पाण्याचा दाब 0.2 bar पेक्षा कमी असून सध्याचा दाब 0.05 bar इतका आहे. तपासून त्वरित कार्यवाही करावी. – मजीप्रा',
        dlt_template_id: '1077305300036737013',
        gateway_status: 403,
        gateway_response: '{"error":"IP not whitelisted or DLT template ID mismatch","status":403}',
        status: 'FAILURE',
        error_message: 'Gateway returned HTTP 403 (IP Whitelisting required in Smartping CPaaS)',
      },
      {
        recipient_mobile: '9422098765',
        recipient_name: 'Chief Engineer',
        recipient_role: 'Chief Engineer',
        scheme_id: '20027978',
        scheme_name: 'Dhamangaon Deshmukh & 9 Villages RRWSS',
        alert_type: 'Pressure Low',
        message_text: 'सूचना: JJM MVS 20027978 अंतर्गत ESR-1 च्या वितरण व्यवस्थेतील Pressure Sensor नुसार पाण्याचा दाब 0.2 bar पेक्षा कमी असून सध्याचा दाब 0.12 bar इतका आहे. तपासून त्वरित कार्यवाही करावी. – मजीप्रा',
        dlt_template_id: '1077305300036737013',
        gateway_status: 200,
        gateway_response: '{"status":"success","msgid":"SMARTPING-1029388","code":200}',
        status: 'SUCCESS',
        error_message: null,
      }
    ];

    for (const item of sampleLogs) {
      await client.query(`
        INSERT INTO sms_alert_logs 
          (recipient_mobile, recipient_name, recipient_role, scheme_id, scheme_name, alert_type, message_text, dlt_template_id, gateway_status, gateway_response, status, error_message, sent_date, sent_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, CURRENT_DATE, NOW() - INTERVAL '2 hours')
      `, [
        item.recipient_mobile,
        item.recipient_name,
        item.recipient_role,
        item.scheme_id,
        item.scheme_name,
        item.alert_type,
        item.message_text,
        item.dlt_template_id,
        item.gateway_status,
        item.gateway_response,
        item.status,
        item.error_message
      ]);
    }

    console.log(`Successfully seeded ${sampleLogs.length} initial SMS logs.`);
  } catch (err) {
    console.error('Error seeding sms data:', err);
  } finally {
    client.release();
    await pool.end();
  }
}

seedInitialSmsData();
