import { NextResponse } from 'next/server';
import { google } from 'googleapis';

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const { name, branch, quantity } = data;

    // Lấy thời gian hiện tại đến từng giây
    const now = new Date();
    const timestamp = now.toLocaleString('vi-VN', {
      timeZone: 'Asia/Ho_Chi_Minh',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    // Khởi tạo Google Auth bằng thông tin từ biến môi trường
    const auth = new google.auth.GoogleAuth({
      credentials: {
        client_email: process.env.GOOGLE_CLIENT_EMAIL,
        // Cần replace ký tự \n dạng text thành dấu xuống dòng thật để private_key bằng PEM hoạt động
        private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      },
      scopes: [
        'https://www.googleapis.com/auth/drive',
        'https://www.googleapis.com/auth/drive.file',
        'https://www.googleapis.com/auth/spreadsheets',
      ],
    });

    const sheets = google.sheets({
      auth,
      version: 'v4',
    });

    // Gọi API để append data mới vào Google Sheet
    await sheets.spreadsheets.values.append({
      spreadsheetId: process.env.GOOGLE_SHEET_ID,
      range: 'Sheet1!A:D', // Sửa 'Sheet1' thành tên tab sheet tương ứng của bạn nếu khác (ví dụ: 'Trang tính 1')
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [
          [timestamp, name, branch, quantity]
        ],
      },
    });

    return NextResponse.json({ success: true, message: 'Đã lưu thông tin vào Google Sheets thành công!' });
  } catch (error) {
    console.error('Lỗi khi lưu dữ liệu vào Google Sheets:', error);
    return NextResponse.json({ success: false, message: 'Đã xảy ra lỗi hệ thống khi lưu thông tin.' }, { status: 500 });
  }
}
