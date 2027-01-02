---
title: 'Benchmark: dữ liệu chuẩn, độ đo và cách đọc bảng kết quả'
date: '2026-12-30'
summary: Benchmark là dữ liệu, độ đo và cách chạy được giữ cố định. Top-1, top-5, tham số, phép nhân cộng, latency, cách đọc bảng kết quả trong paper, sai số giữa các seed và những hạn chế của benchmark.
lessons:
- benchmarks
tags:
- benchmark
- ImageNet
- top-1
- FLOPs
- evaluation
lang: vi
---

> **Bài này trả lời:** khi một paper ghi "76,1% top-1 trên ImageNet" thì con số đó đo thế nào, và khi nào được đem so với con số của mạng khác?
>
> **Nên đọc trước:** [Dataset ảnh: ground truth, cách đánh nhãn và định dạng nhãn](/blog/image-datasets/).

## Định nghĩa benchmark

**Benchmark** là một bài thi chung cho các mô hình, gồm ba phần được giữ cố định:

1. **Dữ liệu cố định:** cùng ảnh, cùng nhãn, cùng cách chia train, validation, test.
2. **Độ đo cố định:** cùng một công thức chấm điểm.
3. **Cách chạy cố định** (protocol): cỡ ảnh đưa vào, mỗi ảnh cho dự đoán mấy lần, có được dùng thêm dữ liệu ngoài không.

![Hình 1: ba phần của một benchmark. Chỉ khi cả ba giống nhau thì chênh lệch điểm mới nói lên chênh lệch giữa hai mạng.](figures/benchmark-parts.png)

Ví dụ mạng A đạt 90% trên 1 000 ảnh tự chụp, mạng B đạt 85% trên một bộ ảnh khác. Không kết luận được gì, vì bộ ảnh của A có thể dễ hơn. Cho cả hai chạy trên cùng một bộ ảnh, chấm cùng một cách, thì 5 điểm chênh lệch mới có nghĩa.

Dataset và benchmark không phải là một. ImageNet là dataset. "Top-1 accuracy trên 50 000 ảnh validation của ImageNet, mỗi ảnh cắt một ô $224 \times 224$ ở giữa" là một benchmark.

Bài này nhắc tên vài mạng như ResNet-50 hay RegNet để có số liệu thật. Chưa cần biết chúng được thiết kế thế nào, chỉ cần coi mỗi tên là một CNN.

## Độ đo cho classification

**Accuracy** là tỉ lệ ảnh được phân loại đúng. **Error** là tỉ lệ sai, nên $\text{error} = 1 - \text{accuracy}$. Paper cũ hay ghi error, paper mới hay ghi accuracy. Trước khi so phải đổi về cùng một loại: error 23,87% và accuracy 76,13% là cùng một kết quả.

Khi có nhiều lớp, người ta tách thành hai độ đo:

- **Top-1 accuracy:** lớp có điểm cao nhất phải là lớp đúng. Đây chính là accuracy thông thường.
- **Top-5 accuracy:** lớp đúng nằm trong 5 lớp có điểm cao nhất là được tính đúng.

Top-5 ra đời vì ảnh ImageNet có thể chứa nhiều vật nhưng chỉ được ghi một nhãn, và nhiều lớp rất giống nhau, ví dụ các giống chó. Một nhóm nghiên cứu gán lại nhãn cho tập validation và thấy khoảng 29% số ảnh được gán lại có nhiều vật, hoặc thuộc lớp có nhiều tên gọi trùng nghĩa. Top-1 phạt mô hình khi nó nêu đúng một vật khác trong ảnh, top-5 thì nhẹ tay hơn.

![Hình 2: xác suất mô hình cho ra với ba ảnh, bài toán có 7 lớp. Thanh xanh lá là lớp đúng, vùng xám là 5 lớp cao nhất.](figures/top1-top5.png)

**Tính tay** với ba ảnh ở hình 2:

| Ảnh | Lớp đúng | Thứ hạng của lớp đúng | Top-1 | Top-5 |
|---|---|---|---|---|
| 1 | tách | 1 | đúng | đúng |
| 2 | muỗng | 2 | sai | đúng |
| 3 | chai | 7 | sai | sai |

Top-1 accuracy là $1/3 \approx 33{,}3\%$, top-5 accuracy là $2/3 \approx 66{,}7\%$. Top-5 không bao giờ thấp hơn top-1. Số lớp càng ít thì top-5 càng dễ: với 10 lớp, đoán bừa đã được 50%, nên MNIST và CIFAR-10 chỉ dùng top-1.

Tập mất cân bằng lớp thì accuracy đánh lừa người đọc. Lúc đó cần precision, recall và F1, đã nói ở bài Evaluation metrics.

## Độ đo chi phí

Hai mạng cùng accuracy thì mạng rẻ hơn tốt hơn. "Rẻ" có nhiều nghĩa, và mỗi nghĩa có một độ đo:

| Độ đo | Ý nghĩa | Phụ thuộc máy |
|---|---|---|
| Số tham số | số trọng số và bias phải học và lưu | không |
| Phép nhân cộng (MACs) | khối lượng tính toán cho một ảnh | không |
| Latency | thời gian từ lúc đưa ảnh vào tới lúc có kết quả | có |
| Throughput | số ảnh xử lý được trong một giây | có |
| Bộ nhớ | RAM hoặc VRAM cần khi chạy | một phần |

### Phép nhân cộng

Một **phép nhân cộng** (multiply-accumulate, viết tắt MAC hoặc MAdd) là nhân hai số rồi cộng vào tổng đang có: $s \leftarrow s + w \cdot x$. Đây là việc mà lớp tích chập và lớp fully connected lặp đi lặp lại.

Với lớp tích chập, mỗi giá trị đầu ra cần $F \times F \times D_{in}$ phép nhân cộng, và có $W_{out} \times H_{out} \times K$ giá trị đầu ra:

$$
\text{MACs} = F \times F \times D_{in} \times K \times W_{out} \times H_{out}.
$$

$F$ là cạnh nhân lọc, $D_{in}$ là số kênh vào, $K$ là số nhân lọc. Ví dụ lớp conv $3 \times 3$, 64 kênh vào, 128 kênh ra, đầu ra $56 \times 56$:

- Tham số: $3 \times 3 \times 64 \times 128 + 128 = 73\,856$.
- Phép nhân cộng: $3 \times 3 \times 64 \times 128 \times 56 \times 56 = 231\,211\,008$, khoảng 0,23 tỉ.

Mỗi trọng số được dùng lại ở $56 \times 56 = 3136$ vị trí, nên phép tính nhiều gấp hơn 3000 lần số tham số. Lớp fully connected thì mỗi trọng số chỉ dùng một lần, số phép nhân cộng bằng số trọng số. Vì vậy hai độ đo này không thay thế nhau: phần conv thường chiếm phần lớn phép tính, phần fully connected có thể chiếm phần lớn tham số.

### MACs và FLOPs

**FLOPs** (floating point operations) là số phép tính trên số thực. Một phép nhân cộng gồm một phép nhân và một phép cộng, nên theo đúng nghĩa thì

$$
\text{FLOPs} \approx 2 \times \text{MACs}.
$$

Nhưng nhiều paper gọi số phép nhân cộng là FLOPs, trong đó có paper ResNet. Vì vậy cùng một mạng có thể được ghi 4,1 tỉ ở chỗ này và 8,2 tỉ ở chỗ khác. Ví dụ với ResNet-50, con số GFLOPS mà torchvision ghi thực ra là số phép nhân cộng, còn bộ đếm FLOPs của PyTorch tính nhân và cộng riêng nên gấp đúng 2 lần.

Trước khi so chi phí của hai mạng, phải xem hai con số có cùng cách đếm không. Các bài sau trong chuỗi đều dùng **phép nhân cộng**.

### Latency và throughput

- **Latency** quan trọng khi cần trả lời ngay từng ảnh, ví dụ camera trên xe.
- **Throughput** quan trọng khi có sẵn nhiều ảnh, ví dụ gán nhãn cho cả kho ảnh.

Ví dụ một batch 32 ảnh chạy mất 80 ms. Throughput là $32 / 0{,}08 = 400$ ảnh mỗi giây, nhưng ảnh nào cũng phải đợi đủ 80 ms mới có kết quả. Batch lớn thường làm throughput tăng và latency cũng tăng.

Khi đo latency nên chạy nháp vài lần trước, lấy trung vị của nhiều lần đo, và trên GPU phải chờ GPU tính xong rồi mới đọc đồng hồ.

Số phép nhân cộng chỉ là ước lượng của tốc độ. Hai mạng cùng số phép tính có thể chạy nhanh chậm khác nhau, do thời gian đọc ghi bộ nhớ và do phần cứng chạy song song tốt hay không. Vì vậy số latency chỉ có nghĩa khi kèm tên máy, batch size và cỡ ảnh.

### Bộ nhớ

Phần dễ tính là tham số. Mỗi số thực 32 bit chiếm 4 byte, nên ResNet-50 với 25,56 triệu tham số cần khoảng $25{,}56 \times 4 \approx 102$ MB. Khi chạy còn phải giữ các feature map. Khi train thì tốn hơn nhiều, vì phải giữ feature map của mọi lớp để lan truyền ngược, cộng với gradient và các biến phụ của optimizer. Bài [Gradient accumulation và checkpointing](/blog/gradient-accumulation-checkpointing/) nói về cách giảm phần này.

## Độ đo cho các bài toán khác

**Detection dùng mAP** (mean average precision). Mỗi khung dự đoán được coi là đúng nếu cùng lớp với một vật thật và có **IoU** với khung thật vượt một ngưỡng. IoU là diện tích phần chung chia diện tích phần hợp, đã tính tay ở [bài trước](/blog/image-datasets/#độ-đồng-thuận-giữa-người-đánh-nhãn). Từ các khung đúng và sai, vẽ đường precision theo recall của mỗi lớp, lấy diện tích dưới đường đó là AP, rồi lấy trung bình trên các lớp là mAP. Ngưỡng IoU phải ghi rõ: Pascal VOC dùng 0,5, còn COCO lấy trung bình trên 10 ngưỡng từ 0,5 tới 0,95. Cùng một mô hình thì mAP kiểu COCO thấp hơn, nên không so hai loại với nhau.

**Segmentation dùng mIoU hoặc Dice.** IoU tính trên tập pixel của từng lớp rồi lấy trung bình các lớp thành **mIoU**. **Dice** bằng hai lần phần chung chia cho tổng số pixel của hai mask, luôn lớn hơn hoặc bằng IoU trên cùng một cặp mask. Ví dụ hai mask 100 pixel, trùng nhau 50 pixel: IoU là $50/150 \approx 0{,}33$, Dice là $100/200 = 0{,}5$. Công thức và quan hệ giữa hai độ đo nằm ở bài Evaluation metrics.

## Cách đọc bảng kết quả

Cùng một mạng có thể có nhiều con số khác nhau. Dưới đây là ResNet-50 trên ImageNet validation:

| Nguồn | Cách train | Cách đánh giá | Top-1 accuracy |
|---|---|---|---|
| torchvision, bộ trọng số V1 | công thức cũ, 90 epoch | single-crop | 76,13% |
| Paper ResNet | công thức của paper | 10-crop | 77,15% |
| Paper ResNet | công thức của paper | nhiều cỡ ảnh, lấy trung bình | 79,26% |
| torchvision, bộ trọng số V2 | công thức mới, 600 epoch | single-crop | 80,86% |

Kiến trúc giống nhau, chỉ khác cách train và cách đánh giá, mà chênh tới 4,7 điểm phần trăm. Một mạng mới "hơn ResNet-50 hai điểm" vì vậy chưa nói lên gì, cho tới khi biết đang so với dòng nào. Các mục dưới đây là những điều cần kiểm tra.

### Một mạng hay nhiều mạng

**Ensemble** là train nhiều mạng rồi lấy trung bình dự đoán của chúng. Các mạng sai ở những ảnh khác nhau nên trung bình thường tốt hơn từng mạng. Với ResNet, một mạng tốt nhất có top-5 error 4,49% trên validation, còn ensemble đạt 3,57% trên tập test. Gộp 6 mạng thì chi phí cũng gấp khoảng 6 lần, nên không so kết quả ensemble với một mạng đơn.

### Số lần cắt mỗi ảnh

Ảnh có nhiều kích thước, còn mạng thường nhận ảnh vuông $224 \times 224$. Ta phóng ảnh sao cho cạnh ngắn bằng 256 rồi cắt.

![Hình 3: single-crop và 10-crop trên một ảnh. Ảnh gốc: Rachel Michetti, CC0, có sẵn trong scikit-image.](figures/ten-crop.png)

- **Single-crop** (hoặc center crop): cắt một ô ở giữa, mạng chạy một lần.
- **10-crop:** cắt 4 góc và ô giữa, thêm bản lật ngang của cả 5 ô, rồi lấy trung bình 10 dự đoán. Lấy trung bình làm dự đoán ổn định hơn nên accuracy thường tăng nhẹ, đổi lại mạng phải chạy 10 lần.

Bảng ghi số phép nhân cộng thường tính cho **một** lần chạy. Nếu accuracy đo bằng 10-crop thì chi phí thật gấp 10 lần con số đó.

### Cỡ ảnh và dữ liệu train thêm

Ảnh to hơn thường cho accuracy cao hơn vì thấy được chi tiết nhỏ, nhưng phép tính tăng theo diện tích. **Extra data** là dữ liệu ngoài tập train của benchmark, thường dùng để **pretrain**: train mạng trên dữ liệu đó trước, rồi lấy trọng số thu được làm điểm bắt đầu khi train trên ImageNet.

Ba bộ trọng số trong torchvision của cùng một mạng, RegNetY-16GF. SWAG là tên các bộ trọng số đã pretrain trên một tập ảnh lớn ngoài ImageNet:

| Bộ trọng số | Pretrain bằng dữ liệu ngoài | Cỡ ảnh | Top-1 | Phép nhân cộng |
|---|---|---|---|---|
| V2 | không | 224 | 82,89% | 15,9 tỉ |
| SWAG, chỉ train lại lớp cuối | có | 224 | 83,98% | 15,9 tỉ |
| SWAG, train lại toàn mạng | có | 384 | 86,01% | 46,7 tỉ |

Mạng không đổi mà tăng 3,1 điểm từ dòng đầu tới dòng cuối, nhờ thêm dữ liệu, ảnh lớn hơn và chi phí gấp gần 3 lần. Paper thường đánh dấu các dòng có extra data hoặc tách thành bảng riêng.

### Công thức train

**Công thức train** (training recipe) gồm số epoch, learning rate schedule, augmentation, regularization. Hai bộ trọng số V1 và V2 của ResNet-50 là ví dụ rõ nhất: cùng kiến trúc, cùng 25,56 triệu tham số, cùng 4,09 tỉ phép nhân cộng, cách nhau 4,73 điểm. V2 train 600 epoch thay cho 90, augmentation mạnh hơn, chỉnh lại weight decay và learning rate, thêm vài kỹ thuật khác. V2 còn đổi cách resize ảnh lúc đánh giá, từ cạnh ngắn 256 sang 232, đóng góp khoảng 0,2 điểm.

Hệ quả khi đọc paper: mạng mới train bằng công thức mới, đem so với con số cũ của mạng cũ, thì không biết phần hơn đến từ kiến trúc hay từ cách train. So sánh công bằng phải train cả hai bằng cùng một công thức.

### Validation hay test

Nhãn test của ImageNet không được công bố, nên phần lớn paper báo kết quả trên 50 000 ảnh **validation**. Tập này cũng hay được dùng để chọn siêu tham số, nên con số có thể hơi cao hơn thực tế. Kết quả trên test phải nộp lên máy chủ chấm. Khi so sánh, hai con số phải cùng là validation hoặc cùng là test. Vai trò của từng tập đã nói ở bài Dataset splits.

## Sai số giữa các lần train

Train lại đúng mạng đó với cùng dữ liệu nhưng khác **seed** (số khởi đầu của bộ sinh ngẫu nhiên) thì kết quả cũng khác, vì trọng số ban đầu và thứ tự các batch thay đổi. Đo thử trên bộ `digits` của scikit-learn (1 797 ảnh chữ số $8 \times 8$) với hai CNN nhỏ chỉ khác nhau số kênh: mạng A có 8 kênh, mạng B có 12 kênh, train trên 1 400 ảnh và test trên 397 ảnh.

![Hình 4: test accuracy của hai mạng, mỗi mạng 10 seed. Vạch đậm là trung bình, vùng tô rộng một độ lệch chuẩn về mỗi phía.](figures/seed-variation.png)

Trung bình thì B hơn A 1,4 điểm. Nhưng hai dải chồng lên nhau: nếu mỗi mạng chỉ train một lần thì có khoảng 15% khả năng A cho điểm cao hơn, và ta kết luận ngược. Chỉ nhìn seed 9, A đạt 91,2% còn B đạt 89,4%.

Cách báo cáo nên dùng là trung bình và độ lệch chuẩn của vài seed, ví dụ $91{,}2 \pm 1{,}0$. Chênh lệch nhỏ hơn hoặc xấp xỉ độ lệch chuẩn thì chưa đủ để kết luận từ một lần chạy. Các số của torchvision cũng cần đọc cẩn thận: nhóm này cho biết bảng công thức train V2 của họ ghi kết quả tốt nhất trong 3 lần chạy (trừ vài dòng có chú thích riêng), không phải trung bình.

Ngoài seed còn có sai số do tập test hữu hạn. Với accuracy $p$ đo trên $n$ ảnh, sai số chuẩn là $\sqrt{p(1-p)/n}$. Ở đây $n = 397$ và $p \approx 0{,}91$ nên sai số khoảng 1,4 điểm. Trên ImageNet validation với $n = 50\,000$ và $p = 0{,}76$, sai số chỉ khoảng 0,2 điểm. Tập test lớn cho phép phân biệt những chênh lệch nhỏ hơn.

## Accuracy và chi phí trên cùng một biểu đồ

Bảng một cột accuracy không cho biết mạng nào hiệu quả. Biểu đồ accuracy theo chi phí thì có.

![Hình 5: top-1 accuracy theo số phép nhân cộng của các mạng trong torchvision. Mỗi điểm là một mạng, đường nối các phiên bản cùng họ. Mũi tên là ResNet-50 khi đổi công thức train.](figures/accuracy-vs-macs.png)

Cách đọc hình 5:

- **Góc trên bên trái là tốt nhất:** chính xác và rẻ. Mạng A tốt hơn hẳn mạng B nếu A nằm phía trên và bên trái B.
- **Trục ngang là thang log.** Mỗi khoảng từ 1 tới 10 là gấp 10 lần chi phí. Các đường đi lên thoải dần: từ EfficientNet-B4 tới B7 tốn thêm gần 9 lần phép tính mà chỉ thêm 0,7 điểm.
- **VGG tốn hơn ResNet mà accuracy thấp hơn.** Các điểm VGG trong hình là bản có thêm BatchNorm. VGG-19 cần 19,6 tỉ phép nhân cộng để đạt 74,2%, ResNet-50 bản V1 cần 4,1 tỉ để đạt 76,1%.
- **Mũi tên cao 4,7 điểm.** Đổi công thức train tăng nhiều hơn cả việc chuyển từ ResNet-50 lên ResNet-152 với công thức cũ (2,2 điểm, tốn gấp 2,8 lần phép tính).

Hình này cũng mắc đúng những vấn đề ở mục trước. Các mạng được train bằng những công thức khác nhau, và các bản EfficientNet lớn dùng ảnh tới $600 \times 600$ trong khi ResNet dùng $224 \times 224$. Nó cho thấy xu hướng chung, không đủ để kết luận kiến trúc nào hơn khi hai điểm nằm gần nhau.

## Hạn chế của benchmark

### Overfit vào tập test

Mỗi lần thử một mô hình trên tập test rồi giữ lại mô hình tốt nhất là một lần chọn theo tập test. Thử đủ nhiều thì sẽ có mô hình điểm cao nhờ may mắn. Ví dụ cực đoan: các "mô hình" chỉ đoán bừa giữa hai lớp, nên accuracy thật luôn là 50%.

![Hình 6: điểm của mô hình tốt nhất khi thử ngày càng nhiều mô hình đoán bừa trên cùng một tập test 200 ảnh, trung bình trên 500 lần mô phỏng.](figures/test-reuse.png)

Đây là lý do nhiều benchmark giấu nhãn test và giới hạn số lần nộp bài. Với dữ liệu của mình thì chọn mô hình bằng validation và chỉ chạm vào test một lần ở cuối.

Mức độ thực tế nhẹ hơn ví dụ này. Năm 2019, một nhóm tạo tập test mới cho CIFAR-10 và ImageNet theo đúng quy trình cũ, rồi chấm lại nhiều mô hình đã công bố. Accuracy giảm 3 tới 15 điểm trên CIFAR-10 và 11 tới 14 điểm trên ImageNet, nhưng mô hình tốt trên tập cũ nhìn chung vẫn tốt trên tập mới. Các tác giả cho rằng nguyên nhân chính là ảnh mới khó hơn một chút, không phải do cả cộng đồng overfit vào tập test.

### Nhãn sai

Ít nhất 6% nhãn validation của ImageNet bị ước lượng là sai. Khi các mạng đã ở mức trên 80%, chênh lệch nửa điểm có thể đến từ việc mạng nào đoán trùng với nhãn sai nhiều hơn. Nghiên cứu đưa ra ước lượng này còn chấm lại các mạng bằng nhãn đã sửa. Nếu tỉ lệ ảnh từng bị gán sai trong tập test tăng thêm 6%, ResNet-18, mạng nhỏ hơn, sẽ vượt ResNet-50.

### Khác với dữ liệu thật

Ảnh trong ImageNet và COCO phần lớn là ảnh người dùng chụp rồi đăng lên mạng. Ảnh X-quang, ảnh vệ tinh hay ảnh từ camera trong nhà máy có góc chụp, ánh sáng và vật rất khác. Mạng đứng đầu ImageNet chưa chắc đứng đầu trên dữ liệu của mình, nên benchmark dùng để chọn ra vài ứng viên, rồi so lại chúng trên một tập validation lấy từ đúng bài toán đang làm.

### Danh sách kiểm tra khi so hai con số

1. Cùng tập dữ liệu và cùng split?
2. Cùng độ đo? Top-1 hay top-5, accuracy hay error, mAP ở ngưỡng IoU nào?
3. Một mạng hay ensemble?
4. Single-crop hay nhiều lần cắt, cỡ ảnh bao nhiêu?
5. Có dùng thêm dữ liệu ngoài không?
6. Công thức train có giống nhau không?
7. Chi phí đếm bằng phép nhân cộng hay FLOPs?
8. Chênh lệch có lớn hơn sai số giữa các seed không?

**Bài tiếp theo:** [LeNet-5 và AlexNet](/blog/lenet-alexnet/). Bảng kết quả của hai mạng này trên MNIST và ImageNet đọc được bằng danh sách trên.

## Tham khảo

- K. He và cộng sự, [*Deep Residual Learning for Image Recognition*](https://arxiv.org/pdf/1512.03385), 2015. Kết quả 10-crop, nhiều cỡ ảnh, ensemble, và cách gọi phép nhân cộng là FLOPs.
- torchvision, [Models and pre-trained weights](https://docs.pytorch.org/vision/main/models). Accuracy, số tham số và số phép tính của các bộ trọng số, đọc từ metadata của phiên bản 0.29.
- V. Vryniotis, [*How to Train State-Of-The-Art Models Using TorchVision's Latest Primitives*](https://pytorch.org/blog/how-to-train-state-of-the-art-models-using-torchvision-latest-primitives/), 2021. Công thức train V2 của ResNet-50.
- L. Beyer và cộng sự, [*Are we done with ImageNet?*](https://arxiv.org/pdf/2006.07159), 2020. Ảnh có nhiều nhãn hợp lý.
- B. Recht và cộng sự, [*Do ImageNet Classifiers Generalize to ImageNet?*](https://arxiv.org/abs/1902.10811), 2019. Tập test mới cho CIFAR-10 và ImageNet.
- C. Northcutt, A. Athalye, J. Mueller, [*Pervasive Label Errors in Test Sets Destabilize Machine Learning Benchmarks*](https://arxiv.org/abs/2103.14749), 2021.
- COCO, [cách tính AP](https://raw.githubusercontent.com/cocodataset/cocodataset.github.io/master/dataset/detection-eval.htm). M. Everingham và cộng sự, [*The Pascal Visual Object Classes Challenge: A Retrospective*](https://homepages.inf.ed.ac.uk/ckiw/postscript/ijcv_voc14.pdf), 2015.
- Ảnh tách cà phê: Rachel Michetti, Pikolo Espresso Bar, CC0, lấy từ `skimage.data.coffee()`.
