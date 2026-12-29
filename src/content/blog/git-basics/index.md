---
title: 'Git cơ bản: commit, branch, merge, rebase và khôi phục code'
date: '2026-12-29'
summary: Bốn nơi chứa code trong Git, mã hash, branch, merge và rebase dùng khi nào, fetch khác pull ra sao, và cách khôi phục code khi lỡ tay.
lessons:
- git
tags:
- git
- branch
- merge
- rebase
lang: vi
---

> **Bài này trả lời:** Git lưu code như thế nào, mỗi lệnh dùng khi nào và thay đổi phần nào của project?
>
> **Cần biết trước:** cách mở terminal và chạy lệnh.

## Git và GitHub

**Git** là phần mềm quản lý phiên bản chạy trên máy của bạn. Nó lưu lại các mốc của project, cho phép quay về mốc cũ và cho nhiều người sửa cùng một project.

**GitHub** là dịch vụ lưu repository Git trên server, kèm các công cụ để làm việc nhóm: issue, pull request, review, chạy test tự động.

| | Git | GitHub |
|---|---|---|
| Là gì | phần mềm trên máy | dịch vụ trên web |
| Cần mạng | không, trừ khi đồng bộ với server | có |
| Làm được gì | commit, branch, merge, rebase | issue, pull request, review, phân quyền, CI |
| Lựa chọn khác | Mercurial, SVN | GitLab, Bitbucket |

**Repository** (repo) là một thư mục project được Git theo dõi. Toàn bộ lịch sử nằm trong thư mục con `.git`.

## Bốn nơi chứa code

![Hình 1: bốn nơi chứa code và lệnh chuyển thay đổi giữa chúng. Ba nơi đầu nằm trên máy bạn.](figures/git-areas.png)

- **Working directory**: các file bạn đang thấy và sửa.
- **Staging area**: phần thay đổi đã chọn cho commit kế tiếp.
- **Local repository**: các commit đã lưu trong `.git` trên máy.
- **Remote repository**: bản của repo trên server. Tên mặc định của nó là `origin`.

Ba nơi đầu nằm trên máy bạn. Chỉ `git push` mới đưa thay đổi lên remote, mọi lệnh khác như `commit`, `merge`, `rebase` đều chưa ảnh hưởng tới GitHub và người khác trong nhóm.

Staging area cho phép chọn thay đổi nào vào commit nào. Nếu bạn vừa sửa lỗi vừa thêm tính năng ở hai file, bạn `git add` từng file rồi commit hai lần, mỗi commit chứa một việc.

### Trạng thái của file

Ví dụ trong bài dùng một repo tên `digits` có file `config.py`:

```text
lr = 0.1
epochs = 10
```

```bash
git init
git status --short
git add config.py
git status --short
```

Kết quả của hai lần `git status`:

```text
?? config.py
A  config.py
```

- `git init`: biến thư mục hiện tại thành một repo.
- `git status --short`: liệt kê file có thay đổi, mỗi file một dòng, hai ký tự đầu là trạng thái. Ký tự thứ nhất ứng với staging area, ký tự thứ hai ứng với working directory.
- `??`: Git chưa theo dõi file này. `A` (added): file mới đã nằm trong staging area.

Lưu commit đầu tiên, sau đó sửa `lr` thành `0.01` và `git add`, rồi sửa tiếp `epochs` thành `20` mà không `add`:

```text
MM config.py
```

File này có hai phần thay đổi (`M` là modified). Phần đầu nằm trong staging area, phần sau chỉ có ở working directory. Nếu commit lúc này, chỉ `lr = 0.01` được lưu.

| Lệnh | So sánh |
|---|---|
| `git diff` | working directory với staging area |
| `git diff --staged` | staging area với commit gần nhất |

Nên chạy `git diff --staged` trước mỗi commit để biết chính xác mình sắp lưu gì.

### File .gitignore

File `.gitignore` liệt kê những gì Git bỏ qua. Dùng cho file tạm, dữ liệu và mật khẩu. Với project AI thường gồm:

```text
.env
__pycache__/
data/
checkpoints/
*.pt
```

Dữ liệu và trọng số mô hình quá lớn đối với Git. Người ta lưu chúng ở nơi khác (cloud storage, Hugging Face Hub) hoặc dùng Git LFS, DVC.

### Commit

**Commit** là một bản chụp toàn bộ project tại một thời điểm, kèm tác giả, thời gian, lời nhắn và con trỏ tới commit cha.

- **Dùng khi**: vừa xong một thay đổi trọn vẹn, muốn có mốc để quay về hoặc để gửi cho người khác.
- **Lấy từ đâu**: staging area. Thay đổi chưa `git add` không vào commit.
- **Nằm ở đâu**: local repository, trên branch hiện tại.

```bash
git commit -m "Lower learning rate"
git log --oneline
```

Kết quả của `git log --oneline`:

```text
690e781 Lower learning rate
3b4674d Add training config
```

- `-m`: lời nhắn của commit.
- `git log --oneline`: lịch sử, mỗi commit một dòng, mới nhất ở trên.
- `690e781`: **mã hash** của commit, giải thích ở mục ngay sau.

File không thay đổi thì commit mới trỏ lại bản đã lưu, nên việc chụp toàn bộ project không làm repo phình to theo số commit.

### Mã hash của commit

**Mã hash** là tên riêng của mỗi commit, gồm 40 ký tự, ví dụ `175b3fdadf13d73eb05043e7dc29428ced9dd483`. Khi gõ lệnh, bạn chỉ cần vài ký tự đầu, thường là 7: `175b3fd`.

Git tính mã này từ nội dung của commit: bản chụp project, hash của commit cha, tác giả, thời gian và lời nhắn. Từ đó có hai hệ quả:

- Đổi bất kỳ thứ nào ở trên thì hash đổi theo. Vì vậy `--amend` và `rebase` luôn tạo ra commit mới.
- Cùng một hash ở máy bạn, máy người khác và GitHub thì chắc chắn là cùng một commit.

**Dùng khi** cần chỉ đúng một commit:

| Việc | Lệnh |
|---|---|
| Xem commit đó sửa gì | `git show 175b3fd` |
| So sánh hai mốc | `git diff 175b3fd cf8d178` |
| Hoàn tác | `git revert 175b3fd` |
| Tạo branch từ mốc đó | `git switch -c <tên> 175b3fd` |

Tên branch có thể dời hoặc bị xóa, còn hash luôn trỏ về đúng một commit. Nhờ vậy, còn biết hash là còn lấy lại được code, như ở mục [Khôi phục branch đã xóa](#khôi-phục-branch-đã-xóa).

## Branch

**Branch** là một con trỏ có tên, trỏ tới một commit. Khi bạn commit, branch hiện tại tự dời sang commit mới. **HEAD** cho biết bạn đang đứng ở branch nào.

- **Dùng khi**: bắt đầu một việc mới và không muốn code dở dang nằm trong `main`.
- **Nằm ở đâu**: local repository. Branch chỉ xuất hiện trên GitHub sau khi bạn push nó.

Tạo branch chỉ là tạo thêm một con trỏ, không sao chép file, nên rất nhanh.

```bash
git switch -c feature/augment
# thêm file augment.py
git add augment.py
git commit -m "Add horizontal flip"
```

- `git switch <tên>`: chuyển sang branch khác. File trong working directory đổi theo branch đó.
- `-c`: tạo branch mới rồi chuyển sang. Tài liệu cũ dùng `git checkout -b`, kết quả như nhau.

Thay đổi chưa commit không thuộc về branch nào. Khi chuyển branch, Git mang chúng theo, hoặc không cho chuyển nếu chúng bị ghi đè.

Trong lúc đó, `main` có thêm commit `Add README`. Lịch sử tách làm hai:

```bash
git log --oneline --all --graph
```

```text
* 17cc7f4 Add README
| * cf5189f Add horizontal flip
|/
* 690e781 Lower learning rate
* 3b4674d Add training config
```

`--all` hiện mọi branch, `--graph` vẽ các nhánh ở cột bên trái. Có hai cách nối hai nhánh này lại, dùng cho hai tình huống khác nhau:

| Tình huống | Đang đứng ở | Lệnh |
|---|---|---|
| Đã làm xong, muốn đưa code của `feature` vào `main` | `main` | `git merge feature/augment` |
| Chưa làm xong, muốn `feature` có code mới nhất của `main` | `feature/augment` | `git rebase main` |

Các hình về commit trong bài đọc **từ trái sang phải**, bên trái là cũ, bên phải là mới:

- **Hình tròn** là một commit. Đường nối cho biết commit bên phải được làm tiếp từ commit bên trái.
- **Khung chữ nhật** là tên branch, đặt cạnh commit mà branch đang trỏ tới.
- **Màu cam** là commit cần chú ý trong hình đó, thường là commit của bạn. **Màu xám** là commit không còn thuộc branch nào, đang chờ áp lại, hoặc chưa có trên máy bạn.

![Hình 2: trước khi gộp, sau khi merge và sau khi rebase.](figures/git-merge-rebase.png)

### Merge

**Merge** gộp các commit của một branch khác vào branch hiện tại.

**Dùng khi** việc trên `feature/augment` đã xong và bạn muốn đưa nó vào `main`. Khi làm nhóm, bước này thường do nút merge của pull request trên GitHub làm, xem bài Quy trình làm việc với GitHub. Bạn tự gõ `git merge` khi làm một mình, hoặc khi muốn đưa code mới của `main` vào branch của mình.

**Trước khi merge, mọi thay đổi cần gộp phải được commit.** Merge làm việc với các commit trong local repository, không lấy gì từ staging area:

1. Ở `feature/augment`, `git add` rồi `git commit`. Thay đổi mới chỉ `git add` thì chưa thuộc về branch nên không được gộp.
2. Chạy `git status`, thấy `nothing to commit, working tree clean` là được.
3. Chuyển sang branch **nhận** code, ở đây là `main`, rồi mới merge.

```bash
git switch main
git merge feature/augment
git log --oneline --graph
```

```text
*   81b655f Merge branch 'feature/augment'
|\
| * cf5189f Add horizontal flip
* | 17cc7f4 Add README
|/
* 690e781 Lower learning rate
* 3b4674d Add training config
```

Git tạo thêm một **merge commit** có hai commit cha, tức là hai commit đứng ngay trước nó (`17cc7f4` và `cf5189f`), rồi dời `main` tới đó. Các commit cũ giữ nguyên, `feature/augment` vẫn ở chỗ cũ.

**Merge xong thì kết quả nằm ở đâu?**

![Hình 3: nội dung của bốn khu vực trước merge, sau merge và sau push. Ô màu cam là ô vừa thay đổi.](figures/git-merge-areas.png)

- **Local repository**: `main` có merge commit. Git tự tạo commit này, bạn không cần `git add` hay `git commit` thêm.
- **Working directory và staging area**: được cập nhật theo merge commit, nên bạn thấy `augment.py` xuất hiện trong thư mục.
- **Remote repository**: chưa có gì mới. GitHub chỉ có kết quả sau khi bạn `git push`.

Khi có conflict thì khác: Git dừng giữa chừng và chờ bạn `git add`, `git commit`. Phần [Xử lý conflict](#xử-lý-conflict) nói về trường hợp này.

Nếu bạn còn thay đổi chưa commit ở đúng file sắp được gộp, Git từ chối merge để không làm mất chúng:

```text
error: Your local changes to the following files would be overwritten by merge:
	config.py
Please commit your changes or stash them before you merge.
```

**Fast-forward.** Nếu `main` không có commit nào mới kể từ lúc tách, Git chỉ cần dời con trỏ `main` tới commit cuối của `feature/augment` và không tạo merge commit.

### Rebase

**Rebase** lấy các commit riêng của branch hiện tại và áp lại lần lượt lên đầu một branch khác. Kết quả giống như bạn vừa mới tách branch từ `main` hôm nay rồi làm lại đúng những việc đó.

**Dùng khi nào?** Hai tình huống thường gặp nhất:

1. **Branch của bạn bị cũ.** Thứ hai bạn tách `feature/augment` từ `main`. Tới thứ tư, một bạn trong nhóm đã gộp thêm code vào `main`. Bạn muốn làm tiếp trên code mới nhất và phát hiện conflict sớm, trước khi mở pull request.
2. **Push bị từ chối** vì người khác đã push trước lên cùng branch. `git pull --rebase` lấy commit của họ về rồi đặt commit chưa push của bạn lên trên.

Cả hai đều là cập nhật branch của mình. Rebase không đưa code của bạn vào `main`.

**Ví dụ.** `feature/augment` giờ có hai commit, còn `main` đã có thêm `Add README`:

```text
* 5912cd3 Add random shift
* cf5189f Add horizontal flip
| * 17cc7f4 Add README
|/
* 690e781 Lower learning rate
* 3b4674d Add training config
```

```bash
git switch feature/augment
git rebase main
git log --oneline --graph
```

```text
* b07048d Add random shift
* 71c48e1 Add horizontal flip
* 17cc7f4 Add README
* 690e781 Lower learning rate
* 3b4674d Add training config
```

![Hình 4: các bước của git rebase main. C1 là Add horizontal flip, C2 là Add random shift, D là Add README.](figures/git-rebase-steps.png)

1. Git tìm commit chung gần nhất của hai branch (B). C1 và C2 là các commit chỉ `feature` có.
2. Git tạm cất C1, C2 và đứng vào commit cuối của `main` (D).
3. Git áp lại thay đổi của C1 lên D, tạo thành commit mới C1'.
4. Git làm tương tự với C2, rồi dời con trỏ `feature` tới C2'.

C1' có cùng thay đổi với C1 nhưng commit cha khác, nên hash khác: `cf5189f` thành `71c48e1`. Đây là lý do người ta nói rebase **viết lại lịch sử**.

**Rebase xong thì kết quả nằm ở đâu?**

- **Local repository**: `feature/augment` trỏ tới các commit mới. `main` đứng yên.
- **Working directory và staging area**: được cập nhật, nên bạn thấy thêm `README.md` của `main`.
- **Remote repository**: chưa đổi. Nếu branch này đã được push trước đó, bản trên GitHub vẫn là các commit cũ, và bạn cần `git push --force-with-lease` để thay bằng bản mới.

Giống merge, rebase cần mọi thay đổi đã được commit. Nếu chưa, Git báo `cannot rebase: You have unstaged changes`. Lúc đó hãy commit, hoặc cất tạm bằng `git stash`.

**Không rebase branch mà người khác đang dùng chung.** Họ vẫn giữ các commit cũ, nên khi đồng bộ, lịch sử sẽ có cả bản cũ lẫn bản mới của cùng một thay đổi.

| | Merge | Rebase |
|---|---|---|
| Mục đích thường gặp | đưa việc đã xong vào `main` | cập nhật branch cá nhân theo `main` |
| Branch bị thay đổi | branch nhận code (`main`) | branch của bạn (`feature`) |
| Lịch sử | giữ đúng những gì đã xảy ra, có rẽ nhánh | một đường thẳng |
| Commit cũ | không đổi | được viết lại, hash mới |
| Push sau đó | `git push` | `git push --force-with-lease` nếu branch đã push trước đó |

Nếu chưa quen rebase, bạn có thể cập nhật branch bằng `git merge main` khi đang ở `feature/augment`. Cách này không viết lại commit nên an toàn hơn, đổi lại lịch sử có thêm merge commit.

### Xử lý conflict

**Conflict** xảy ra khi hai branch sửa cùng một chỗ theo hai cách khác nhau. Git không biết chọn bên nào nên dừng lại để bạn quyết định. Conflict có thể gặp khi `merge`, `rebase`, `pull`, `revert` hoặc `stash pop`.

Ví dụ `main` đổi `lr` thành `0.05`, còn `feature/tune-lr` đổi thành `0.001`. Đang đứng ở `feature/tune-lr`:

```bash
git merge main
```

```text
Auto-merging config.py
CONFLICT (content): Merge conflict in config.py
Automatic merge failed; fix conflicts and then commit the result.
```

Nội dung `config.py` lúc này:

```text
<<<<<<< HEAD
lr = 0.001
=======
lr = 0.05
>>>>>>> main
epochs = 10
```

Phần trên dấu `=======` là của branch hiện tại, phần dưới là của `main`. Cách xử lý:

1. Mở file trong **working directory**, sửa thành nội dung đúng và xóa cả ba dòng đánh dấu.
2. Chạy lại code hoặc test.
3. `git add config.py` đưa bản đã sửa vào **staging area**, cũng là cách báo cho Git rằng file này đã xử lý xong.
4. `git commit` tạo merge commit trong **local repository**. Nếu đang rebase thì dùng `git rebase --continue`.

Muốn bỏ cuộc và về trạng thái trước khi gộp thì dùng `git merge --abort` hoặc `git rebase --abort`.

Kết quả đúng không nhất thiết là một trong hai bên. Nếu không rõ vì sao bên kia sửa như vậy, hãy hỏi người viết trước khi xóa.

## Đồng bộ với GitHub

```bash
git clone https://github.com/<tài-khoản>/digits.git
git push -u origin feature/augment
git fetch
git pull
```

| Lệnh | Dùng khi | Thay đổi nằm ở đâu |
|---|---|---|
| `git clone` | lần đầu lấy một repo về máy | tạo mới cả ba khu vực trên máy, kèm toàn bộ lịch sử |
| `git push` | muốn sao lưu hoặc cho người khác thấy commit của mình | remote repository |
| `git fetch` | muốn xem server có gì mới mà chưa gộp | local repository, chỉ cập nhật `origin/...`. File đang sửa không đổi |
| `git pull` | muốn branch hiện tại có code mới nhất | local repository, staging area và working directory |

- `-u` ghi nhớ branch tương ứng trên server, từ lần sau chỉ cần gõ `git push`.
- `git pull` gồm hai bước: `git fetch` rồi gộp vào branch hiện tại. Mục [Fetch, pull và rebase](#fetch-pull-và-rebase) so sánh kỹ hơn.

`main` và `origin/main` là hai con trỏ khác nhau, cả hai đều nằm trên máy bạn. `origin/main` là vị trí của `main` trên server ở lần đồng bộ gần nhất, không phải vị trí hiện tại trên server.

Khi người khác đã push trước, lệnh push của bạn bị từ chối:

```text
 ! [rejected]        main -> main (fetch first)
```

Server đang có commit mà máy bạn chưa có. Lấy chúng về, đặt commit của mình lên trên rồi push lại:

```bash
git pull --rebase
git push
```

### Fetch, pull và rebase

Ba lệnh này hay bị nhầm vì thường dùng gần nhau, nhưng mỗi lệnh làm một việc:

- **`git fetch`** chỉ **tải** commit mới từ server về, chưa gộp gì.
- **`git rebase`** chỉ **gộp**: áp lại commit của bạn lên đầu một branch khác. Nó dùng những gì đã có trên máy, không tự tải từ server.
- **`git pull`** làm **cả hai**: tải về rồi gộp luôn. Bước gộp là merge hoặc rebase tùy bạn chọn.

```text
git pull --no-rebase   =   git fetch   +   git merge origin/main
git pull --rebase      =   git fetch   +   git rebase origin/main
```

Hai dòng trên ứng với lúc bạn đang đứng ở `main`. Ở branch khác, `git pull` gộp từ branch tương ứng của nó trên server, ví dụ `origin/feature/augment`.

**Ví dụ.** Bạn có commit C chưa push. Một bạn trong nhóm vừa push commit D lên cùng branch.

![Hình 5: cùng một tình huống sau khi chạy fetch, pull kiểu merge và pull kiểu rebase.](figures/git-fetch-pull.png)

Sau `git fetch`, chạy `git status -sb`:

```text
## main...origin/main [ahead 1, behind 1]
```

- `ahead 1`: bạn có một commit mà server chưa có (C).
- `behind 1`: server có một commit mà `main` của bạn chưa có (D).

File trong thư mục chưa đổi, bạn chưa thấy code của D. Lúc này có thể xem trước D bằng `git log main..origin/main` hoặc `git diff main...origin/main`, rồi mới quyết định gộp.

| | `git fetch` | `git rebase origin/main` | `git pull` |
|---|---|---|---|
| Liên lạc với server | có | không | có |
| Branch hiện tại thay đổi | không | có | có |
| File trong thư mục thay đổi | không | có | có |
| Có thể gặp conflict | không | có | có |
| Dùng khi | muốn xem có gì mới trước khi gộp | đã fetch, muốn đặt commit của mình lên trên code mới | muốn lấy code mới về dùng ngay |

**Nên dùng lệnh nào?**

- Ở `main`, không có commit riêng: `git pull`. Git chỉ dời con trỏ (fast-forward).
- Có commit chưa push và người khác đã push lên cùng branch: `git pull --rebase`.
- Đang ở `feature/augment`, muốn lấy code mới của `main`: `git fetch` rồi `git rebase origin/main`. Nếu chỉ gõ `git pull` thì Git lấy từ `origin/feature/augment`, không lấy từ `main`.
- Chưa chắc server có gì: `git fetch`. Lệnh này không động tới code của bạn nên chạy lúc nào cũng được.

Khi hai bên đều có commit mới mà bạn chỉ gõ `git pull`, các bản Git gần đây dừng lại và hỏi cách gộp:

```text
fatal: Need to specify how to reconcile divergent branches.
```

Lúc đó chỉ rõ `git pull --rebase` hoặc `git pull --no-rebase`. Muốn mặc định luôn dùng rebase thì chạy một lần `git config --global pull.rebase true`.

### Lệnh nào thay đổi khu vực nào

| Lệnh | Working directory | Staging area | Local repository | Remote repository |
|---|---|---|---|---|
| `git add` | | ✓ | | |
| `git commit` | | | ✓ | |
| `git switch` | ✓ | ✓ | dời HEAD | |
| `git merge` | ✓ | ✓ | ✓ | |
| `git rebase` | ✓ | ✓ | ✓ | |
| `git fetch` | | | ✓ (`origin/...`) | |
| `git pull` | ✓ | ✓ | ✓ | |
| `git push` | | | cập nhật `origin/...` | ✓ |

Cột cuối chỉ có `git push`. Nếu làm sai mà chưa push thì bạn vẫn sửa được trên máy mình, chưa ai bị ảnh hưởng.

## Sửa lỗi hay gặp

Chọn lệnh theo nơi thay đổi đang nằm:

| Thay đổi đang ở | Muốn | Lệnh |
|---|---|---|
| Working directory, chưa `add` | bỏ hẳn | `git restore <file>` |
| Working directory, chưa commit | cất tạm để chuyển sang việc khác | `git stash`, lấy lại bằng `git stash pop` |
| Staging area | bỏ khỏi staging, vẫn giữ trong file | `git restore --staged <file>` |
| Commit cuối, chưa push | sửa lời nhắn hoặc thêm file còn thiếu | `git commit --amend` |
| Commit cuối, chưa push | bỏ commit, giữ thay đổi | `git reset --soft HEAD~1` |
| Commit đã push lên branch chung | hoàn tác | `git revert <hash>` rồi `git push` |
| Commit hoặc branch lỡ làm mất | tìm lại | `git reflog` để lấy hash, rồi `git switch -c <tên> <hash>` |

`HEAD~1` là commit ngay trước commit hiện tại.

### Revert và reset

![Hình 6: revert thêm một commit đảo ngược, reset dời con trỏ branch về commit cũ.](figures/git-revert-reset.png)

**`git revert`** tạo một commit mới có tác dụng ngược lại, lịch sử cũ giữ nguyên. Dùng cho commit đã push lên branch chung, vì người khác chỉ cần `git pull` như bình thường.

```text
c23ba8c Revert "Use lr 0.05"
a15d599 Use lr 0.05
17cc7f4 Add README
```

**`git reset`** dời con trỏ branch về commit cũ, tức là bỏ commit khỏi lịch sử của branch. Chỉ dùng cho commit còn nằm trên máy mình. Lệnh có ba mức, khác nhau ở khu vực bị đặt lại theo commit đích:

| Tùy chọn | Local repository | Staging area | Working directory | Dùng khi |
|---|---|---|---|---|
| `--soft` | đặt lại | giữ | giữ | muốn gộp hoặc viết lại commit cuối |
| `--mixed` (mặc định) | đặt lại | đặt lại | giữ | muốn chọn lại file để `add` |
| `--hard` | đặt lại | đặt lại | đặt lại, mất thay đổi chưa commit | muốn bỏ hết |

### Reflog

`git reflog` ghi lại các vị trí HEAD từng đứng trên máy bạn. Dùng khi lỡ `reset` hoặc `rebase` sai:

```text
a15d599 HEAD@{0}: reset: moving to HEAD~1
c23ba8c HEAD@{1}: revert: Revert "Use lr 0.05"
```

Commit `c23ba8c` vừa bị bỏ vẫn còn. Lấy lại bằng `git reset --hard c23ba8c`. Thay đổi chưa từng được commit thì reflog không cứu được.

Reflog chỉ có trên máy bạn, không được push lên GitHub và không có trong bản clone mới. Mặc định, Git giữ các commit không còn branch nào trỏ tới trong khoảng 30 ngày rồi mới dọn, nên cần khôi phục sớm.

## Các tình huống thực tế

### Khôi phục branch đã xóa

**Tình huống.** Bạn lỡ xóa branch `docs/setup` có hai commit chưa gộp vào đâu cả:

```bash
git branch -D docs/setup
```

```text
Deleted branch docs/setup (was cf8d178).
```

Branch chỉ là con trỏ, nên xóa branch không xóa commit. Hai commit vẫn nằm trong local repository, chỉ là không còn tên nào trỏ tới.

![Hình 7: xóa branch chỉ làm mất con trỏ. Tạo lại con trỏ ở đúng hash cũ là có lại toàn bộ commit.](figures/git-recover-branch.png)

**Bước 1: tìm hash của commit cuối trên branch đó.** Dòng thông báo lúc xóa đã ghi sẵn `was cf8d178`. Nếu không còn thấy dòng đó thì xem reflog:

```bash
git reflog
```

```text
175b3fd HEAD@{0}: checkout: moving from docs/setup to main
cf8d178 HEAD@{1}: commit: Add usage guide
95e79e0 HEAD@{2}: commit: Add setup guide
```

Tìm dòng `moving from docs/setup to ...`. Dòng ngay dưới nó là commit cuối của branch, ở đây là `cf8d178`.

**Bước 2: kiểm tra đúng commit chưa.**

```bash
git show --stat cf8d178
```

`--stat` chỉ liệt kê file đã sửa, không in toàn bộ nội dung.

**Bước 3: tạo lại branch tại hash đó.**

```bash
git switch -c docs/setup cf8d178
git log --oneline
```

```text
cf8d178 Add usage guide
95e79e0 Add setup guide
175b3fd Add README
e4b7072 Add training config
```

Cả hai commit đều có lại, vì mỗi commit nhớ commit cha của nó. Chỉ cần hash của commit cuối là lấy được cả chuỗi.

Nếu branch từng được push thì còn cách nhanh hơn:

- Branch vẫn còn trên GitHub: `git fetch` rồi `git switch docs/setup`.
- Branch đã bị xóa trên GitHub nhưng có pull request: mở pull request đó và bấm **Restore branch**.

### Commit nhầm vào main

**Tình huống.** Bạn quên tạo branch và đã commit thẳng vào `main`, nhưng **chưa push**.

```bash
git branch feature/augment
git reset --hard origin/main
git switch feature/augment
```

1. Tạo branch mới tại commit hiện tại để giữ commit đó. `git branch` khác `git switch -c` ở chỗ không chuyển sang branch mới.
2. Đưa `main` về đúng vị trí của server.
3. Chuyển sang branch mới và làm tiếp.

Trước khi chạy `reset --hard`, kiểm tra `git status` để chắc rằng không còn thay đổi chưa commit, vì chúng sẽ mất. Nếu đã push lên `main` thì dùng `git revert`.

### Lấy một commit từ branch khác

**Tình huống.** Một bản sửa lỗi nằm trên branch chưa xong của người khác. Bạn cần đúng commit đó, không cần phần còn lại.

```bash
git cherry-pick cf8d178
```

**Cherry-pick** chép thay đổi của một commit thành commit mới trên branch hiện tại. Trong thực tế, lệnh này hay dùng để đưa một bản sửa gấp từ `main` sang nhánh `release`.

### Lấy lại một file từ commit cũ

**Tình huống.** Bạn xóa `setup.md` từ mấy commit trước và giờ cần lại, còn các file khác giữ nguyên.

```bash
git log --oneline -- setup.md
```

```text
203504a Remove setup guide
95e79e0 Add setup guide
```

`-- setup.md` chỉ hiện các commit có động tới file này. File bị xóa ở `203504a`, nên lấy bản ở commit trước đó:

```bash
git restore --source=95e79e0 setup.md
```

File xuất hiện lại trong working directory. Bạn `git add` và `git commit` như bình thường.

### Detached HEAD

**Tình huống.** Bạn chuyển thẳng tới một commit cũ để xem hoặc chạy thử, và Git báo `HEAD detached at e4b7072`.

```bash
git switch --detach e4b7072
```

**Detached HEAD** nghĩa là HEAD trỏ thẳng vào một commit thay vì vào một branch. Xem và chạy code thì không sao. Nhưng commit tạo ra lúc này không thuộc branch nào và dễ bị bỏ quên khi bạn chuyển đi.

- Chỉ xem thôi: quay về bằng `git switch main`.
- Muốn giữ những gì vừa làm: `git switch -c <tên-branch>` trước khi rời đi.
- Đã lỡ rời đi: lấy hash trong reflog rồi tạo branch như mục đầu tiên.

### Tìm commit gây lỗi

**Tình huống.** Tuần trước code còn chạy đúng, hôm nay thì sai, và ở giữa có hàng chục commit.

| Muốn biết | Lệnh |
|---|---|
| Ai sửa dòng này lần cuối, ở commit nào | `git blame config.py` |
| Commit nào thêm hoặc xóa đoạn chữ này | `git log -S "lr = 0.05"` |
| Commit nào bắt đầu gây lỗi | `git bisect` |

**`git bisect`** tìm kiếm nhị phân trên lịch sử. Bạn cho biết một commit lỗi và một commit còn tốt, Git lần lượt chuyển tới commit ở giữa để bạn thử:

```bash
git bisect start
git bisect bad
git bisect good 3b4674d
# chạy thử, rồi gõ: git bisect good   hoặc   git bisect bad
git bisect reset
```

- `git bisect bad` không kèm hash nghĩa là commit hiện tại bị lỗi.
- Lặp lại bước chạy thử tới khi Git in ra `... is the first bad commit`.
- `git bisect reset` đưa bạn về branch ban đầu.

Mỗi lần thử loại được khoảng một nửa số commit, nên 100 commit chỉ cần khoảng 7 lần.

## Dễ nhầm

- `git commit` chỉ lưu trên máy. Người khác chưa thấy gì cho tới khi bạn `git push`.
- `git rebase main` dùng `main` trên máy bạn, có thể đã cũ. Muốn chắc chắn có code mới nhất thì `git fetch` rồi `git rebase origin/main`.
- Khi conflict lúc rebase, phần `HEAD` là code của `main`, phần dưới là commit của bạn, ngược với lúc merge `main` vào branch. Lý do là Git đang đứng ở `main` và áp lại từng commit của bạn.
- `git restore <file>` và `git reset --hard` xóa thay đổi chưa commit và không hỏi lại.
- `git add .` thêm mọi file, kể cả file tạm. Xem `git status` trước khi commit.
- Thêm file vào `.gitignore` không có tác dụng với file đã được theo dõi. Cần chạy thêm `git rm --cached <file>`.
- Sau khi rebase một branch đã push, phải ghi đè bản trên server. Dùng `git push --force-with-lease`, lệnh này từ chối nếu server có commit bạn chưa biết, còn `--force` thì ghi đè luôn.

## Bài tiếp theo

Bài này dùng Git chủ yếu trên máy mình. Bài Quy trình làm việc với GitHub nói về cách nhiều người cùng đưa code vào một project: issue, pull request, CI, review và deploy.

## Tham khảo

- S. Chacon, B. Straub, *Pro Git*, chương 1 đến 3, đọc miễn phí tại [git-scm.com](https://git-scm.com/book/en/v2).
- Code vẽ hình: `figures/git_figures.py`.
