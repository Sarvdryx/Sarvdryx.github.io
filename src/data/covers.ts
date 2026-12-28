// What each cover shows and who took the photo; printed under the cover of the post.
// The pictures are made by scripts/covers.py. Unsplash and Pexels photos are free to use, NASA photos are public domain.
interface Note { text: string; by: string }
const un = (name: string) => `${name} / Unsplash`;

export const COVER_NOTES: Record<string, Note> = {
  'vectors-and-matrices': { text: 'Mặt tường ghép từ các ô nhỏ xếp theo hàng và cột, giống các phần tử của một ma trận.', by: un('Ricardo Gomez Angel') },
  'norms-dot-cosine': { text: 'Ăng-ten thu mạnh nhất khi hướng của nó trùng với hướng tín hiệu, tức là khi cosine của góc lệch bằng 1.', by: un('Galen Crout') },
  eigenvalues: { text: 'Các khung vuông xoay dần quanh lối đi. Trục lối đi là hướng không đổi qua phép xoay, tức là một eigenvector.', by: un('Tony Webster') },
  svd: { text: 'Cùng một ảnh dựng lại từ 2, 8, 30 và 300 singular value lớn nhất, từ trái sang phải.', by: un('Viktor Forgacs') },
  pca: { text: 'Chữ số viết tay thật, mỗi chữ đặt tại tọa độ của nó trên hai principal component đầu tiên.', by: 'dữ liệu Digits, scikit-learn' },
  gradient: { text: 'Vách đá có vân chạy như các đường đồng mức. Gradient luôn vuông góc với đường đồng mức.', by: un("Ashim D'Silva") },
  'probability-basics': { text: 'Vùng trời sâu do kính Hubble chụp. Vị trí từng thiên hà trông ngẫu nhiên, nhưng số thiên hà trong một ô vẫn mô tả được bằng phân phối.', by: 'NASA, ESA' },
  mle: { text: 'Từ dấu chân suy ra người đã đi như thế nào, cũng như từ dữ liệu tìm tham số khiến dữ liệu đó dễ xảy ra nhất.', by: un('David Emrich') },
  'entropy-cross-entropy-kl': { text: 'Nửa phải là entropy của mức xám quanh từng pixel: vùng trời phẳng thấp, vùng cỏ nhiều chi tiết cao.', by: un('Peter Thomas') },
  perceptron: { text: 'Đường trắng do một perceptron học được để tách đất liền và biển. Bờ biển không thẳng nên đường này chỉ đúng khoảng 93% số pixel.', by: 'SpaceX / Unsplash' },
  mlp: { text: 'Trái Đất ban đêm: các thành phố là nút, các tuyến đường sáng đèn là đường nối.', by: 'NASA / Unsplash' },
  'mlp-forward-pass': { text: 'Các tầng đá ở Grand Canyon, tầng sau nằm trên tầng trước như các layer của mạng.', by: un('Jad Limcaco') },
  activations: { text: 'Nguyệt thực toàn phần, độ sáng chuyển dần từ mức cao xuống mức thấp như đầu ra của sigmoid.', by: un('Jake Hills') },
  'weight-initialization': { text: 'Ánh sáng yếu dần theo độ sâu của nước. Tín hiệu qua nhiều layer cũng tắt dần nếu trọng số khởi tạo quá nhỏ.', by: un('NG') },
  'loss-functions': { text: 'Thung lũng Yosemite. Huấn luyện là đi tìm chỗ thấp như thế này trên mặt loss.', by: un('Aniket Deole') },
  'gradient-descent': { text: 'Sườn núi dốc xuống mặt hồ. Gradient descent luôn bước theo hướng dốc xuống nhất.', by: un('Sean Afnan') },
  optimizers: { text: 'Địa hình thật nhìn từ trên cao, ba optimizer cùng xuất phát từ chấm trắng. SGD (xanh) và Adam (đỏ cam) dừng ở chỗ trũng gần nhất, momentum (vàng) có đà nên đi tiếp.', by: 'dữ liệu độ cao Jacksboro, matplotlib' },
  backpropagation: { text: 'Mô hình khung dây gồm các đỉnh và cạnh, giống một computational graph.', by: un('Sebastien Gabriel') },
  'lr-schedule-warmup-clipping': { text: 'Half Dome có một mặt bị cắt gần như thẳng đứng, như gradient bị cắt ở một ngưỡng.', by: 'Pexels' },
  regularization: { text: 'Khoảng 30% số ô của ảnh bị đặt về 0 một cách ngẫu nhiên, như dropout làm với các nút của mạng.', by: un('TJ Holowaychuk') },
  normalization: { text: 'Nửa trái bị dồn vào một khoảng giá trị hẹp. Nửa phải đã trừ mean và chia cho độ lệch chuẩn.', by: un('Nattu Adnan') },
  'gradient-accumulation-checkpointing': { text: 'Vệt sao có được nhờ cộng dồn ánh sáng trong thời gian dài, như cộng dồn gradient của nhiều batch nhỏ.', by: un('Ahmadreza Sajadi') },
  'digital-image': { text: 'Cùng một ảnh với pixel to dần từ trái sang phải.', by: 'Stefan van der Walt / scikit-image' },
  'color-transformations': { text: 'Trái là ảnh gốc thiếu sáng, phải là ảnh sau CLAHE.', by: 'Unsplash' },
  'geometric-transformations': { text: 'Ảnh Monument Valley sau phép biến đổi tọa độ cực: đường chân trời bị uốn thành vòng tròn.', by: un('Jasper van der Meij') },
  'image-smoothing': { text: 'Bề mặt Mặt Trăng, trái là ảnh thêm nhiễu, phải là ảnh sau bộ lọc bilateral.', by: 'NASA / Unsplash' },
  'edge-detection': { text: 'Mái tòa nhà ghép từ các tam giác, nửa phải là kết quả của thuật toán Canny.', by: un('Ferdinand Stöhr') },
  thresholding: { text: 'Nửa phải là ảnh sau khi chia bằng ngưỡng Otsu.', by: un('Benjamin Voros') },
  morphology: { text: 'Chữ viết trên đèn lồng giấy. Phần cam là các pixel được thêm vào sau phép giãn nở.', by: un('Mr. Lee') },
  'connected-components': { text: 'Mỗi đồng xu là một thành phần liên thông, tô một màu theo nhãn.', by: 'scikit-image' },
  fourier: { text: 'Trái là mặt tòa nhà, phải là phổ Fourier của nó. Mỗi nhóm đường song song cho một vệt sáng vuông góc với nó.', by: un('Samuel Zeller') },
  'karhunen-loeve': { text: 'Tinh vân Bong Bóng dựng lại từ 1, 4, 16 và toàn bộ thành phần của phép biến đổi Karhunen-Loève.', by: 'NASA / Unsplash' },
};
