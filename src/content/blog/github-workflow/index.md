---
title: Quy trình làm việc với GitHub trong thực tế
date: '2026-12-29'
summary: 'Đường đi của một thay đổi khi nhiều người cùng làm một project: issue, branch, pull request, CI, review, merge, deploy, và ba workflow thường gặp.'
lessons:
- github-workflow
tags:
- github
- pull request
- code review
- CI/CD
lang: vi
---

> **Bài này trả lời:** khi nhiều người cùng làm một project, một thay đổi đi qua những bước nào trước khi tới tay người dùng?
>
> **Nên đọc trước:** Git cơ bản.

## Đường đi của một task

Mỗi nhóm có quy định riêng, nhưng các bước chính thường giống quy trình [GitHub flow](https://docs.github.com/en/get-started/using-github/github-flow) dưới đây.

![Hình 1: đường đi của một task. Khi test lỗi hoặc reviewer yêu cầu sửa, bạn commit thêm vào cùng branch và pull request tự cập nhật.](figures/git-task-flow.png)

| Bước | Làm ở đâu | Ai làm | Kết quả nằm ở đâu |
|---|---|---|---|
| Issue | web GitHub | người phát hiện việc | GitHub |
| Branch, commit | terminal | bạn | local repository |
| Push | terminal | bạn | branch của bạn trên GitHub |
| Pull request | web GitHub | bạn | GitHub, `main` chưa đổi |
| CI | máy ảo của GitHub | tự động | dấu xanh hoặc đỏ trên PR |
| Review | web GitHub | người khác trong nhóm | góp ý trên PR |
| Merge | web GitHub | bạn hoặc reviewer | `main` trên GitHub, `main` trên máy bạn chưa đổi |
| Deploy | server | tự động hoặc người phụ trách | staging, production |
| Cập nhật máy | terminal | mọi người | `main` trên máy, sau khi `git pull` |

Ví dụ xuyên suốt (tình huống và số liệu là minh họa): mô hình nhận dạng chữ số đang bị overfitting, nhóm quyết định thêm data augmentation.

### Issue

**Issue** là một trang ghi lại một việc cần làm hoặc một lỗi. Ngoài GitHub Issues còn có Jira hay Linear, vai trò như nhau. Một issue tốt có:

- **Hiện trạng**: train accuracy 99%, validation accuracy 91%.
- **Mong muốn**: giảm khoảng cách giữa hai số này.
- **Điều kiện hoàn thành**: có lật ảnh và dịch ảnh, bật tắt được trong config, có test.

Mỗi issue có một số, ví dụ `#12`. Con số này được nhắc lại trong pull request để người đọc sau này biết vì sao code thay đổi.

### Tạo branch và commit

Luôn tách branch từ `main` mới nhất:

```bash
git switch main
git pull
git switch -c feature/12-augmentation
```

Tên branch thường có loại việc ở trước: `feature/` cho tính năng, `fix/` cho sửa lỗi, `docs/` cho tài liệu.

Nếu làm trong nhiều ngày và `main` đã có code mới, cập nhật branch trước khi mở pull request:

```bash
git fetch
git rebase origin/main
```

Mỗi commit nên là một thay đổi trọn vẹn. Nhiều nhóm viết lời nhắn theo quy ước **Conventional Commits**:

```text
feat: add random shift augmentation
fix: keep label unchanged after flip
test: cover augmentation output shape
```

| Nên tránh | Nên viết |
|---|---|
| `update`, `fix bug`, `asdf` | `fix: normalize image before resize` |
| một commit chứa cả sửa lỗi, đổi tên file và tính năng mới | ba commit riêng |

### Pull request

**Pull request** (PR) là lời đề nghị gộp branch của bạn vào `main`. Trang PR hiện phần code thay đổi, kết quả test và phần thảo luận. GitLab gọi nó là merge request.

Sau khi `git push`, mở repo trên GitHub và bấm **Compare & pull request**. Phần mô tả nên trả lời ba câu: làm gì, vì sao, đã kiểm tra thế nào.

```text
Thêm random flip và random shift cho tập train.

Vì sao: mô hình overfit, train 99% nhưng validation 91%.
Cách kiểm tra: chạy pytest, train 10 epoch, validation tăng lên 93%.

Closes #12
```

`Closes #12` làm issue 12 tự đóng khi PR được gộp vào nhánh mặc định.

- PR càng nhỏ càng dễ đọc. Việc lớn nên chia thành nhiều PR.
- Muốn xin góp ý sớm khi chưa làm xong thì mở **draft pull request**.
- Tự đọc lại phần thay đổi trên GitHub trước khi nhờ người khác.

### CI

**CI** (continuous integration) là việc tự động kiểm tra code mỗi khi có thay đổi. Với GitHub Actions, các bước kiểm tra được khai báo trong một file YAML, ví dụ `.github/workflows/ci.yml`:

```yaml
name: CI
on:
  pull_request:
  push:
    branches: [main]
```

- `name`: tên hiện trên trang PR.
- `on`: khi nào chạy. Ở đây là khi PR được mở hoặc cập nhật, và khi `main` có commit mới.

```yaml
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"
      - run: pip install -r requirements.txt
      - run: ruff check .
      - run: pytest
```

- `jobs`: các công việc cần chạy, ở đây có một job tên `test`.
- `runs-on`: loại máy ảo để chạy.
- `uses`: dùng một action có sẵn. `checkout` tải code của repo về máy ảo, `setup-python` cài Python.
- `run`: chạy một lệnh. `ruff` kiểm tra lỗi và cách viết code, `pytest` chạy test.

Một lệnh báo lỗi thì job dừng lại và PR hiện dấu đỏ. Bấm vào dấu đó để xem log.

### Code review

**Code review** là việc người khác trong nhóm đọc thay đổi của bạn trước khi gộp. Mục đích là tìm lỗi, giữ code dễ hiểu và để có thêm người biết về phần code đó. Reviewer chọn một trong ba:

| Lựa chọn | Ý nghĩa |
|---|---|
| Comment | góp ý, chưa kết luận |
| Approve | đồng ý cho gộp |
| Request changes | phải sửa trước khi gộp |

Khi nhận góp ý, bạn sửa code, commit và push vào cùng branch. PR tự cập nhật, không cần mở PR mới. Nếu không đồng ý, hãy trả lời kèm lý do.

Khi review cho người khác, nên nói rõ vấn đề và hướng sửa. "Hàm này lật cả ảnh chữ số nên số 2 bị sai nhãn, chỉ nên dịch ảnh thôi" có ích hơn "chỗ này sai".

### Merge pull request

Khác với lệnh `git merge` chạy trên máy, bước này diễn ra trên GitHub: `main` trên server thay đổi trước, máy bạn chỉ có sau khi `git pull`. GitHub có ba cách gộp:

| Cách | Kết quả trên `main` | Phù hợp khi |
|---|---|---|
| Create a merge commit | giữ mọi commit, thêm một merge commit | muốn giữ đủ lịch sử của branch |
| Squash and merge | cả PR thành một commit | branch có nhiều commit nháp |
| Rebase and merge | từng commit được áp lại lên `main`, không có merge commit | mỗi commit đều gọn và có nghĩa |

Với squash, `main` có một commit cho mỗi PR, nên lịch sử dễ đọc và muốn hoàn tác một tính năng thì chỉ cần revert một commit.

Gộp xong thì xóa branch trên GitHub và dọn máy mình:

```bash
git switch main
git pull
git fetch --prune
git branch -d feature/12-augmentation
```

- `--prune`: xóa các con trỏ `origin/...` của những branch không còn trên server.
- `git branch -d`: xóa branch đã gộp.

Sau khi squash, `git branch -d` có thể báo `not fully merged`, vì commit squash trên `main` là commit mới nên Git không nhận ra branch đã gộp. Kiểm tra PR đã ở trạng thái **Merged** rồi dùng `git branch -D`.

### Deploy

**Deploy** là đưa phiên bản mới lên server cho người dùng. **CD** là phần tự động hóa sau CI, có hai mức:

- **Continuous delivery**: `main` luôn sẵn sàng để deploy, con người bấm nút.
- **Continuous deployment**: qua hết kiểm tra thì tự deploy.

Code thường đi qua **staging**, môi trường thử nghiệm giống thật, rồi mới tới **production**, môi trường người dùng đang dùng. Staging này không liên quan tới staging area của Git.

Phiên bản phát hành được đánh dấu bằng **tag**, một tên cố định gắn với một commit:

```bash
git tag -a v1.2.0 -m "Add augmentation"
git push origin v1.2.0
```

Số phiên bản thường theo dạng `MAJOR.MINOR.PATCH`: tăng `MAJOR` khi thay đổi làm hỏng cách dùng cũ, `MINOR` khi thêm tính năng, `PATCH` khi sửa lỗi.

Nếu production gặp lỗi, cách thường làm là deploy lại phiên bản trước hoặc revert PR gây lỗi, sau đó mới tìm nguyên nhân. Bản sửa gấp gọi là **hotfix** và vẫn đi qua PR.

## Bảo vệ nhánh main

Admin của repo có thể đặt **branch protection rule** (hoặc **ruleset**, cách mới hơn) để GitHub chặn những thay đổi không theo quy trình. Các quy tắc hay dùng:

| Quy tắc | Tác dụng |
|---|---|
| Require a pull request | không push thẳng vào `main` |
| Require approvals | cần đủ số người approve |
| Require status checks | CI phải qua |
| Block force pushes | không ai ghi đè lịch sử của `main` |

File `CODEOWNERS` ghi ai phụ trách phần nào của repo. Khi PR sửa phần đó, GitHub tự mời người phụ trách review:

```text
/models/    @ten-to-chuc/nhom-ai
/infra/     @ten-to-chuc/nhom-devops
```

Mật khẩu, API key và token không bao giờ được commit. Trên máy, chúng nằm trong file `.env` có tên trong `.gitignore`. Trên GitHub Actions, chúng nằm trong **Secrets**.

## Ba workflow thường gặp

| | GitHub flow | Gitflow | Trunk-based |
|---|---|---|---|
| Nhánh tồn tại lâu dài | `main` | `main` và `develop` | `main` (trunk) |
| Nhánh ngắn hạn | một nhánh cho mỗi việc, gộp qua PR | `feature`, `release`, `hotfix` | rất ngắn, thường gộp trong ngày, hoặc commit thẳng vào trunk |
| Phát hành | sau mỗi lần gộp | theo đợt, qua nhánh `release` | liên tục |
| Phù hợp | web app, nhóm nhỏ và vừa | sản phẩm phát hành theo phiên bản | nhóm có test tự động tốt |

Theo [Atlassian](https://www.atlassian.com/git/tutorials/comparing-workflows/gitflow-workflow), Gitflow hiện ít được chọn hơn trước, còn trunk-based được xem là phù hợp với CI/CD. Tuy vậy bạn vẫn có thể gặp Gitflow trong các project lâu năm.

Với trunk-based, tính năng chưa xong vẫn được gộp nhưng bị tắt bằng **feature flag**, một biến cấu hình quyết định tính năng có chạy hay không.

Ngày đầu vào một nhóm, bốn câu nên hỏi là: tách branch từ đâu, cần mấy người approve, gộp bằng cách nào, và ai được deploy.

## Dễ nhầm

- Bấm merge trên GitHub không làm `main` trên máy bạn thay đổi. Ngược lại, `git merge` trên máy không làm GitHub thay đổi.
- Tạo branch sau khi đã commit ở `main` thì commit đó đã thuộc về `main`, và GitHub báo hai branch giống hệt nhau. Tạo branch trước rồi mới commit.
- Lỡ push API key thì xóa file rồi commit lại không đủ, vì key vẫn nằm trong lịch sử. Việc đầu tiên là thu hồi key đó và tạo key mới.

## Tham khảo

Bài được tổng hợp từ các tài liệu sau:

- GitHub Docs, [GitHub flow](https://docs.github.com/en/get-started/using-github/github-flow).
- GitHub Docs, [About protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches).
- Atlassian, [Comparing Git workflows](https://www.atlassian.com/git/tutorials/comparing-workflows).
- Code vẽ hình: `figures/git_figures.py`.
