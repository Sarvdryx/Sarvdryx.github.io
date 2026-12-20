# Hướng dẫn host lên GitHub Pages

Làm một lần. Sau đó mỗi lần push cv-notes, web tự cập nhật.

## 1. Đưa web lên GitHub

1. Vào https://github.com/new, đặt tên repo đúng là `Sarvdryx.github.io`, chọn **Public**, **không** tick "Add a README". Bấm *Create repository*.
2. Mở terminal (Git Bash hoặc PowerShell) trong `C:\work\Sarvdryx.github.io`:

   ```
   del site.tgz            # file tạm, PowerShell: Remove-Item site.tgz
   git init -b main
   git add .
   git commit -m "Initial site"
   git remote add origin https://github.com/Sarvdryx/Sarvdryx.github.io.git
   git push -u origin main
   ```

3. Trên GitHub, vào repo `Sarvdryx.github.io` → **Settings** → **Pages** → mục *Build and deployment*, *Source* chọn **GitHub Actions**.
4. Vào tab **Actions**. Nếu lần chạy "Deploy to GitHub Pages" đầu tiên bị đỏ (do Pages chưa bật lúc push), bấm vào nó → **Re-run all jobs**.
5. Khoảng 1–2 phút sau, web chạy ở https://sarvdryx.github.io (bản tiếng Việt: https://sarvdryx.github.io/vi/).

## 2. Cho cv-notes tự cập nhật web

cv-notes là repo private, nên nó cần một token để được ghi vào repo web.

1. Tạo token: GitHub → ảnh đại diện → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
   - *Token name*: `cv-notes sync`
   - *Expiration*: tối đa bạn muốn (ví dụ 1 năm; hết hạn thì tạo lại và thay secret ở bước 2)
   - *Repository access*: **Only select repositories** → chọn `Sarvdryx.github.io`
   - *Permissions* → *Repository permissions* → **Contents: Read and write**
   - Bấm *Generate token* và copy token (chỉ hiện một lần).
2. Vào repo **cv-notes** → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**:
   - *Name*: `SITE_TOKEN`
   - *Secret*: dán token vừa copy.
3. Trong `C:\work\cv-notes`, cài và bật hook một lần:

   ```
   pip install pyyaml
   git config core.hooksPath .githooks
   ```

4. Commit và push các thay đổi đang chờ của cv-notes (refactor thư mục, skill-tree.yaml, script, workflow):

   ```
   git add -A
   git commit -m "Reorganize into core/cv/nlp, add skill-tree.yaml and website sync"
   git push
   ```

5. Vào tab **Actions** của cv-notes, xem "Sync skill tree to website" chạy xanh. Nó đẩy `src/data/skill-tree.json` sang repo web, repo web tự deploy lại.

## 3. Thử một vòng

Đổi `status` của một bài trong `cv-notes/skill-tree.yaml`, commit, push. Sau 1–2 phút tải lại https://sarvdryx.github.io/roadmap/ là thấy.

## Chạy web trên máy (khi muốn sửa giao diện)

Cần Node.js 22 trở lên.

```
npm install
npm run dev      # mở http://localhost:4321
```

## Khi có lỗi

- **Sync bị đỏ ở bước "Check out the website repo"**: secret `SITE_TOKEN` sai, hết hạn, hoặc token chưa có quyền *Contents: Read and write* trên `Sarvdryx.github.io`.
- **Sync bị đỏ ở bước "Check the tree"**: `skill-tree.yaml` có đường dẫn note sai; log ghi rõ dòng nào. Hook trên máy cũng sẽ chặn commit với cùng lỗi đó.
- **Hook không chạy trên Windows**: commit bằng Git Bash hoặc Git for Windows (có sẵn `sh`), và kiểm tra `python --version` chạy được.
