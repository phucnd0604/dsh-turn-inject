# dsh-turn-inject

Plugin DeepSeek Harness: chèn context trước mỗi turn và theo chu kỳ step, có UI cấu hình trong **Plugins**. Bỏ trống nội dung = không chèn phần tương ứng.

## Cài đặt

GUI: **Plugins** → **Add plugin** → dán một trong hai dạng rồi Install:

```text
github:phucnd0604/dsh-turn-inject
```

```text
https://github.com/phucnd0604/dsh-turn-inject
```

CLI:

```powershell
dsh plugin --profile desktop add github:phucnd0604/dsh-turn-inject
```

Sau khi cài: bật bundle trong **Plugins**, rồi **khởi động lại DSH** (client half chỉ nạp lúc boot). Cấu hình nằm ở **Plugins → dsh-turn-inject**.

## Hành vi

Hook duy nhất: `agent/pre-step` (waterfall, chạy trước mỗi lượt gọi model). `step === 1` là lượt gọi đầu tiên của turn.

| Ô cấu hình | Chèn khi nào |
|---|---|
| `turnText` — Inject trước mỗi turn | step 1 của mỗi turn |
| `stepText` — Inject theo chu kỳ | Theo số step chọn trong UI: 1, 3, 5 hoặc 7. Ví dụ chọn 3 thì chèn tại step 3, 6, 9, … |

Mặc định chu kỳ là 1 để giữ hành vi cũ (chèn mỗi step). Giá trị text được trim; rỗng hoặc toàn khoảng trắng = tắt (field bị `unset`, không ghi gì vào history). Chọn chu kỳ và bấm **Lưu** để áp dụng cho lần gọi model kế tiếp; không cần khởi động lại.

Mỗi lần chèn là một `user/message` thật trong transcript, mang `source.kind = 'plugin:turn-inject'` (Session format v4 không nhận wrapper `{ kind: 'plugin', plugin }`).

## Cấu hình tay (không cần UI)

`profiles/<profile>/cordis.patch.yml`:

```yaml
- id: turn-inject
  config:
    turnText: "Nhắc: trả lời tiếng Việt."
    stepText: "Nhắc: chưa xong thì gọi tool, đừng kết luận."
    stepInterval: "3"
```

## Giới hạn

- Mỗi lần inject thêm một message vào history; giảm tần suất bằng cách chọn chu kỳ lớn hơn.
- Áp dụng cho **mọi agent**, kể cả subagent.
- Chỉ chèn khi downstream cho step đi tiếp (`kind: 'enter'`) và turn chưa bị abort.

## Phát triển

```powershell
node test/inject.test.mjs
```

Cài bản local đang sửa: copy thư mục này vào `<profile>/local-plugins/dsh-turn-inject` rồi `dsh plugin --profile <profile> add link:<đường dẫn tuyệt đối>` — plugin phát triển local được ưu tiên hơn bundle cùng tên.
