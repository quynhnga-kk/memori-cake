
const params = new URLSearchParams(window.location.search);
const productId = params.get("id");

const products = document.querySelectorAll(".product");

products.forEach((product, index) => {
    if (productId) {
        product.style.display =
            index + 1 === Number(productId) ? "grid" : "none";
    } else {
        product.style.display = index === 0 ? "grid" : "none";
    }
});
(function () {
    var box = document.getElementById('detail');

    // ---- Lấy sản phẩm đã lưu khi bấm "Chi tiết" ----
    var product = null;
    try { product = JSON.parse(localStorage.getItem('memoriProduct')); } catch (e) {}

    if (!product) {
        box.innerHTML =
            '<div class="detail-empty">' +
            '<h3>Không tìm thấy sản phẩm</h3>' +
            '<p>Vui lòng quay lại danh sách và chọn lại bánh bạn muốn xem.</p>' +
            '<a href="../products/products.html" class="btn-add-cart detail-btn">Về trang sản phẩm</a>' +
            '</div>';
        return;
    }

    document.title = product.name + ' | Memori Cake';

    // ---- Thông tin thêm cho từng bánh (tùy chọn) ----
    // Khóa = tên bánh viết thường. Bánh nào không có sẽ dùng thông tin mặc định.
    var EXTRA = {
        'chocolate dream': {
            ingredients: 'Chocolate Bỉ, bột mì, trứng gà, bơ, kem tươi, cacao',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 3 ngày.'
        },
        'tiramisu classic': {
            ingredients: 'Mascarpone, cà phê Espresso, bánh Ladyfinger, trứng, bột cacao',
            storage: 'Bảo quản ngăn mát, dùng trong 2 ngày.'
        },
        'santa matcha forest': {
            ingredients: 'Cốt bánh, bột matcha, trứng, bột mì, kem tươi, sữa và đường',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng ngon nhất trong 2 ngày.'
        },
        'santa matcha berry': {
            ingredients: 'Cốt bánh matcha, kem tươi, dâu tây, quả mọng, trứng, bột mì và sữa',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng ngon nhất trong 2 ngày.'
        },
        'choco berry puppy': {
            ingredients: 'Chocolate, cacao, bột mì, trứng, kem tươi và dâu tây',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 2 ngày.'
        },
        'earl grey teddy pudding': {
            ingredients: 'Sữa, kem tươi, trứng, đường và trà Earl Grey',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 1–2 ngày.'
        },
        'choco strawberry crepe': {
            ingredients: 'Bánh crepe chocolate, kem tươi, cacao, sữa, trứng và dâu tây',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng ngon nhất trong 2 ngày.'
        },
        'berry bear basque cheesecake': {
            ingredients: 'Phô mai kem, kem tươi, trứng, đường và quả mọng',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 2–3 ngày.'
        },
        'puppy roll': {
            ingredients: 'Bột mì, trứng, sữa, kem tươi, bơ và đường',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 2 ngày.'
        },
        'earl grey teddy roll': {
            ingredients: 'Cốt bánh trà Earl Grey, trứng, bột mì, sữa và kem tươi',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 2 ngày.'
        },
        'mango bear cream bun': {
            ingredients: 'Bột mì, sữa, trứng, bơ, kem tươi và xoài',
            storage: 'Bảo quản ngăn mát, dùng ngon nhất trong ngày.'
        },
        'bear souffle pancake': {
            ingredients: 'Trứng, sữa, bột mì, đường, bơ và si-rô dùng kèm',
            storage: 'Dùng ngon nhất ngay sau khi chế biến.'
        },
        'assorted craquelin choux': {
            ingredients: 'Bột mì, trứng, bơ, sữa, kem tươi, đường và các hương nhân tùy chọn',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 1–2 ngày.'
        },
        'birthday candle fatcaron': {
            ingredients: 'Bột hạnh nhân, lòng trắng trứng, đường, kem tươi và trang trí thực phẩm',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 2 ngày.'
        },
        'biscoff s\'mores cookie': {
            ingredients: 'Bột mì, bơ, bánh quy Biscoff, marshmallow, chocolate và đường',
            storage: 'Bảo quản nơi khô ráo, kín hộp và dùng trong 3–5 ngày.'
        },
        'caramel donut': {
            ingredients: 'Bột mì, trứng, sữa, bơ, men nở, đường và sốt caramel',
            storage: 'Bảo quản nơi khô ráo, dùng ngon nhất trong ngày.'
        },
        'cute kitty cinnamon roll': {
            ingredients: 'Bột mì, bơ, sữa, men nở, quế, đường và kem icing',
            storage: 'Bảo quản kín ở nhiệt độ mát, dùng trong 1–2 ngày.'
        },
        'dark choco crookie roll': {
            ingredients: 'Bột mì, chocolate đen, cacao, trứng, bơ, sữa và bột cookie',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 2–3 ngày.'
        },
        'fresh strawberry custard tart': {
            ingredients: 'Bột mì, bơ, trứng, sữa, kem, đường và dâu tây tươi',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 1–2 ngày.'
        },
        'matcha pistachio bear cupcake': {
            ingredients: 'Bột mì, trứng, bơ, sữa, bột matcha, kem tươi và hạt pistachio',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 2 ngày.'
        },
        'oreo white choco croissant': {
            ingredients: 'Bột mì, bơ, men nở, sữa, bánh Oreo và chocolate trắng',
            storage: 'Bảo quản nơi khô ráo, dùng ngon nhất trong ngày.'
        },
        'pastel assorted macarons': {
            ingredients: 'Bột hạnh nhân, lòng trắng trứng, đường và nhân kem nhiều hương',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 3–5 ngày.'
        },
        'pistachio strawberry bomboloni': {
            ingredients: 'Bột mì, trứng, sữa, bơ, men nở, kem pistachio và mứt dâu',
            storage: 'Bảo quản ngăn mát, dùng ngon nhất trong ngày.'
        },
        'raspberry bunny cinnamon roll': {
            ingredients: 'Bột mì, bơ, sữa, men nở, quế, đường, mâm xôi và kem icing',
            storage: 'Bảo quản kín ở nhiệt độ mát, dùng trong 1–2 ngày.'
        },
        'red velvet cream cheese roll': {
            ingredients: 'Bột mì, trứng, cacao, bơ, sữa, cream cheese và đường',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 2 ngày.'
        },
        'signature bomboloni box': {
            ingredients: 'Bột mì, trứng, sữa, bơ, men nở, kem tươi, chocolate và nhân trái cây',
            storage: 'Bảo quản ngăn mát, dùng trong 1–2 ngày.'
        },
        'silly monster glazed donut': {
            ingredients: 'Bột mì, trứng, sữa, bơ, men nở, đường và glaze trang trí',
            storage: 'Bảo quản nơi khô ráo, dùng ngon nhất trong ngày.'
        },
        'strawberry cream croissant': {
            ingredients: 'Bột mì, bơ, men nở, kem tươi, dâu tây tươi và đường',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 1–2 ngày.'
        },
        'blackberry choco layer cup': {
            ingredients: 'Chocolate, cacao, kem tươi, sữa, bột bánh và mâm xôi đen',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 1–2 ngày.'
        },
        'choco cherry bear roll': {
            ingredients: 'Bột mì, trứng, bơ, chocolate, kem tươi và cherry',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 2 ngày.'
        },
        'daisy matcha mini cake': {
            ingredients: 'Bột mì, trứng, sữa, matcha, kem tươi và đường',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 1–2 ngày.'
        },
        'green grape puppy cupcake': {
            ingredients: 'Bột mì, trứng, bơ, sữa, kem tươi và nho xanh',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 1–2 ngày.'
        },
        'matcha berry christmas tree': {
            ingredients: 'Bột matcha, bột mì, trứng, kem tươi, sữa, đường và quả mọng',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 2 ngày.'
        },
        'matcha melon bear mousse': {
            ingredients: 'Matcha, kem tươi, sữa, dưa lưới, gelatin hoặc bột tạo gel và đường',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 1–2 ngày.'
        },
        'pink loopy beaver cupcake': {
            ingredients: 'Bột mì, trứng, bơ, sữa, kem tươi và màu thực phẩm',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 1–2 ngày.'
        },
        'red velvet cream cheese cookie': {
            ingredients: 'Bột mì, cacao, bơ, trứng, cream cheese và đường',
            storage: 'Bảo quản kín nơi khô mát, dùng trong 3–5 ngày.'
        },
        'snowman raspberry basque cheesecake': {
            ingredients: 'Phô mai kem, kem tươi, trứng, đường và mâm xôi',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 2–3 ngày.'
        },
        'strawberry coconut layer cup': {
            ingredients: 'Dừa tươi, kem, sữa, dâu tây, bột bánh và đường',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 1–2 ngày.'
        },
        'strawberry matcha teddy cup': {
            ingredients: 'Bột matcha, bột mì, trứng, kem tươi, dâu tây và sữa',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 1–2 ngày.'
        },
        'cherry bento cake': {
            ingredients: 'Bột mì, trứng, sữa, kem tươi, cherry và cốm trang trí',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng ngon nhất trong 1–2 ngày.'
        },
        'four-leaf clover bento cake': {
            ingredients: 'Bột mì, trứng, sữa, kem tươi, bơ và đường',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng ngon nhất trong 1–2 ngày.'
        },
        'mew matcha bento cake': {
            ingredients: 'Bột mì, trứng, sữa, bột matcha, kem tươi và đường',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng ngon nhất trong 1–2 ngày.'
        },
        'mini cake manicurista': {
            ingredients: 'Bột mì, trứng, sữa, bơ, kem tươi và đường',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng ngon nhất trong 1–2 ngày.'
        },
        'mini orange chocolate cake': {
            ingredients: 'Bột mì, trứng, cacao, chocolate, cam, sữa và kem tươi',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 2 ngày.'
        },
        'mini chocolate couverture chip cake': {
            ingredients: 'Bột mì, trứng, cacao, chocolate couverture, chocolate chip, sữa và bơ',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 2 ngày.'
        },
        'basic peach mousse': {
            ingredients: 'Đào, kem tươi, sữa, gelatin, đường và cốt bánh',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 1–2 ngày.'
        },
        'choco mint mousse': {
            ingredients: 'Chocolate, cacao, kem tươi, sữa, bạc hà và đế bánh quy',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng ngon nhất trong 2 ngày.'
        },
        'matcha lime mousse': {
            ingredients: 'Bột matcha, chanh xanh, kem tươi, sữa, gelatin và đế bánh quy',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng ngon nhất trong 1–2 ngày.'
        },
        'pink pig matcha mousse': {
            ingredients: 'Bột matcha, kem tươi, sữa, trứng, bột mì và đường',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 1–2 ngày.'
        },
        'bánh trung thu hoa sen 2026': {
            ingredients: 'Bột bánh, trứng, dầu thực vật, đường và nhân bánh theo phiên bản',
            storage: 'Bảo quản nơi khô ráo, thoáng mát; dùng theo hạn ghi trên hộp.'
        },
        'bánh trung thu matcha': {
            ingredients: 'Bột matcha, bột bánh, đường, dầu thực vật và nhân bánh theo phiên bản',
            storage: 'Bảo quản nơi khô ráo, thoáng mát; dùng theo hạn ghi trên hộp.'
        },
        'bánh xu xê wedding': {
            ingredients: 'Bột năng, đậu xanh, đường, dừa và mè rang',
            storage: 'Bảo quản kín nơi thoáng mát, dùng ngon nhất trong ngày.'
        },
        'chocolate and strawberry cookies': {
            ingredients: 'Bột mì, bơ, trứng, chocolate, dâu tây, đường và sữa',
            storage: 'Bảo quản kín nơi khô mát, dùng ngon nhất trong 3–5 ngày.'
        },
        'christmas macaroon cookies': {
            ingredients: 'Bột hạnh nhân, lòng trắng trứng, đường và nhân kem trang trí',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng ngon nhất trong 3–5 ngày.'
        },
        'cookies mix match': {
            ingredients: 'Bột mì, bơ, trứng, chocolate, trái cây, cacao và các loại hạt',
            storage: 'Bảo quản kín nơi khô mát, dùng ngon nhất trong 3–5 ngày.'
        },
        'mew cute macaroon': {
            ingredients: 'Bột hạnh nhân, lòng trắng trứng, đường, kem tươi và mâm xôi',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng ngon nhất trong 3–5 ngày.'
        },
        'blueberry mousse purple': {
            ingredients: 'Việt quất, kem tươi, phô mai kem, sữa, gelatin và đế bánh quy',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng ngon nhất trong 2 ngày.'
        },
        'cream strawberry three layers': {
            ingredients: 'Bột mì, trứng, sữa, kem tươi, dâu tây và đường',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng ngon nhất trong 1–2 ngày.'
        },
        'mousse matcha cháy': {
            ingredients: 'Phô mai kem, matcha, trứng, kem tươi, đậu đỏ và đường',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng ngon nhất trong 2–3 ngày.'
        },
        'bánh kem dâu tây': {
            ingredients: 'Bột mì, trứng, sữa, kem tươi, dâu tây và đường',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng ngon nhất trong 1–2 ngày.'
        },
        'strawberry chocolate heart cake': {
            ingredients: 'Bột mì, trứng, cacao, chocolate, kem tươi, dâu tây và sữa',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng ngon nhất trong 1–2 ngày.'
        },
        'assorted puff egg tarts': {
            ingredients: 'Bột mì, bơ, trứng, sữa, kem trứng và đường',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng ngon nhất trong ngày.'
        },
        'blue blossom bento cake': {
            ingredients: 'Bột mì, trứng, sữa, bơ, kem tươi và đường',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng ngon nhất trong 1–2 ngày.'
        },
        'blush cherry tier bento': {
            ingredients: 'Bột mì, trứng, sữa, kem tươi, cherry và đường',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 1–2 ngày.'
        },
        'botanical slice mousse': {
            ingredients: 'Kem tươi, sữa, gelatin, cốt bánh, trái cây và đường',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 1–2 ngày.'
        },
        'buttercream lily cake': {
            ingredients: 'Bột mì, trứng, sữa, bơ, kem bơ và đường',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng ngon nhất trong 2 ngày.'
        },
        'citrus & chocolate cheesecake': {
            ingredients: 'Phô mai kem, chocolate, kem tươi, trứng, cam chanh và đế bánh quy',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 2–3 ngày.'
        },
        'crimson fig cheesecake': {
            ingredients: 'Phô mai kem, kem tươi, trứng, quả sung và đế bánh quy',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 2–3 ngày.'
        },
        'cute critters bento cake': {
            ingredients: 'Bột mì, trứng, sữa, kem tươi, bơ và đường',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng ngon nhất trong 1–2 ngày.'
        },
        'cutout strawberry bunny birthday cake': {
            ingredients: 'Bột mì, trứng, sữa, kem tươi, dâu tây và đường',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 1–2 ngày.'
        },
        'floral whisper wedding cake': {
            ingredients: 'Bột mì, trứng, sữa, bơ, kem bơ và trang trí thực phẩm',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng ngon nhất trong 2 ngày.'
        },
        'four seasons donut box': {
            ingredients: 'Bột mì, trứng, sữa, bơ, men nở, đường và các loại nhân',
            storage: 'Bảo quản kín nơi khô mát, dùng ngon nhất trong ngày.'
        },
        'lemon & thyme cheesecake': {
            ingredients: 'Phô mai kem, kem tươi, trứng, chanh vàng, lá thyme và đế bánh quy',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 2–3 ngày.'
        },
        'little bear grape tart': {
            ingredients: 'Bột mì, bơ, trứng, kem custard và nho tươi',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng ngon nhất trong ngày.'
        },
        'mâm bánh cưới truyền thống': {
            ingredients: 'Bột nếp, đậu xanh, dừa, mè và đường',
            storage: 'Bảo quản kín nơi thoáng mát, dùng theo hạn ghi trên hộp.'
        },
        'pink mushroom forest cake': {
            ingredients: 'Bột mì, trứng, sữa, kem tươi, chocolate và đường',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 1–2 ngày.'
        },
        'pistachio berry cheesecake': {
            ingredients: 'Phô mai kem, kem tươi, trứng, hạt pistachio, quả mọng và đế bánh quy',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 2–3 ngày.'
        },
        'red berry meadow tart': {
            ingredients: 'Bột mì, bơ, trứng, kem custard và các loại quả mọng',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng ngon nhất trong ngày.'
        },
        'set bánh trung thu mix vị 2026': {
            ingredients: 'Bột bánh nướng, hạt sen, đậu xanh, trứng muối và nhân theo từng vị',
            storage: 'Bảo quản nơi khô ráo, thoáng mát; dùng theo hạn ghi trên hộp.'
        },
        'shin-chan squad macarons': {
            ingredients: 'Bột hạnh nhân, lòng trắng trứng, đường và nhân kem',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng ngon nhất trong 3–5 ngày.'
        },
        'soft bloom birthday cake': {
            ingredients: 'Bột mì, trứng, sữa, kem tươi, bơ và đường',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng trong 1–2 ngày.'
        },
        'sprinkle star donuts': {
            ingredients: 'Bột mì, trứng, sữa, bơ, men nở, đường và cốm trang trí',
            storage: 'Bảo quản kín nơi khô mát, dùng ngon nhất trong ngày.'
        },
        'starry butter bears cookies': {
            ingredients: 'Bột mì, bơ, trứng, đường, vanilla và chocolate trang trí',
            storage: 'Bảo quản kín nơi khô ráo, dùng ngon nhất trong 3–5 ngày.'
        },
        'tropical mango custard tart': {
            ingredients: 'Bột mì, bơ, trứng, kem custard và xoài tươi',
            storage: 'Bảo quản ngăn mát 2–6°C, dùng ngon nhất trong ngày.'
        }
    };

    var DEFAULT_INFO = {
        ingredients: 'Bột mì, trứng gà, sữa tươi, bơ, đường và các nguyên liệu tươi chọn lọc.',
        storage: 'Bảo quản ngăn mát 2–6°C, nên dùng trong 1–3 ngày.'
    };
    var info = EXTRA[product.name.toLowerCase()] || DEFAULT_INFO;

    // ---- Xử lý giá & kích thước ----
    function toNumber(str) { return parseInt(String(str).replace(/\D/g, ''), 10) || 0; }
    function toMoney(n) { return n.toLocaleString('vi-VN') + 'đ'; }
    function formatStars(stars) {
        return stars === '4.5'
            ? '★★★★<span class="half-star" aria-label="Nửa sao">★</span>'
            : stars;
    }

    var basePrice = toNumber(product.price);
    var baseOld = toNumber(product.oldPrice);

    // Chỉ bánh từ 100.000đ trở lên mới có chọn size (mini/cupcake/tart thì không)
    var hasSize = basePrice >= 100000 && product.hasSize !== false && product.category !== 'cookies';
    var SIZES = [
        { label: 'Mini (10cm)', rate: 0.5 },
        { label: 'Size S (16cm)', rate: 1 },
        { label: 'Size M (20cm)', rate: 1.4 },
        { label: 'Size L (24cm)', rate: 1.8 }
    ];
    var sizeIndex = 1;
    var qty = 1;

    // ---- Dựng giao diện ----
    function render() {
        var rate = hasSize ? SIZES[sizeIndex].rate : 1;
        var price = Math.round(basePrice * rate / 1000) * 1000;
        var old = baseOld ? Math.round(baseOld * rate / 1000) * 1000 : 0;

        var sizeHTML = '';
        if (hasSize) {
            sizeHTML = '<div class="option-group"><div class="filter-title">Kích thước</div><div class="size-list">';
            SIZES.forEach(function (s, i) {
                sizeHTML += '<button type="button" class="size-btn' + (i === sizeIndex ? ' active' : '') +
                    '" data-size="' + i + '">' + s.label + '</button>';
            });
            sizeHTML += '</div></div>';
        }

        box.innerHTML =
            '<article class="detail-card">' +
                '<div class="detail-image">' +
                    (product.badge ? '<span class="badge ' + product.badgeClass + '">' + product.badge + '</span>' : '') +
                    '<img src="' + product.image + '" alt="' + product.name + '">' +
                '</div>' +
                '<div class="detail-info">' +
                    '<h1>' + product.name + '</h1>' +
                    '<div class="rating">' + formatStars(product.stars) + ' <span>(' + product.reviews + ' đánh giá)</span></div>' +
                (product.sales ? '<p class="sales-count detail-sales">Đã bán ' + product.sales + '</p>' : '') +
                    '<div class="price-box">' +
                        '<span class="price-current detail-price">' + toMoney(price * 1) + '</span>' +
                        (old ? '<span class="price-old">' + toMoney(old) + '</span>' : '') +
                    '</div>' +
                    '<p class="detail-desc">' + product.desc + '</p>' +
                    sizeHTML +
                    '<div class="option-group">' +
                        '<div class="filter-title">Số lượng</div>' +
                        '<div class="qty-box">' +
                            '<button type="button" id="qtyMinus" aria-label="Giảm">−</button>' +
                            '<input type="number" id="qty" value="' + qty + '" min="1" max="99">' +
                            '<button type="button" id="qtyPlus" aria-label="Tăng">+</button>' +
                        '</div>' +
                    '</div>' +
                    '<p class="detail-total">Tạm tính: <strong>' + toMoney(price * qty) + '</strong></p>' +
                    '<div class="card-actions detail-actions">' +
                        '<button type="button" class="btn-detail detail-btn" id="btnBuy">Mua ngay</button>' +
                        '<button type="button" class="btn-add-cart detail-btn" id="btnAdd">Thêm vào giỏ</button>' +
                    '</div>' +
                    '<ul class="detail-meta">' +
                        '<li><strong>Thành phần:</strong> ' + info.ingredients + '</li>' +
                        '<li><strong>Bảo quản:</strong> ' + info.storage + '</li>' +
                        '<li><strong>Giao hàng:</strong> Nội thành Hà Nội trong ngày, đặt trước 1 ngày với bánh sinh nhật.</li>' +
                    '</ul>' +
                '</div>' +
            '</article>';

        bindEvents(price);
    }

    function bindEvents(price) {
        document.querySelectorAll('.size-btn').forEach(function (b) {
            b.addEventListener('click', function () {
                sizeIndex = parseInt(b.dataset.size, 10);
                render();
            });
        });

        var qtyInput = document.getElementById('qty');
        function setQty(v) {
            qty = Math.min(99, Math.max(1, v || 1));
            render();
        }
        document.getElementById('qtyMinus').addEventListener('click', function () { setQty(qty - 1); });
        document.getElementById('qtyPlus').addEventListener('click', function () { setQty(qty + 1); });
        qtyInput.addEventListener('change', function () { setQty(parseInt(qtyInput.value, 10)); });

        document.getElementById('btnAdd').addEventListener('click', function () {
            addToCart(price);
            alert('Đã thêm "' + product.name + '" vào giỏ hàng!');
        });
        document.getElementById('btnBuy').addEventListener('click', function () {
            addToCart(price);
            window.location.href = '../cart/cart.html';
        });
    }

    // ---- Giỏ hàng (localStorage) ----
    function getCart() {
        try {
            var cart = JSON.parse(localStorage.getItem('memoriCart')) || [];
            return Array.isArray(cart) ? cart : [];
        } catch (e) { return []; }
    }

    function addToCart(price) {
        var cart = getCart();
        var size = hasSize ? SIZES[sizeIndex].label : '';
        var found = cart.find(function (i) { return i.name === product.name && (i.size || '') === size; });

        if (found) {
            found.quantity = Math.min(99, Number(found.quantity ?? found.qty ?? 0) + qty);   // giỏ tối đa 99 mỗi món
            delete found.qty;
        } else {
            cart.push({
                // Mỗi size là một dòng riêng trong giỏ nên mã gồm cả tên và size
                id: (product.name + (size ? ' ' + size : '')).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
                name: product.name,
                detail: size,
                image: product.image,
                size: size,
                price: price,
                quantity: qty
            });
        }
        localStorage.setItem('memoriCart', JSON.stringify(cart));
        updateBadge();
    }

    function updateBadge() {
        var total = getCart().reduce(function (s, i) { return s + Number(i.quantity ?? i.qty ?? 0); }, 0);
        document.getElementById('cartBadge').textContent = total;
    }

    updateBadge();
    render();
})();