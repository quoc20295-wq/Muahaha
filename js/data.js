const XUEXUE_STORAGE_KEY = "XUEXUE_STORE_V2";
const XUEXUE_ORDER_WEBHOOK =
  "https://script.google.com/macros/s/AKfycbzwZ1dcGPFD8OeU3HJcVIpJKKk93bS2-d1It7-D9caVpKr-zBurkuStXtpuJCLUZ3TB/exec";

const CATEGORY_ORDER = [
  "Trà sữa",
  "Trà trái cây",
  "Matcha",
  "Kem",
  "Combo tiết kiệm"
];

const TOPPING_OPTIONS = [
  { id: "tc-den", name: "Trân châu đen", price: 6000 },
  { id: "tc-trang", name: "Trân châu trắng giòn", price: 7000 },
  { id: "kem-cheese", name: "Kem cheese mặn ngọt", price: 9000 },
  { id: "thach-dao", name: "Thạch đào giòn", price: 7000 }
];

/* Danh sách mã ưu đãi toàn hệ thống (không cộng dồn, tối đa 1 mã/đơn) */
const PROMO_CODES = {
  MUA5TANG1: {
    code: "MUA5TANG1",
    type: "buy5get1_69k",
    title: "Mua 5 tặng 1 ly tối đa 69.000đ",
    condition: "Áp dụng từ 6 ly trở lên (tặng ly giá trị cao nhất tối đa 69.000đ; hoặc từ 5 ly chọn thêm ly tặng).",
    minQty: 5,
    maxGiftValue: 69000,
    categories: ["Trà sữa", "Trà trái cây", "Matcha", "Kem", "Combo tiết kiệm"]
  },
  TEAM15: {
    code: "TEAM15",
    type: "percent",
    value: 0.15,
    maxDiscount: 25000,
    minSubtotal: 90000,
    title: "Giảm 15% tiền món (tối đa 25.000đ)",
    condition: "Áp dụng cho đơn từ 90.000đ, dùng cho mọi nhóm đồ uống/kem.",
    categories: ["Trà sữa", "Trà trái cây", "Matcha", "Kem", "Combo tiết kiệm"]
  },
  XUEXUE10: {
    code: "XUEXUE10",
    type: "percent",
    value: 0.1,
    maxDiscount: 15000,
    minSubtotal: 50000,
    title: "Giảm 10% tiền món (tối đa 15.000đ)",
    condition: "Áp dụng cho đơn từ 50.000đ, tiện cho đơn 2 ly trở lên.",
    categories: ["Trà sữa", "Trà trái cây", "Matcha", "Kem", "Combo tiết kiệm"]
  },
  GIAONHAN10: {
    code: "GIAONHAN10",
    type: "percent",
    value: 0.1,
    maxDiscount: 12000,
    minSubtotal: 70000,
    deliveryOnly: true,
    title: "Giảm 10% đơn Mua mang về (tối đa 12.000đ)",
    condition: "Áp dụng cho đơn Mua mang về từ 70.000đ trở lên.",
    categories: ["Trà sữa", "Trà trái cây", "Matcha", "Combo tiết kiệm"]
  }
};

const IMG = {
  milkTea: "https://images.unsplash.com/photo-1558857563-b371033873b8?auto=format&fit=crop&w=700&q=80",
  fruitTea: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=700&q=80",
  matcha: "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=700&q=80",
  iceCream: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=700&q=80",
  combo: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=700&q=80"
};

/* 10 Trà sữa + 10 Trà trái cây + 10 Matcha + 5 Kem + 2 Combo tiết kiệm */
const DEFAULT_PRODUCTS = [
  // --- TRÀ SỮA (10 món) ---
  { id: "ts-01", name: "Trà Sữa Trân Châu XueXue", category: "Trà sữa", price: 32000, bestSeller: true, image: IMG.milkTea, desc: "Hồng trà đậm vị hòa quyện sữa thơm béo cùng trân châu đen dẻo mềm." },
  { id: "ts-02", name: "Trà Sữa Ô Long Rang", category: "Trà sữa", price: 34000, bestSeller: false, image: IMG.milkTea, desc: "Ô long rang thơm sâu hậu vị thanh, béo dịu vừa phải." },
  { id: "ts-03", name: "Trà Sữa Khoai Môn Tươi", category: "Trà sữa", price: 36000, bestSeller: false, image: IMG.milkTea, desc: "Khoai môn bùi mịn hòa cùng trà sữa thơm nhẹ, uống êm không ngấy." },
  { id: "ts-04", name: "Trà Sữa Đường Đen Trân Châu", category: "Trà sữa", price: 37000, bestSeller: false, image: IMG.milkTea, desc: "Đường đen nấu chậm thơm caramel quyện trân châu dẻo nóng." },
  { id: "ts-05", name: "Trà Sữa Kem Cheese Mặn Ngọt", category: "Trà sữa", price: 39000, bestSeller: false, image: IMG.milkTea, desc: "Lớp kem cheese sánh mịn mặn ngọt cân bằng trên nền trà sữa." },
  { id: "ts-06", name: "Trà Sữa Bá Tước Earl Grey", category: "Trà sữa", price: 34000, bestSeller: false, image: IMG.milkTea, desc: "Hương cam bergamot thanh tao đặc trưng hòa sữa mát lạnh." },
  { id: "ts-07", name: "Trà Sữa Socola Đậm Vị", category: "Trà sữa", price: 36000, bestSeller: false, image: IMG.milkTea, desc: "Socola thơm đậm kết hợp sữa tươi, hợp khẩu vị ngọt vừa." },
  { id: "ts-08", name: "Trà Sữa Pudding Trứng", category: "Trà sữa", price: 38000, bestSeller: false, image: IMG.milkTea, desc: "Pudding mềm mịn thơm trứng sữa ăn kèm trà sữa thanh mát." },
  { id: "ts-09", name: "Trà Sữa Hạt Dẻ Rang", category: "Trà sữa", price: 37000, bestSeller: false, image: IMG.milkTea, desc: "Hương hạt dẻ bùi thơm ấm áp trên nền trà sữa sánh dịu." },
  { id: "ts-10", name: "Trà Sữa Truyền Thống XueXue", category: "Trà sữa", price: 29000, bestSeller: false, image: IMG.milkTea, desc: "Công thức chuẩn vị quán dễ uống mỗi ngày, giá tiết kiệm." },

  // --- TRÀ TRÁI CÂY (10 món) ---
  { id: "tc-01", name: "Trà Đào Cam Sả Tươi", category: "Trà trái cây", price: 35000, bestSeller: true, image: IMG.fruitTea, desc: "Trà thanh mát dậy hương sả và cam vàng, kèm miếng đào giòn ngọt." },
  { id: "tc-02", name: "Hồng Trà Chanh Mát Lạnh", category: "Trà trái cây", price: 25000, bestSeller: false, image: IMG.fruitTea, desc: "Hồng trà thanh chát cân bằng vị chanh tươi chua dịu, giải nhiệt nhanh." },
  { id: "tc-03", name: "Trà Vải Hạt Chia Tươi", category: "Trà trái cây", price: 35000, bestSeller: false, image: IMG.fruitTea, desc: "Vải thiều ngọt thanh kết hợp hạt chia mát lành, dễ uống." },
  { id: "tc-04", name: "Trà Xoài Chanh Dây Nhiệt Đới", category: "Trà trái cây", price: 36000, bestSeller: false, image: IMG.fruitTea, desc: "Xoài chín thơm ngọt hòa chanh dây chua nhẹ sảng khoái." },
  { id: "tc-05", name: "Trà Dâu Tây Tươi Mát", category: "Trà trái cây", price: 38000, bestSeller: false, image: IMG.fruitTea, desc: "Vị dâu chua ngọt hài hòa trên nền trà xanh ủ tươi mỗi ca." },
  { id: "tc-06", name: "Trà Hibiscus Dứa Tươi", category: "Trà trái cây", price: 33000, bestSeller: false, image: IMG.fruitTea, desc: "Sắc đỏ thanh mát từ hibiscus và dứa ngọt dịu, ít ngọt vẫn ngon." },
  { id: "tc-07", name: "Trà Tắc Xí Muội Mát Lạnh", category: "Trà trái cây", price: 28000, bestSeller: false, image: IMG.fruitTea, desc: "Vị mặn ngọt dịu của xí muội cùng tắc tươi thanh mát." },
  { id: "tc-08", name: "Trà Ổi Hồng Chanh Leo", category: "Trà trái cây", price: 34000, bestSeller: false, image: IMG.fruitTea, desc: "Ổi hồng thơm ngọt giòn nhẹ kết hợp chút chua thanh." },
  { id: "tc-09", name: "Trà Nho Xanh Nha Đam", category: "Trà trái cây", price: 36000, bestSeller: false, image: IMG.fruitTea, desc: "Nho xanh thanh mát cùng nha đam giòn sần sật giải nhiệt." },
  { id: "tc-10", name: "Trà Mận Đào Ngâm Mát", category: "Trà trái cây", price: 35000, bestSeller: false, image: IMG.fruitTea, desc: "Vị chua ngọt đặc trưng của mận đào tươi mát cả buổi." },

  // --- MATCHA (10 món) ---
  { id: "mc-01", name: "Kem Tươi Matcha Đá Xay", category: "Matcha", price: 38000, bestSeller: true, image: IMG.matcha, desc: "Matcha thơm dịu kết hợp kem lạnh mịn mượt, giải nhiệt cực đã." },
  { id: "mc-02", name: "Matcha Latte Sữa Tươi", category: "Matcha", price: 36000, bestSeller: false, image: IMG.matcha, desc: "Bột matcha đánh mịn quyện sữa tươi thanh béo hài hòa." },
  { id: "mc-03", name: "Matcha Đậu Đỏ Sữa Dừa", category: "Matcha", price: 39000, bestSeller: false, image: IMG.matcha, desc: "Đậu đỏ bùi ngọt và hương dừa nhẹ ăn kèm matcha thanh mát." },
  { id: "mc-04", name: "Matcha Kem Cheese Mặn Ngọt", category: "Matcha", price: 41000, bestSeller: false, image: IMG.matcha, desc: "Lớp kem cheese béo mặn tôn lên hậu vị trà xanh đậm đà." },
  { id: "mc-05", name: "Matcha Trân Châu Trắng Giòn", category: "Matcha", price: 38000, bestSeller: false, image: IMG.matcha, desc: "Trân châu trắng giòn sần sật thêm độ vui miệng cho ly matcha." },
  { id: "mc-06", name: "Matcha Dừa Non Mát Lạnh", category: "Matcha", price: 39000, bestSeller: false, image: IMG.matcha, desc: "Nước dừa tươi thanh ngọt kết hợp matcha thơm dịu." },
  { id: "mc-07", name: "Matcha Socola Trắng", category: "Matcha", price: 40000, bestSeller: false, image: IMG.matcha, desc: "Socola trắng ngọt dịu làm nền cho hương matcha xanh mát." },
  { id: "mc-08", name: "Matcha Đào Thanh Mát", category: "Matcha", price: 37000, bestSeller: false, image: IMG.matcha, desc: "Biến tấu matcha kết hợp hương đào dịu nhẹ mới lạ." },
  { id: "mc-09", name: "Matcha Đá Xay Kem Tươi", category: "Matcha", price: 42000, bestSeller: false, image: IMG.matcha, desc: "Xay mịn mát lạnh phủ kem tươi béo nhẹ, hợp ngày nắng gắt." },
  { id: "mc-10", name: "Matcha Nóng / Ít Đá Chuẩn Vị", category: "Matcha", price: 35000, bestSeller: false, image: IMG.matcha, desc: "Giữ trọn hương trà xanh nguyên bản, tùy chỉnh ngọt đá linh hoạt." },

  // --- KEM (5 món) ---
  { id: "km-01", name: "Kem Vani Xoài Dẻo", category: "Kem", price: 29000, bestSeller: true, image: IMG.iceCream, desc: "Kem vani ngọt dịu mát lạnh phủ sốt xoài thơm chua nhẹ." },
  { id: "km-02", name: "Kem Tươi Vani Ốc Quế", category: "Kem", price: 18000, bestSeller: false, image: IMG.iceCream, desc: "Kem vani mát mịn trên bánh ốc quế giòn thơm." },
  { id: "km-03", name: "Kem Dâu Tây Sữa Mát", category: "Kem", price: 25000, bestSeller: false, image: IMG.iceCream, desc: "Vị dâu ngọt thanh mát lạnh, hợp đổi vị giải nhiệt." },
  { id: "km-04", name: "Kem Matcha Trân Châu Đen", category: "Kem", price: 28000, bestSeller: false, image: IMG.iceCream, desc: "Kem matcha thơm trà kết hợp trân châu đen dẻo mềm." },
  { id: "km-05", name: "Ly Kem Mix 3 Vị XueXue", category: "Kem", price: 32000, bestSeller: false, image: IMG.iceCream, desc: "Kết hợp vani, dâu và matcha trong một ly mát lạnh." },

  // --- COMBO TIẾT KIỆM ---
  { id: "cb-01", name: "Combo Nhóm 5 Ly Tặng 1 Ly (Tối đa 69k)", category: "Combo tiết kiệm", price: 165000, bestSeller: true, image: IMG.combo, desc: "Combo đặt nhóm tiện lợi — chọn đủ ly và áp mã MUA5TANG1 để nhận ưu đãi tặng ly tối đa 69.000đ." },
  { id: "cb-02", name: "Combo Đôi Bạn Thân (2 Ly Size L)", category: "Combo tiết kiệm", price: 62000, bestSeller: false, image: IMG.combo, desc: "2 ly trà sữa hoặc trà trái cây size L gọn gàng cho buổi học, làm việc." }
];

function createInitialStore() {
  return {
    products: DEFAULT_PRODUCTS.map((p) => ({ ...p })),
    cart: [],
    promoCode: ""
  };
}

function getStoreData() {
  try {
    const raw = localStorage.getItem(XUEXUE_STORAGE_KEY);
    if (!raw) {
      const fresh = createInitialStore();
      saveStoreData(fresh);
      return fresh;
    }
    const parsed = JSON.parse(raw);
    return {
      products: Array.isArray(parsed.products) && parsed.products.length
        ? parsed.products
        : DEFAULT_PRODUCTS.map((p) => ({ ...p })),
      cart: Array.isArray(parsed.cart) ? parsed.cart : [],
      promoCode: typeof parsed.promoCode === "string" ? parsed.promoCode : ""
    };
  } catch (err) {
    return createInitialStore();
  }
}

function saveStoreData(data) {
  localStorage.setItem(XUEXUE_STORAGE_KEY, JSON.stringify(data));
}

function formatVND(amount) {
  const num = Number(amount) || 0;
  return num.toLocaleString("vi-VN") + "đ";
}