# ことば — Ôn tiếng Nhật

Web tĩnh, không cần cài đặt hay tài khoản. Mở `index.html` để học trên máy; GitHub Pages có thể xuất bản trực tiếp từ nhánh `main`.

## Phạm vi

- Kanji: Soumatome N3, tuần 1–5 (khoảng 274 mục theo tiến độ của người học).
- Đọc hiểu: Shinkanzen N3, đến bài 45; các đoạn luyện tập trên web được tự biên soạn.
- Từ vựng: Mimi kara Oboeru N3, 550 từ đầu; bổ sung 261 mục OCR đã đối chiếu cách đọc bằng JMdict.
- Ngữ pháp: Mimi kara Oboeru N3, cấu trúc 1–54.
- Doriru: sáu bài đầu theo tiến độ được cung cấp; dùng làm mốc tham khảo cho dạng luyện tập cơ bản.

Câu hỏi và đoạn đọc trên web được viết mới, không chép lại bài tập trong sách. Đề tổng hợp kéo dài 45 phút, chọn 10 câu mỗi phần và cố gắng cân bằng nhiều dạng trong mỗi lượt. Các dạng gồm đọc/viết kanji; từ vựng theo ngữ cảnh, đồng nghĩa và cách dùng; chọn mẫu ngữ pháp, sắp xếp câu kiểu vị trí ★, ngữ pháp đoạn văn; đọc ngắn/vừa/dài và tìm thông tin. Luyện riêng có giải thích ngay sau khi chọn; đề tổng hợp hiện đáp án sau khi nộp. Có thể ôn lại câu sai, xem điểm theo từng phần và lưu tiến độ trên trình duyệt hiện tại.

Kanji có thể luyện riêng theo tuần; mỗi lượt chọn ngẫu nhiên 10 câu trong tuần đó. Câu đã gặp giảm trọng số chọn qua các mức 100%, 60%, 30%, 0%; khi số câu còn khả dụng không đủ cho lượt 10 câu, vòng câu hỏi của phần đó được làm mới để tiếp tục đủ đề và tránh lặp trong cùng lượt. Lịch sử mức gặp lưu trong localStorage trên trình duyệt này.

Sổ tay tra cứu có tìm kiếm Kanji, từ vựng và ngữ pháp. Hiện sổ tay nhập 274 mục Kanji từ tuần 1–5, từ vựng từ ngân hàng câu hỏi cùng 261 mục OCR bổ sung đã đối chiếu cách đọc bằng JMdict, và 54 cấu trúc ngữ pháp. Bộ từ vựng bổ sung được công khai cùng website. Mục Kanji đã được nhập theo đúng mốc 274 từ bạn đã học. Câu hỏi Kanji cũ không gắn tuần vẫn được giữ để tương thích với tiến độ câu sai đã lưu, nhưng đề mới và luyện theo tuần chỉ dùng ngân hàng Kanji có tuần rõ ràng.

Không bao gồm nghe vì thư mục chưa có tệp audio. Các mốc sách giới hạn nội dung; mọi đoạn đọc và câu hỏi trên web được biên soạn mới.

## Xuất bản

Workflow trong `.github/workflows/deploy.yml` tự triển khai khi có commit lên `main`. Trong repo GitHub, đặt **Settings → Pages → Build and deployment → Source** thành **GitHub Actions**. Không tải PDF sách lên repo.
