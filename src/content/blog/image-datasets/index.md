---
title: 'Dataset ảnh: ground truth, cách đánh nhãn và định dạng nhãn'
date: '2026-12-30'
summary: Dataset ảnh gồm những gì, ground truth là gì và sai ở đâu, bốn kiểu nhãn thường gặp, quy trình đánh nhãn, các định dạng ImageFolder, CSV, VOC, COCO, YOLO, mask PNG, và cách dùng một tập có sẵn.
lessons:
- image-datasets
tags:
- dataset
- ground truth
- annotation
- COCO
- YOLO
- Pascal VOC
- pytorch
lang: vi
---

> **Bài này trả lời:** nhãn của một ảnh trông ra sao, do ai làm ra, lưu trong file thế nào, và COCO là gì?
>
> **Nên đọc trước:** Convolution, parameter sharing, pooling và receptive field.

## Dataset, mẫu, nhãn và ground truth

- **Dataset** (tập dữ liệu) là một tập hợp các ví dụ dùng để train và đánh giá mô hình.
- **Mẫu** (sample) là một ví dụ trong tập. Với bài toán phân loại ảnh, một mẫu là một ảnh kèm nhãn của nó.
- **Nhãn** (label, annotation) là câu trả lời gắn với mẫu, ví dụ "ảnh này là số 5".
- **Ground truth** là câu trả lời được coi là đúng để so với dự đoán của mô hình. Loss lúc train và accuracy lúc đánh giá đều tính bằng cách so dự đoán với ground truth.

Ví dụ một ảnh có ground truth là "tách", mô hình đoán "bát" thì mẫu đó bị tính là sai. Mô hình không có cách nào biết sự thật ngoài nhãn được cho. Nếu nhãn ghi nhầm, mô hình học theo cái nhầm đó, và khi chấm điểm thì một dự đoán đúng lại bị tính sai.

Trong ảnh, ground truth thường do người gán. Một số trường hợp lấy được từ thiết bị đo, ví dụ khoảng cách từ camera tới vật đo bằng cảm biến.

## Các kiểu nhãn theo bài toán

Mỗi bài toán hỏi một câu khác nhau về ảnh, nên cần một kiểu nhãn khác nhau.

![Hình 1: bốn kiểu nhãn trên cùng một ảnh. Ảnh gốc: Rachel Michetti, CC0, có sẵn trong scikit-image. Nhãn trong hình được gán riêng để minh họa.](figures/label-types.png)

| Bài toán | Câu hỏi | Nhãn của ảnh trong hình 1 |
|---|---|---|
| **Classification** | Ảnh này thuộc lớp nào? | một số: lớp "cup" |
| **Object detection** | Có những vật gì, nằm ở đâu? | 2 vật, mỗi vật một lớp và một **bounding box** (khung chữ nhật bao quanh vật) |
| **Segmentation** | Pixel nào thuộc vật nào? | một **mask**: mảng cùng cỡ với ảnh, mỗi phần tử là lớp của pixel đó |
| **Keypoint** | Các điểm mốc của vật ở đâu? | 4 điểm trên cái muỗng, mỗi điểm có tọa độ và cờ cho biết có bị che không |

Từ trên xuống, nhãn càng chi tiết thì càng tốn công. Với ảnh $600 \times 400$, nhãn classification là 1 số, nhãn detection là $2 \times 5 = 10$ số, còn mask là 240 000 số.

Ba điều nhìn thấy ngay trong hình 1:

- **Nhãn classification bỏ sót thông tin.** Ảnh có cả tách, muỗng và đĩa, nhưng chỉ được ghi một lớp. Mô hình trả lời "muỗng" sẽ bị tính là sai.
- **Vật bị che vẫn phải gán.** Cán muỗng bị tách che một đoạn. Bounding box bao cả hai phần nhìn thấy, mask của muỗng tách thành hai mảnh, còn điểm "giữa cán" được đánh dấu là bị che.
- **Danh sách lớp do người làm tập quyết định.** Cái đĩa đỏ không có nhãn vì danh sách lớp ở đây chỉ gồm tách và muỗng. Vật ngoài danh sách được coi là nền.

Segmentation còn chia hai loại. **Semantic segmentation** chỉ ghi lớp của pixel, nên hai cái tách cạnh nhau có cùng một giá trị. **Instance segmentation** tách riêng từng vật, tách thứ nhất và tách thứ hai là hai mask khác nhau.

Các mạng ở những bài tiếp theo đều làm classification. Ba kiểu nhãn còn lại sẽ gặp lại khi học detection và segmentation.

## Sai sót trong ground truth

Ground truth là câu trả lời **được coi là** đúng, không chắc chắn đúng. Có ba nguồn sai thường gặp:

- **Gán nhầm:** bấm sai lớp, bỏ sót vật.
- **Ảnh mơ hồ:** ảnh mờ, vật quá nhỏ, hoặc một ảnh chứa nhiều vật mà chỉ được chọn một lớp.
- **Quy ước không rõ:** hai người hiểu đề bài khác nhau, mỗi người đều hợp lý theo cách của mình.

Một nghiên cứu năm 2021 kiểm tra lại tập test của 10 bộ dữ liệu phổ biến và ước lượng trung bình ít nhất 3,3% nhãn bị sai. Riêng tập validation của ImageNet là ít nhất 6%.

### Độ đồng thuận giữa người đánh nhãn

Cách phát hiện quy ước không rõ là cho hai người gán cùng một nhóm ảnh rồi đo xem họ giống nhau tới đâu. Với classification, chỉ cần đếm tỉ lệ ảnh mà hai người chọn cùng lớp. Với bounding box, ta dùng **IoU** (intersection over union): diện tích phần chung chia cho diện tích phần hợp của hai khung.

$$
\text{IoU} = \frac{\text{diện tích phần chung}}{\text{diện tích A} + \text{diện tích B} - \text{diện tích phần chung}}
$$

IoU bằng 1 khi hai khung trùng khít, bằng 0 khi không chạm nhau. Phần chung được trừ đi một lần vì nó đã bị đếm hai lần khi cộng hai diện tích.

![Hình 2: khung cái muỗng do hai người vẽ. Bên trái hai người chỉ lệch vài pixel. Bên phải người B chỉ khoanh lòng muỗng và cổ muỗng.](figures/annotator-agreement.png)

Khung của người A rộng 98, cao 258 pixel, diện tích $98 \times 258 = 25\,284$.

- **Bên trái:** khung B là $106 \times 266 = 28\,196$ và chứa trọn khung A, nên phần chung là 25 284 và phần hợp là 28 196. $\text{IoU} = 25\,284 / 28\,196 \approx 0{,}90$.
- **Bên phải:** khung B là $80 \times 128 = 10\,240$ và nằm trọn trong khung A. $\text{IoU} = 10\,240 / 25\,284 \approx 0{,}40$.

Trường hợp trái là sai số khi kéo chuột, gần như không tránh được. Trường hợp phải là bất đồng về định nghĩa: cái muỗng có gồm phần cán bị che một đoạn hay không. Muốn sửa thì phải bổ sung hướng dẫn, ví dụ "khung bao mọi phần nhìn thấy của vật, kể cả khi vật bị che thành nhiều mảnh".

Độ đồng thuận giữa người với người cũng cho biết nên kỳ vọng gì ở mô hình. Nếu hai người cẩn thận chỉ đạt IoU trung bình 0,90 với nhau, mô hình đạt 0,90 đã ngang mức đó, và phần chênh còn lại chủ yếu là nhiễu của nhãn.

## Quy trình đánh nhãn

![Hình 3: các bước đánh nhãn. Hướng dẫn được sửa lại mỗi khi gán thử hoặc kiểm chéo gặp trường hợp chưa rõ.](figures/labeling-workflow.png)

1. **Viết hướng dẫn.** Liệt kê các lớp, định nghĩa từng lớp, kèm ảnh ví dụ đúng và sai. Phần quan trọng nhất là các trường hợp khó: vật bị che, bị cắt ở mép ảnh, quá nhỏ, ảnh phản chiếu.
2. **Gán thử.** Vài người gán cùng một nhóm ảnh nhỏ, đo độ đồng thuận như trên. Thấp thì sửa hướng dẫn rồi gán lại.
3. **Gán nhãn** toàn bộ bằng một công cụ.
4. **Kiểm chéo.** Người khác xem lại nhãn, sửa hoặc trả về. Với Pascal VOC, mỗi ảnh gán xong đều được chuyển cho một người khác kiểm tra.
5. **Chốt phiên bản.** Xuất file nhãn, chia tập và ghi lại những gì đã đổi, để kết quả thí nghiệm luôn gắn với một phiên bản dữ liệu. Phần này xem thêm bài Reproducible data pipeline.

**Công cụ.** Cả ba đều là mã nguồn mở:

| Công cụ | Dùng cho | Ghi chú |
|---|---|---|
| **CVAT** | box, mask, keypoint | chạy trên trình duyệt, xuất được COCO, YOLO, Pascal VOC và mask PNG |
| **Label Studio** | ảnh, văn bản, âm thanh | chạy trên trình duyệt, tự định nghĩa được giao diện gán |
| **labelImg** | bounding box | phần mềm nhỏ trên máy, lưu VOC và YOLO. Đã ngừng phát triển, trang dự án khuyên chuyển sang Label Studio |

**Dùng mô hình gợi ý nhãn** (pre-labeling). Một mô hình đã train đoán nhãn trước, người chỉ xem và sửa. Cách này nhanh hơn gán từ đầu, nhưng người xem dễ chấp nhận gợi ý sai khi nó trông hợp lý. Vì vậy tập test nên được người gán độc lập với mô hình gợi ý. Nếu không, nhãn test nghiêng theo mô hình đó và điểm của nó bị cao hơn thực tế.

**Chi phí** không nhỏ. Tập COCO tốn hơn 70 000 giờ làm việc của người gán, trong đó mỗi ảnh được 8 người xem ở bước xác định có những lớp nào.

## Tọa độ bounding box

Gốc tọa độ của ảnh ở góc trên bên trái, $x$ tăng sang phải, $y$ tăng **xuống dưới**. Một khung chữ nhật cần 4 số, và có ba cách ghi phổ biến:

- **xyxy:** góc trên trái $(x_1, y_1)$ và góc dưới phải $(x_2, y_2)$. Pascal VOC dùng cách này.
- **xywh:** góc trên trái $(x, y)$, chiều rộng $w$ và chiều cao $h$. COCO dùng cách này.
- **cxcywh chuẩn hóa:** tâm $(c_x, c_y)$, rộng và cao, tất cả chia cho kích thước ảnh nên nằm trong khoảng từ 0 tới 1. YOLO, một họ mô hình detection, dùng cách này.

![Hình 4: cùng một khung của cái muỗng, ghi theo ba cách. Ảnh gốc rộng 600, cao 400 pixel, hình chỉ vẽ phần quanh cái muỗng.](figures/box-formats.png)

**Tính tay.** Khung cái muỗng có $x_1 = 326$, $y_1 = 66$, $x_2 = 424$, $y_2 = 324$, ảnh có $W = 600$, $H = 400$.

- xyxy sang xywh: $w = 424 - 326 = 98$ và $h = 324 - 66 = 258$. Kết quả $(326, 66, 98, 258)$.
- xywh sang tâm: $c_x = 326 + 98/2 = 375$ và $c_y = 66 + 258/2 = 195$.
- Chuẩn hóa: chia $c_x, w$ cho $W$ và chia $c_y, h$ cho $H$:

$$
\left(\frac{375}{600}, \frac{195}{400}, \frac{98}{600}, \frac{258}{400}\right) \approx (0{,}625;\ 0{,}4875;\ 0{,}1633;\ 0{,}645).
$$

Tọa độ chuẩn hóa không đổi khi phóng to hay thu nhỏ ảnh, nên không cần sửa file nhãn khi resize ảnh. Đổi lại, muốn ra pixel thì phải biết kích thước ảnh.

**Code.** Phần này chỉ dùng Python thuần. Mỗi khung là một tuple 4 số.

```python
def xyxy_to_xywh(box):
    x1, y1, x2, y2 = box
    return (x1, y1, x2 - x1, y2 - y1)

def xywh_to_yolo(box, W, H):
    x, y, w, h = box
    return ((x + w / 2) / W, (y + h / 2) / H, w / W, h / H)

def yolo_to_xyxy(box, W, H):
    cx, cy, w, h = box
    return ((cx - w / 2) * W, (cy - h / 2) * H, (cx + w / 2) * W, (cy + h / 2) * H)

W, H = 600, 400
spoon = (326, 66, 424, 324)
xywh = xyxy_to_xywh(spoon)
yolo = xywh_to_yolo(xywh, W, H)
back = yolo_to_xyxy(yolo, W, H)
print("xywh:", xywh)
print("yolo:", [round(v, 4) for v in yolo])
print("về lại xyxy:", [round(v, 6) for v in back])
```

Kết quả:

```text
xywh: (326, 66, 98, 258)
yolo: [0.625, 0.4875, 0.1633, 0.645]
về lại xyxy: [326.0, 66.0, 424.0, 324.0]
```

- `x1, y1, x2, y2 = box`: tách tuple 4 phần tử ra 4 biến.
- Đổi đi rồi đổi về phải ra đúng khung ban đầu. Đây là cách kiểm tra nhanh nhất khi viết hàm chuyển đổi.

Đọc nhầm định dạng thường không báo lỗi. Bộ số $(326, 66, 98, 258)$ là xywh, nếu hiểu nhầm là xyxy thì $x_2 = 98$ nhỏ hơn $x_1 = 326$, còn thấy được là vô lý. Nhưng với vật ở gần góc trên trái như $(10, 10, 50, 80)$, cả hai cách hiểu đều cho khung hợp lệ và chỉ có vẽ lên ảnh mới phát hiện ra.

```python
def iou(a, b):
    w = min(a[2], b[2]) - max(a[0], b[0])
    h = min(a[3], b[3]) - max(a[1], b[1])
    inter = max(0, w) * max(0, h)
    area = lambda r: (r[2] - r[0]) * (r[3] - r[1])
    return inter / (area(a) + area(b) - inter)

print(f"{iou(spoon, (322, 60, 428, 326)):.2f}")
print(f"{iou(spoon, (326, 196, 406, 324)):.2f}")
```

Kết quả:

```text
0.90
0.40
```

- `iou` nhận hai khung dạng xyxy. Phần chung bắt đầu từ mép trái nằm xa hơn (`max`) và kết thúc ở mép phải nằm gần hơn (`min`).
- `max(0, w)`: hai khung không chạm nhau thì `w` âm, lúc đó phần chung bằng 0.
- `lambda r: ...`: định nghĩa một hàm ngắn trên một dòng.

Hai số in ra khớp với phần tính tay ở hình 2.

## Định dạng nhãn

**Định dạng nhãn** là quy ước ghi nhãn vào file: tên trường, thứ tự các số, một file cho cả tập hay một file cho mỗi ảnh. Cùng một nhãn có thể ghi theo nhiều định dạng.

| Định dạng | File | Kiểu nhãn | Tọa độ khung |
|---|---|---|---|
| Thư mục theo lớp (ImageFolder) | không có, tên thư mục là nhãn | classification | |
| CSV | một file cho cả tập | classification, hoặc tự quy ước | tự quy ước |
| Pascal VOC | một file XML cho mỗi ảnh | detection | xyxy, pixel |
| COCO | một file JSON cho cả tập | detection, segmentation, keypoint | xywh, pixel |
| YOLO | một file txt cho mỗi ảnh | detection | cxcywh, chuẩn hóa |
| Mask PNG | một ảnh PNG cho mỗi ảnh | segmentation | |

Các đoạn code dưới đây ghi cùng hai vật trong hình 1 ra từng định dạng.

```python
import csv
import json
import tempfile
import xml.etree.ElementTree as ET
from pathlib import Path

root = Path(tempfile.mkdtemp())
objects = [("cup", (172, 16, 410, 308)), ("spoon", (326, 66, 424, 324))]     # tên lớp, khung xyxy
```

- `csv`, `json`, `xml.etree.ElementTree`: các thư viện có sẵn của Python để đọc và ghi ba loại file này.
- `Path`: kiểu dữ liệu cho đường dẫn. `root / "a.txt"` ghép đường dẫn, `.write_text()` và `.read_text()` ghi và đọc cả file.
- `tempfile.mkdtemp()`: tạo một thư mục tạm.

### Thư mục theo lớp

Mỗi lớp là một thư mục con, tên thư mục là nhãn. `ImageFolder` của torchvision đọc được cấu trúc này, nên người ta hay gọi nó bằng tên đó.

```text
train/
  cup/
    001.png
    002.png
  spoon/
    001.png
```

Không cần file nhãn, mở thư mục ra là thấy nhãn. Hạn chế là mỗi ảnh chỉ nằm được trong một thư mục nên chỉ có một nhãn, và không ghi được vị trí vật. Phần code đọc `ImageFolder` nằm ở [cuối bài](#code-đọc-dataset-bằng-pytorch).

### CSV

**CSV** là file bảng dạng chữ, mỗi dòng một bản ghi, các cột cách nhau bằng dấu phẩy. Không có chuẩn chung cho cột, nên phải đọc mô tả của từng tập.

```python
with open(root / "labels.csv", "w", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(["file_name", "label", "x1", "y1", "x2", "y2"])
    for name, box in objects:
        writer.writerow(["coffee.png", name, *box])
print((root / "labels.csv").read_text())
```

Kết quả:

```text
file_name,label,x1,y1,x2,y2
coffee.png,cup,172,16,410,308
coffee.png,spoon,326,66,424,324
```

`*box` trải 4 số trong tuple thành 4 phần tử của danh sách.

### Pascal VOC

**XML** là định dạng chữ lồng nhau bằng các cặp thẻ `<tên>...</tên>`. Pascal VOC dùng một file XML cho mỗi ảnh, mỗi vật là một thẻ `<object>`.

```python
ann = ET.Element("annotation")
ET.SubElement(ann, "filename").text = "coffee.png"
size = ET.SubElement(ann, "size")
for tag, v in (("width", W), ("height", H), ("depth", 3)):
    ET.SubElement(size, tag).text = str(v)
for name, box in objects:
    obj = ET.SubElement(ann, "object")
    ET.SubElement(obj, "name").text = name
    bnd = ET.SubElement(obj, "bndbox")
    for tag, v in zip(("xmin", "ymin", "xmax", "ymax"), box):
        ET.SubElement(bnd, tag).text = str(v)
ET.indent(ann)
print(ET.tostring(ann, encoding="unicode"))
```

Kết quả:

```text
<annotation>
  <filename>coffee.png</filename>
  <size>
    <width>600</width>
    <height>400</height>
    <depth>3</depth>
  </size>
  <object>
    <name>cup</name>
    <bndbox>
      <xmin>172</xmin>
      <ymin>16</ymin>
      <xmax>410</xmax>
      <ymax>308</ymax>
    </bndbox>
  </object>
  <object>
    <name>spoon</name>
    <bndbox>
      <xmin>326</xmin>
      <ymin>66</ymin>
      <xmax>424</xmax>
      <ymax>324</ymax>
    </bndbox>
  </object>
</annotation>
```

- `ET.SubElement(cha, "tên")`: thêm một thẻ con vào thẻ cha. `.text` là nội dung giữa hai thẻ.
- `ET.indent`: thụt dòng cho dễ đọc.

Tập Pascal VOC gốc đánh số pixel từ 1, còn COCO đánh số từ 0. Khi đọc file VOC gốc, nhiều chương trình trừ 1 ở `xmin` và `ymin` để đưa về hệ bắt đầu từ 0. Ví dụ ở đây ghi thẳng theo hệ từ 0 để dễ so giữa các định dạng.

### COCO

COCO là viết tắt của **Common Objects in Context**. Tên này chỉ hai thứ khác nhau:

1. **Tập dữ liệu COCO:** khoảng 328 nghìn ảnh cảnh đời thường do Microsoft và nhiều trường đại học làm, công bố năm 2014, có nhãn detection và segmentation cho 80 lớp vật. Riêng lớp người có thêm keypoint.
2. **Định dạng COCO:** cấu trúc file JSON mà tập đó dùng để lưu nhãn. Vì tập phổ biến, nhiều công cụ và thư viện đọc được cấu trúc này, nên người ta dùng nó cho cả dữ liệu riêng.

Câu "dữ liệu ở định dạng COCO" nghĩa là file nhãn có cấu trúc như dưới đây, không có nghĩa ảnh lấy từ tập COCO. Còn "mô hình train trên COCO" là nói về tập dữ liệu.

**JSON** là định dạng chữ gồm các cặp tên và giá trị, giống dict và list trong Python. Một file COCO chứa nhãn của cả tập, chia thành ba danh sách nối với nhau bằng số `id`:

![Hình 5: ba danh sách trong một file COCO. Mỗi dòng của annotations là một vật, trỏ tới ảnh chứa nó và lớp của nó.](figures/coco-structure.png)

- **`images`:** mỗi ảnh một dòng, gồm tên file và kích thước.
- **`categories`:** mỗi lớp một dòng.
- **`annotations`:** mỗi **vật** một dòng. Ảnh có 2 vật thì có 2 dòng cùng `image_id`.

```python
coco = {
    "images": [{"id": 1, "file_name": "coffee.png", "width": W, "height": H}],
    "categories": [{"id": 47, "name": "cup"}, {"id": 50, "name": "spoon"}],
    "annotations": [],
}
cat_id = {c["name"]: c["id"] for c in coco["categories"]}
for i, (name, box) in enumerate(objects, start=1):
    x, y, w, h = xyxy_to_xywh(box)
    coco["annotations"].append({"id": i, "image_id": 1, "category_id": cat_id[name],
                                "bbox": [x, y, w, h], "area": w * h, "iscrowd": 0})
(root / "instances.json").write_text(json.dumps(coco))
for a in coco["annotations"]:
    print(a)
```

Kết quả:

```text
{'id': 1, 'image_id': 1, 'category_id': 47, 'bbox': [172, 16, 238, 292], 'area': 69496, 'iscrowd': 0}
{'id': 2, 'image_id': 1, 'category_id': 50, 'bbox': [326, 66, 98, 258], 'area': 25284, 'iscrowd': 0}
```

- `{c["name"]: c["id"] for c in ...}`: tạo dict tra từ tên lớp ra `id`.
- `json.dumps(coco)`: đổi dict thành chuỗi JSON.
- `"area"`: diện tích vật. Trong tập COCO đây là diện tích vùng segmentation. Ở đây chưa có mask nên lấy tạm diện tích khung.
- `"iscrowd": 0`: một vật riêng lẻ. Giá trị 1 dành cho một đám nhiều vật không tách được, ví dụ khán đài đông người.

Nhãn segmentation và keypoint thêm vào chính các dòng đó:

- **`"segmentation"`:** danh sách các đa giác, mỗi đa giác là dãy `[x1, y1, x2, y2, ...]`. Vật bị che thành hai mảnh như cái muỗng thì có hai đa giác. Với `iscrowd` bằng 1, mask được ghi bằng **RLE** (run-length encoding): ghi độ dài các đoạn pixel liên tiếp giống nhau, ví dụ `0 0 0 1 1` thành `3 2`.
- **`"keypoints"`:** dãy `[x1, y1, v1, x2, y2, v2, ...]`. Cờ `v` bằng 0 là không gán, 1 là có gán nhưng bị che, 2 là nhìn thấy. Điểm "giữa cán" ở hình 1 có `v = 1`.

Đọc ngược lại, việc hay làm nhất là gom các vật theo ảnh:

```python
data = json.loads((root / "instances.json").read_text())
names = {c["id"]: c["name"] for c in data["categories"]}
by_image = {}
for a in data["annotations"]:
    by_image.setdefault(a["image_id"], []).append((names[a["category_id"]], a["bbox"]))
for img in data["images"]:
    print(img["file_name"], by_image.get(img["id"], []))
```

Kết quả:

```text
coffee.png [('cup', [172, 16, 238, 292]), ('spoon', [326, 66, 98, 258])]
```

- `setdefault(k, [])`: nếu khóa `k` chưa có thì tạo danh sách rỗng, rồi trả về danh sách đó.
- `by_image.get(id, [])`: ảnh không có vật nào vẫn hợp lệ, lúc đó trả về danh sách rỗng.

Số 47 và 50 là `id` thật của hai lớp này trong tập COCO. torchvision có lưu danh sách lớp nên kiểm được mà không cần tải tập:

```python
from torchvision.models.detection import FasterRCNN_ResNet50_FPN_Weights

cats = FasterRCNN_ResNet50_FPN_Weights.COCO_V1.meta["categories"]
print(cats[47], cats[50])
print(len(cats), "ô, trong đó", cats.count("N/A"), "ô trống và 1 ô nền")
```

Kết quả:

```text
cup spoon
91 ô, trong đó 10 ô trống và 1 ô nền
```

Trừ đi còn đúng 80 lớp, nhưng `id` chạy tới 90 vì có số bị bỏ trống. Ban đầu người ta định 91 lớp, bản phát hành chỉ dùng 80. Khi train, mô hình cần số thứ tự lớp liên tục từ 0, nên phải có một bảng đổi từ `category_id` sang chỉ số lớp.

### YOLO

Mỗi ảnh một file `.txt` cùng tên, mỗi vật một dòng gồm 5 số: chỉ số lớp (bắt đầu từ 0), rồi `cx cy w h` chuẩn hóa.

```python
class_index = {"cup": 0, "spoon": 1}
lines = []
for name, box in objects:
    values = xywh_to_yolo(xyxy_to_xywh(box), W, H)
    lines.append(f"{class_index[name]} " + " ".join(f"{v:.6f}" for v in values))
(root / "coffee.txt").write_text("\n".join(lines))
print((root / "coffee.txt").read_text())
```

Kết quả:

```text
0 0.485000 0.405000 0.396667 0.730000
1 0.625000 0.487500 0.163333 0.645000
```

- `f"{v:.6f}"`: in số với 6 chữ số thập phân.
- `"\n".join(lines)`: nối các dòng bằng ký tự xuống dòng.

File không ghi tên lớp và kích thước ảnh. Tên lớp nằm trong một file cấu hình riêng. Nếu thứ tự lớp trong file cấu hình khác với lúc gán, toàn bộ nhãn bị hoán đổi mà không có lỗi nào hiện ra.

### Mask PNG

Nhãn semantic segmentation thường lưu thành ảnh một kênh cùng cỡ với ảnh gốc, giá trị mỗi pixel là chỉ số lớp. Phải dùng PNG vì PNG nén không mất dữ liệu. Ví dụ dưới đây lưu cùng một mask ra PNG và JPEG rồi đọc lại:

```python
import numpy as np
from PIL import Image

mask = np.zeros((40, 60), dtype=np.uint8)       # 0 là nền
mask[8:30, 10:35] = 1                           # 1 là cup
mask[15:35, 38:44] = 2                          # 2 là spoon
Image.fromarray(mask).save(root / "mask.png")
Image.fromarray(mask).save(root / "mask.jpg")
for name in ("mask.png", "mask.jpg"):
    back = np.array(Image.open(root / name))
    print(name, "giá trị:", np.unique(back), "| số pixel sai:", (back != mask).sum())
```

Kết quả:

```text
mask.png giá trị: [0 1 2] | số pixel sai: 0
mask.jpg giá trị: [0 1 2] | số pixel sai: 221
```

- `dtype=np.uint8`: số nguyên từ 0 tới 255, kiểu của ảnh thường.
- `np.unique(back)`: các giá trị khác nhau có trong mảng.

PNG giữ nguyên mọi pixel. JPEG làm sai 221 trong 2 400 pixel, chủ yếu quanh biên vật. Các pixel sai vẫn mang giá trị 0, 1 hoặc 2 nên nhìn danh sách giá trị thì không phát hiện được.

Mở mask bằng phần mềm xem ảnh sẽ thấy gần như đen hoàn toàn, vì 1 và 2 rất gần 0 trên thang 0 tới 255. Muốn nhìn thì nhân giá trị lên hoặc gán màu cho từng lớp. Khi resize mask phải dùng nội suy `nearest` (lấy pixel gần nhất), vì lấy trung bình giữa lớp 0 và lớp 2 sẽ ra lớp 1, một lớp không có ở đó.

## Các tập dữ liệu nên biết

| Tập | Số ảnh | Số lớp | Kiểu nhãn |
|---|---|---|---|
| **MNIST** | 60 000 train, 10 000 test, ảnh xám $28 \times 28$ | 10 | classification |
| **CIFAR-10** | 50 000 train, 10 000 test, ảnh màu $32 \times 32$ | 10 | classification |
| **ImageNet (ILSVRC)** | 1 281 167 train, 50 000 validation, 100 000 test | 1000 | classification |
| **Pascal VOC 2012** | 11 540 train và validation, trong đó 2 913 ảnh có mask | 20 | detection, segmentation |
| **COCO 2017** | 118 287 train, 5 000 validation, 40 670 test | 80 | detection, segmentation, keypoint (chỉ cho người) |

So ba dòng cuối: ImageNet chỉ ghi một lớp cho mỗi ảnh nên có hơn một triệu ảnh, còn Pascal VOC và COCO phải khoanh từng vật nên ít ảnh hơn nhiều.

- **MNIST và CIFAR-10** nhỏ, train được trên máy cá nhân, hợp để học và thử ý tưởng. MNIST là chữ số viết tay. CIFAR-10 là 10 lớp vật và con vật như máy bay, mèo, xe tải, mỗi lớp đúng 6 000 ảnh.
- **ImageNet** là tập mà gần như mọi mạng trong các bài sau báo kết quả. ILSVRC là tên cuộc thi dùng phần 1000 lớp này. Số ảnh test trong bảng lấy theo trang tải hiện nay, còn cuộc thi năm 2012 dùng 150 000 ảnh test, nên hai con số đều gặp trong tài liệu.
- **Pascal VOC** là tập chuẩn cho detection trước khi có COCO.
- **COCO** khó hơn vì ảnh chụp cảnh thật, nhiều vật nhỏ và che nhau.

Nhãn của tập test COCO không được công bố. Muốn có điểm phải nộp dự đoán lên máy chủ chấm. Bài sau sẽ nói lý do của cách làm này.

## Cách dùng một tập có sẵn

1. **Đọc license trước khi tải.** License của nhãn và của ảnh có thể khác nhau. Nhãn COCO dùng giấy phép CC BY 4.0, tức là được dùng lại nếu ghi nguồn. Ảnh thì lấy từ Flickr, nhóm COCO không giữ bản quyền, và người dùng phải theo điều khoản của Flickr. ImageNet chỉ cho dùng vào nghiên cứu và giáo dục phi thương mại.
2. **Mở ra nhìn.** Vẽ vài chục ảnh kèm nhãn của chúng lên. Bước này bắt được các lỗi như lệch khung, sai thứ tự kênh màu, nhãn bị hoán đổi.
3. **Đếm số mẫu của mỗi lớp.** Nếu một lớp chiếm 95% thì mô hình luôn đoán lớp đó đã đạt accuracy 95%. Khi đó phải dùng độ đo khác, xem bài Evaluation metrics.
4. **Dùng đúng split.** Tập có sẵn train, validation, test thì giữ nguyên để so được với người khác. Tập chỉ có train và test, như MNIST, thì cắt một phần train làm validation. Lý do và cách chia nằm ở bài Dataset splits.

![Hình 6: hai bước kiểm tra đầu tiên trên MNIST. Bên trái là 10 ảnh ngẫu nhiên của mỗi lớp, bên phải là số ảnh train của mỗi lớp.](figures/mnist-overview.png)

Với MNIST, hình 6 cho thấy số ảnh giữa các lớp chênh nhau không nhiều, từ 5 421 ảnh số 5 tới 6 742 ảnh số 1. Accuracy ở đây dùng được.

### Code: đọc dataset bằng PyTorch

Trong PyTorch, **`Dataset`** là một đối tượng trả lời hai câu hỏi: có bao nhiêu mẫu (`len(ds)`) và mẫu thứ `i` là gì (`ds[i]`, thường trả về một cặp ảnh và nhãn). **`DataLoader`** lấy các mẫu từ `Dataset` và gom thành từng batch.

torchvision có sẵn lớp cho nhiều tập chuẩn, ví dụ `datasets.MNIST("data", train=True, download=True)`. Tham số `train` chọn đúng split của tập gốc. Đoạn code dưới đây không cần mạng: nó lấy các ảnh chữ số $8 \times 8$ có trong scikit-learn, ghi ra thư mục theo lớp, rồi đọc lại bằng `ImageFolder` như với dữ liệu của mình.

```python
from sklearn.datasets import load_digits

digits = load_digits()
for i in range(300):
    split = "train" if i < 240 else "test"
    folder = root / "digits" / split / str(digits.target[i])
    folder.mkdir(parents=True, exist_ok=True)
    pixels = (digits.images[i] / 16 * 255).astype(np.uint8)
    Image.fromarray(pixels).save(folder / f"{i:03d}.png")
print(sorted(p.name for p in (root / "digits" / "train").iterdir()))
```

Kết quả:

```text
['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']
```

- `folder.mkdir(parents=True, exist_ok=True)`: tạo cả các thư mục cha nếu thiếu, và không báo lỗi nếu đã có.
- `digits.images[i] / 16 * 255`: ảnh gốc có giá trị từ 0 tới 16, đổi về 0 tới 255.
- `f"{i:03d}"`: số có 3 chữ số, ví dụ `007`.
- `.iterdir()`: liệt kê những gì có trong thư mục.

```python
from collections import Counter
from torchvision import datasets, transforms

to_tensor = transforms.Compose([transforms.Grayscale(), transforms.ToTensor()])
train_set = datasets.ImageFolder(root / "digits" / "train", transform=to_tensor)
test_set = datasets.ImageFolder(root / "digits" / "test", transform=to_tensor)

print("số ảnh:", len(train_set), len(test_set))
print("tên lớp sang chỉ số:", train_set.class_to_idx)
print("số ảnh mỗi lớp:", sorted(Counter(train_set.targets).items()))
image, label = train_set[0]
print(tuple(image.shape), image.min().item(), image.max().item(), "nhãn", label)
```

Kết quả:

```text
số ảnh: 240 60
tên lớp sang chỉ số: {'0': 0, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9}
số ảnh mỗi lớp: [(0, 25), (1, 26), (2, 23), (3, 26), (4, 23), (5, 24), (6, 25), (7, 24), (8, 21), (9, 23)]
(1, 8, 8) 0.0 0.9372549057006836 nhãn 0
```

- `transforms.Compose([...])`: chạy lần lượt các phép biến đổi trên mỗi ảnh khi ảnh được lấy ra.
- `Grayscale()`: `ImageFolder` luôn mở ảnh thành 3 kênh màu, phép này đưa về 1 kênh.
- `ToTensor()`: đổi ảnh thành tensor dạng (số kênh, cao, rộng) và chia 255, giá trị nằm trong khoảng 0 tới 1.
- `Counter(...)`: đếm số lần xuất hiện của mỗi giá trị. Đây là bước 3 ở trên.

`ImageFolder` đánh chỉ số lớp theo **thứ tự chữ cái** của tên thư mục. Với tên thư mục là số có nhiều chữ số thì `"10"` đứng trước `"2"`, nên phải xem `class_to_idx` thay vì tự đoán. Nếu tập test thiếu một lớp thì chỉ số ở hai tập cũng lệch nhau, cần kiểm tra:

```python
assert train_set.class_to_idx == test_set.class_to_idx
```

`assert` dừng chương trình nếu điều kiện sai. Ở đây không có gì in ra, tức là hai tập khớp nhau.

**Tự viết một `Dataset`.** Dữ liệu không theo cấu trúc nào có sẵn thì viết một lớp với ba hàm. Ví dụ đọc nhãn từ một file CSV hai cột:

```python
from torch.utils.data import DataLoader, Dataset

with open(root / "digits.csv", "w", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(["path", "label"])
    writer.writerows((path, label) for path, label in train_set.samples)

class CsvDataset(Dataset):
    def __init__(self, csv_path, transform):
        with open(csv_path, newline="") as f:
            self.rows = list(csv.DictReader(f))
        self.transform = transform

    def __len__(self):
        return len(self.rows)

    def __getitem__(self, i):
        row = self.rows[i]
        return self.transform(Image.open(row["path"])), int(row["label"])

ds = CsvDataset(root / "digits.csv", to_tensor)
images, labels = next(iter(DataLoader(ds, batch_size=32, shuffle=True)))
print(len(ds), tuple(images.shape), tuple(labels.shape))
```

Kết quả:

```text
240 (32, 1, 8, 8) (32,)
```

- `class CsvDataset(Dataset)`: lớp mới kế thừa `Dataset`.
- `__init__` chạy một lần khi tạo, chỉ đọc danh sách file. `__len__` trả về số mẫu, được gọi bởi `len(ds)`. `__getitem__` mở một ảnh, được gọi bởi `ds[i]`. Ảnh chỉ được đọc khi cần, nên tập lớn hơn bộ nhớ vẫn dùng được.
- `csv.DictReader(f)`: đọc mỗi dòng thành một dict với khóa là tên cột. Mọi giá trị đều là chuỗi nên phải `int(...)`.
- `next(iter(loader))`: lấy batch đầu tiên.

**Bài tiếp theo:** Benchmark: dữ liệu chuẩn, độ đo và cách đọc bảng kết quả. Bài đó nói về cách dùng dataset và ground truth để so sánh các mạng.

## Tham khảo

- T.-Y. Lin và cộng sự, [*Microsoft COCO: Common Objects in Context*](https://arxiv.org/abs/1405.0312), 2014. Số giờ gán nhãn và số người mỗi ảnh.
- COCO, [mô tả định dạng dữ liệu](https://raw.githubusercontent.com/cocodataset/cocodataset.github.io/master/dataset/format-data.htm).
- COCO, [Terms of Use](https://cocodataset.org/#termsofuse). License của nhãn và của ảnh.
- TensorFlow Datasets, [COCO](https://www.tensorflow.org/datasets/catalog/coco). Số ảnh từng split của COCO 2017.
- M. Everingham và cộng sự, [*The Pascal Visual Object Classes Challenge: A Retrospective*](https://homepages.inf.ed.ac.uk/ckiw/postscript/ijcv_voc14.pdf), 2015.
- ImageNet, [trang tải và điều khoản sử dụng](https://image-net.org/download.php).
- A. Krizhevsky, [The CIFAR-10 dataset](https://cave.cs.toronto.edu/kriz/cifar.html).
- C. Northcutt, A. Athalye, J. Mueller, [*Pervasive Label Errors in Test Sets Destabilize Machine Learning Benchmarks*](https://arxiv.org/abs/2103.14749), 2021. Tỉ lệ nhãn sai.
- detectron2, [mã đọc Pascal VOC](https://detectron2.readthedocs.io/_modules/detectron2/data/datasets/pascal_voc.html). Quy ước đánh số pixel từ 1.
- Ultralytics, [định dạng nhãn YOLO](https://docs.ultralytics.com/datasets/detect/).
- CVAT, [các định dạng xuất nhãn](https://docs.cvat.ai/docs/dataset_management/formats/).
- Ảnh tách cà phê: Rachel Michetti, Pikolo Espresso Bar, CC0, lấy từ `skimage.data.coffee()`.
- Code vẽ các hình: `figures/image_datasets_figures.py`.
