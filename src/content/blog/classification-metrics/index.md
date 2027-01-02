---
title: Confusion matrix, precision, recall, F1 và PR curve
date: '2027-01-02'
summary: Bốn loại kết quả của bộ phân loại, precision, recall, F1, cách lấy trung bình khi có nhiều lớp, và PR curve để chọn ngưỡng.
lessons:
- classification-metrics
tags:
- metrics
- confusion matrix
- precision
- recall
- F1
lang: vi
---

> **Bài này trả lời:** accuracy cao mà mô hình vẫn vô dụng thì nhìn vào đâu?
>
> **Nên đọc trước:** [Loss function](/blog/loss-functions/).

## Vì sao accuracy chưa đủ

**Accuracy** là tỉ lệ dự đoán đúng. Xét bài toán kiểm tra gạch: trong 100 ảnh có 95 ảnh tốt và 5 ảnh lỗi. Một mô hình luôn trả lời "tốt" đạt accuracy 95% mà không phát hiện được lỗi nào. Lớp đông lấn át con số này, nên ta phải đếm riêng từng kiểu đúng và sai.

## Confusion matrix

Gọi lớp cần tìm là **positive** (ở đây là ảnh lỗi), lớp còn lại là **negative**. Mỗi dự đoán rơi vào đúng một trong bốn ô:

| | Đoán lỗi | Đoán tốt |
|---|---|---|
| **Thật sự lỗi** | TP (true positive): bắt được lỗi | FN (false negative): bỏ sót lỗi |
| **Thật sự tốt** | FP (false positive): báo động nhầm | TN (true negative): cho qua đúng |

Bảng đếm số ảnh trong bốn ô này gọi là **confusion matrix**. Bài này đặt hàng là nhãn thật, cột là dự đoán, giống `sklearn`.

Cách đọc tên: chữ sau là mô hình **đoán** gì (P hay N), chữ trước là đoán đó **đúng hay sai** (T hay F).

## Precision, recall và F1

Các độ đo đều là tỉ số từ bốn số trên. Chúng khác nhau ở mẫu số, tức là ở câu hỏi đang hỏi.

**Precision** chia theo **cột** "đoán lỗi": trong những lần mô hình báo lỗi, bao nhiêu lần đúng?

$$
\text{Precision} = \frac{TP}{TP + FP}
$$

**Recall** chia theo **hàng** "thật sự lỗi": trong những ảnh lỗi thật, mô hình bắt được bao nhiêu?

$$
\text{Recall} = \frac{TP}{TP + FN}
$$

Không đọc riêng một số. Báo lỗi cho mọi ảnh thì recall bằng 1, chỉ báo một ảnh rõ nhất thì precision có thể bằng 1.

**F1** gộp precision ($P$) và recall ($R$) bằng trung bình điều hòa:

$$
F_1 = \frac{2PR}{P + R} = \frac{2\,TP}{2\,TP + FP + FN}
$$

Trung bình điều hòa bị kéo về số nhỏ hơn. Với $P = 1$, $R = 0{,}1$, trung bình cộng là 0,55, còn $F_1 \approx 0{,}18$. F1 chỉ cao khi cả precision và recall cùng cao. F1 không dùng tới TN.

Khi bỏ sót và báo nhầm có cái giá khác nhau, dùng $F_\beta = \dfrac{(1+\beta^2)PR}{\beta^2 P + R}$, trong đó recall được coi trọng gấp $\beta$ lần precision.

Hai độ đo khác hay gặp: accuracy là $(TP + TN)$ chia cho tổng số ảnh, **specificity** là $TN / (TN + FP)$, tức recall của lớp negative.

## Nhiều lớp và cách lấy trung bình

Với nhiều lớp, ta lần lượt coi từng lớp là positive, các lớp còn lại là negative (one-vs-rest). Với lớp $c$: TP là ô trên đường chéo, FP là phần còn lại của **cột** $c$, FN là phần còn lại của **hàng** $c$.

Ví dụ 120 ảnh, 3 lớp: tốt, rỗ (một loại lỗ nhỏ) và nứt.

| Thật ↓ / Đoán → | Tốt | Rỗ | Nứt | Số ảnh thật |
|---|---|---|---|---|
| **Tốt** | 80 | 6 | 4 | 90 |
| **Rỗ** | 3 | 12 | 1 | 16 |
| **Nứt** | 5 | 2 | 7 | 14 |

| Lớp | Precision | Recall | F1 |
|---|---|---|---|
| Tốt | $80/88 = 0{,}909$ | $80/90 = 0{,}889$ | 0,899 |
| Rỗ | $12/20 = 0{,}600$ | $12/16 = 0{,}750$ | 0,667 |
| Nứt | $7/12 = 0{,}583$ | $7/14 = 0{,}500$ | 0,538 |

Có ba cách gộp F1 của các lớp:

| Cách | Tính | Kết quả ở ví dụ | Ý nghĩa |
|---|---|---|---|
| **Macro** | trung bình cộng F1 các lớp | 0,701 | mỗi lớp nặng như nhau, lớp hiếm làm kém là thấy ngay |
| **Weighted** | trung bình theo số ảnh của mỗi lớp | 0,826 | lớp đông chi phối |
| **Micro** | cộng TP, FP, FN của mọi lớp rồi mới tính | 0,825 | khi mỗi ảnh có đúng một nhãn, bằng accuracy |

Accuracy 82,5% trông ổn, nhưng mô hình bỏ sót một nửa số vết nứt, và 5 trong 7 vết bị sót được coi là gạch tốt. Macro F1 và bảng theo từng lớp cho thấy điều này. Khi báo cáo, đưa cả confusion matrix để biết lớp nào bị nhầm thành lớp nào.

## Ngưỡng và PR curve

Mô hình thường trả về một **điểm số** cho mỗi ảnh, ví dụ xác suất ảnh bị lỗi. Ta chọn ngưỡng $\tau$: điểm từ $\tau$ trở lên thì báo lỗi. Mỗi $\tau$ cho một confusion matrix khác, nên precision và recall thuộc về cặp (mô hình, ngưỡng).

Ví dụ 10 ảnh, 5 ảnh lỗi, xếp theo điểm từ cao xuống. Mỗi hàng đặt $\tau$ bằng điểm của ảnh đó:

| Điểm | Nhãn thật | TP | FP | Precision | Recall |
|---|---|---|---|---|---|
| 0,95 | lỗi | 1 | 0 | 1,00 | 0,2 |
| 0,90 | lỗi | 2 | 0 | 1,00 | 0,4 |
| 0,85 | tốt | 2 | 1 | 0,67 | 0,4 |
| 0,80 | lỗi | 3 | 1 | 0,75 | 0,6 |
| 0,70 | lỗi | 4 | 1 | 0,80 | 0,8 |
| 0,60 | tốt | 4 | 2 | 0,67 | 0,8 |
| 0,55 | tốt | 4 | 3 | 0,57 | 0,8 |
| 0,40 | lỗi | 5 | 3 | 0,63 | 1,0 |
| 0,30 | tốt | 5 | 4 | 0,56 | 1,0 |
| 0,20 | tốt | 5 | 5 | 0,50 | 1,0 |

Hạ $\tau$ thì nhiều ảnh bị báo lỗi hơn. Recall chỉ có thể tăng hoặc giữ nguyên. Precision lên xuống: tăng khi ảnh mới thêm là ảnh lỗi, giảm khi là ảnh tốt.

**PR curve** là đường nối các điểm (recall, precision) khi cho $\tau$ chạy.

![Hình 1: PR curve của ví dụ 10 ảnh. Đường nét đứt là mức của bộ đoán ngẫu nhiên, bằng tỉ lệ ảnh lỗi trong dữ liệu.](figures/pr-curve.png)

**Average precision (AP)** tóm tắt đường này thành một số: lấy precision tại mỗi chỗ recall tăng, nhân với mức tăng.

$$
AP = \sum_k (R_k - R_{k-1})\,P_k = 0{,}2 \cdot (1 + 1 + 0{,}75 + 0{,}8 + 0{,}625) = 0{,}835
$$

AP không phụ thuộc ngưỡng nào. Nó đo mô hình **xếp** ảnh lỗi lên trên ảnh tốt giỏi tới đâu, và bằng 1 khi mọi ảnh lỗi đứng trên mọi ảnh tốt. mAP trong phát hiện vật thể được xây trên AP.

Khi dữ liệu mất cân bằng, PR curve nói nhiều hơn ROC curve, tức đường vẽ recall theo tỉ lệ báo nhầm $FPR = FP / (FP + TN)$ khi cho $\tau$ chạy. ROC dùng tỉ lệ báo nhầm, chia cho số ảnh tốt rất lớn, nên nhiều lần báo nhầm vẫn thành tỉ lệ nhỏ. Precision chia cho số lần báo lỗi nên lộ ra ngay.

**Chọn ngưỡng trên tập validation, không chọn trên tập test.** Thử nhiều ngưỡng trên test rồi giữ cái tốt nhất thì điểm test cao hơn thực tế. Cách làm thường gặp:

1. Đặt yêu cầu từ bài toán, ví dụ recall ít nhất 0,8 vì để lọt lỗi rất tốn.
2. Trong các ngưỡng đạt yêu cầu trên validation, lấy ngưỡng có precision cao nhất. Ở bảng trên là $\tau = 0{,}70$.
3. Giữ nguyên $\tau$, chạy test một lần và báo cáo.

Không có yêu cầu cứng thì chọn $\tau$ cho F1 trên validation lớn nhất.

## Dễ nhầm

- Chỉ báo accuracy trên dữ liệu mất cân bằng.
- Chỉ báo recall: báo lỗi cho mọi ảnh cũng được recall 1.
- Tăng ngưỡng thì FN (ảnh lỗi bị coi là tốt) chỉ có thể tăng hoặc giữ nguyên. TN là dự đoán đúng, không phải một loại lỗi.
- Đọc FP của một lớp theo hàng: FP nằm ở **cột**, FN nằm ở **hàng**.

## Tham khảo

- scikit-learn User Guide, mục *Model evaluation*.
- CS231n, ghi chú về validation set.
