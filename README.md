# dsh-turn-inject

Plugin DeepSeek Harness: chèn context vào trước mỗi turn và trước mỗi lượt gọi model (step), có UI cấu hình trong **Plugins**. Bỏ trống = không chèn gì.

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
| `stepText` — Inject trước mỗi step | mọi step, kể cả step 1 (sau `turnText`) |

Giá trị được trim; rỗng hoặc toàn khoảng trắng = tắt (field bị `unset`, không ghi gì vào history). Sửa xong bấm **Lưu**: áp dụng ngay cho lượt gọi kế tiếp, không cần restart.

Mỗi lần chèn là một `user/message` thật trong transcript, mang `source.kind = 'plugin:turn-inject'` (Session format v4 không nhận wrapper `{ kind: 'plugin', plugin }`) — nên nhìn lại được nhưng vẫn phân biệt với tin nhắn của bạn.

## Cấu hình tay (không cần UI)

`profiles/<profile>/cordis.patch.yml`:

```yaml
- id: turn-inject
  config:
    turnText: "Nhắc: trả lời tiếng Việt."
    stepText: "Nhắc: chưa xong thì gọi tool, đừng kết luận."
```

## Giới hạn

- Mỗi step chèn thêm một message vào history → context phình theo số step. Step text nên ngắn.
- Áp dụng cho **mọi agent**, kể cả subagent.
- Chỉ chèn khi downstream cho step đi tiếp (`kind: 'enter'`) và turn chưa bị abort.

## Phát triển

```powershell
node test/inject.test.mjs
```

Cài bản local đang sửa: copy thư mục này vào `<profile>/local-plugins/dsh-turn-inject` rồi `dsh plugin --profile <profile> add link:<đường dẫn tuyệt đối>` — plugin **phải** nằm trong cây profile, đặt ngoài thì `@deepseek-ai/schemastery` của host không resolve được.
