(function (global) {
  'use strict';

  const LGK = (global.LGK = global.LGK || {});

  // 30 Nhân vật Kinh Thánh kinh điển (Cựu Ước & Tân Ước) — chuẩn bản Truyền thống 1925
  // Mỗi nhân vật có 3 gợi ý theo độ khó giảm dần:
  //   clues[0]: Gợi ý 1 (Khó — đoán trúng được ×3 Xu)
  //   clues[1]: Gợi ý 2 (Vừa — đoán trúng được ×2 Xu)
  //   clues[2]: Gợi ý 3 (Dễ — đoán trúng được ×1 Xu)
  const BIBLE_CHARACTERS = [
    {
      id: 'ch01',
      name: 'Ê-li',
      testament: 'Cựu Ước',
      role: 'Tiên tri lớn tại Y-sơ-ra-ên',
      ref: '1 Các Vua 17–19; 2 Các Vua 2',
      clues: [
        'Từng trốn chạy vào đồng vắng, kiệt sức nằm ngủ dưới gốc cây giếng-giêng và được thiên sứ đem bánh nước đến cho ăn.',
        'Cầu nguyện xin lửa từ trời giáng xuống thiêu rụi của lễ trước mặt 450 tiên tri Ba-anh trên núi Cạt-mên.',
        'Không trải qua sự chết mà được Đức Chúa Trời cất thẳng lên trời trong cơn gió lốc cùng xe lửa và ngựa lửa.'
      ]
    },
    {
      id: 'ch02',
      name: 'Nô-ê',
      testament: 'Cựu Ước',
      role: 'Người công bình trước cơn nước lụt',
      ref: 'Sáng-thế Ký 6–9',
      clues: [
        'Sau khi bước ra khỏi nơi trú ẩn, ông lập bàn thờ đầu tiên trên đất mới và trồng một vườn nho.',
        'Thả một con quạ rồi ba lần thả chim bồ câu để kiểm tra xem nước trên mặt đất đã rút khô hay chưa.',
        'Vâng lời Đức Chúa Trời đóng chiếc tàu lớn bằng gỗ gô-phe cứu gia đình mình và các loài vật qua trận Đại Hồng Thủy.'
      ]
    },
    {
      id: 'ch03',
      name: 'Áp-ra-ham',
      testament: 'Cựu Ước',
      role: 'Tổ phụ của đức tin',
      ref: 'Sáng-thế Ký 12–22',
      clues: [
        'Từng dâng một phần mười chiến lợi phẩm cho Mên-chi-xê-đéc, vua Sa-lem và thầy tế lễ của Đức Chúa Trời Chí Cao.',
        'Rời bỏ quê hương U-rơ thuộc xứ Canh-đê đi đến nơi mình chưa biết, tin lời hứa dòng dõi đông như sao trên trời.',
        'Sẵn sàng vâng lời dâng con trai độc sanh Y-sác trên núi Mô-ri-a và thấy Đức Chúa Trời sắm sẵn chiên đực thay thế.'
      ]
    },
    {
      id: 'ch04',
      name: 'Giô-sép (Con Gia-cốp)',
      testament: 'Cựu Ước',
      role: 'Tể tướng xứ Ê-díp-tô',
      ref: 'Sáng-thế Ký 37–50',
      clues: [
        'Hai năm trời bị quên lãng trong ngục tối dù đã giải đúng chiêm bao cho quan tửu chánh của vua Pha-ra-ôn.',
        'Bị chính các anh ruột ganh ghét vì chiếc áo dài nhiều màu và bán cho đoàn lái buôn với giá 20 miếng bạc.',
        'Giải chiêm bao bảy năm được mùa, bảy năm đói kém rồi trở thành tể tướng quyền lực thứ hai tại Ê-díp-tô.'
      ]
    },
    {
      id: 'ch05',
      name: 'Môi-se',
      testament: 'Cựu Ước',
      role: 'Nhà lãnh đạo & người ban luật pháp',
      ref: 'Xuất Ê-díp-tô Ký 2–20',
      clues: [
        'Từng chăn chiên suốt 40 năm tại đồng vắng Ma-đi-an cho cha vợ là Giê-trô trước khi nhận sứ mạng lớn.',
        'Gặp Đức Chúa Trời phán từ giữa bụi gai cháy mà không bị thiêu tàn trên núi Hô-rếp.',
        'Giơ gậy rẽ nước Biển Đỏ dẫn dân Y-sơ-ra-ên ra khỏi Ê-díp-tô và nhận hai bảng Mười Điều Răn trên núi Si-na-i.'
      ]
    },
    {
      id: 'ch06',
      name: 'Giô-suê',
      testament: 'Cựu Ước',
      role: 'Vị tướng kế vị Môi-se',
      ref: 'Dân-số Ký 13–14; Giô-suê 1–24',
      clues: [
        'Cùng với Ca-lép là hai trong mười hai thám tử duy nhất đem báo cáo đầy đức tin về xứ Ca-na-an.',
        'Từng cầu nguyện xin mặt trời dừng lại tại Ga-ba-ôn và mặt trăng ngừng trên trũng A-gia-lôn giữa trận chiến.',
        'Dẫn dân Y-sơ-ra-ên đi quanh thành Giê-ri-cô bảy ngày khiến tường thành sụp đổ, và tuyên bố: “Ta và nhà ta sẽ phục sự Đức Giê-hô-va”.'
      ]
    },
    {
      id: 'ch07',
      name: 'Ghê-đê-ôn',
      testament: 'Cựu Ước',
      role: 'Quan xét dũng cảm của Y-sơ-ra-ên',
      ref: 'Các Quan Xét 6–7',
      clues: [
        'Khi thiên sứ hiện ra gọi là “người dõng sĩ”, ông đang lén đạp lúa mì trong bàn ép nho để trốn quân Ma-đi-an.',
        'Xin Chúa làm dấu lạ hai đêm liền với một nắm lông chiên: đêm thứ nhất lông ướt đất khô, đêm sau lông khô đất ướt.',
        'Dẫn đội quân chỉ còn đúng 300 người cầm kèn và bình có đuốc đánh tan đạo quân Ma-đi-an đông như cào cào.'
      ]
    },
    {
      id: 'ch08',
      name: 'Sam-sôn',
      testament: 'Cựu Ước',
      role: 'Quan xét có sức mạnh phi thường',
      ref: 'Các Quan Xét 13–16',
      clues: [
        'Đưa ra câu đố nổi tiếng trong tiệc cưới: “Từ kẻ ăn ra đồ ăn, từ kẻ mạnh ra đồ ngọt” sau khi thấy mật ong trong xác sư tử.',
        'Dùng một khúc xương hàm lừa tươi đánh bại một ngàn quân Phi-li-tin tại Lê-hi.',
        'Bị Đa-li-la dụ dỗ tiết lộ bí mật sức mạnh nằm ở bảy lọn tóc chưa từng cắt của người Na-xi-rê.'
      ]
    },
    {
      id: 'ch09',
      name: 'Ru-tơ',
      testament: 'Cựu Ước',
      role: 'Người phụ nữ Mô-áp chung thủy',
      ref: 'Sách Ru-tơ 1–4',
      clues: [
        'Đi mót lúa sau lưng các thợ gặt trên cánh đồng của Bô-ô tại Bết-lê-hem để nuôi mẹ chồng góa bụa.',
        'Là bà cố của vua Đa-vít và được ghi tên trong gia phả của Đức Chúa Giê-xu Christ.',
        'Nói với mẹ chồng Na-ô-mi câu bất hủ: “Dân sự của mẹ tức là dân sự của con; Đức Chúa Trời của mẹ tức là Đức Chúa Trời của con”.'
      ]
    },
    {
      id: 'ch10',
      name: 'Sa-mu-ên',
      testament: 'Cựu Ước',
      role: 'Tiên tri & quan xét cuối cùng',
      ref: '1 Sa-mu-ên 1–16',
      clues: [
        'Mỗi năm mẹ ông là An-ne may một chiếc áo choàng nhỏ mang lên Si-lô thăm ông khi ông hầu việc trong đền tạm.',
        'Ba lần nghe tiếng gọi trong đêm và tưởng là thầy tế lễ Hê-li, rồi đáp: “Xin Đức Giê-hô-va phán, vì kẻ tôi tớ Ngài đương nghe”.',
        'Là vị tiên tri được Chúa sai xức dầu cho hai vị vua đầu tiên của Y-sơ-ra-ên là Sau-lơ và Đa-vít.'
      ]
    },
    {
      id: 'ch11',
      name: 'Đa-vít',
      testament: 'Cựu Ước',
      role: 'Vua thứ hai của Y-sơ-ra-ên & tác giả Thi-thiên',
      ref: '1 Sa-mu-ên 16–17; Thi-thiên 23',
      clues: [
        'Có tình bạn keo sơn sâu đậm với Giô-na-than và hai lần tha mạng cho vua Sau-lơ dù có cơ hội trong hang đá.',
        'Là người gảy đàn cầm xua tan tà thần và sáng tác phần lớn các bài ca trong sách Thi-thiên, trong đó có Thi-thiên 23.',
        'Từ chàng trai chăn chiên trẻ tuổi dùng trành ném một hòn đá hạ gục người khổng lồ Gô-li-át.'
      ]
    },
    {
      id: 'ch12',
      name: 'Sa-lô-môn',
      testament: 'Cựu Ước',
      role: 'Vị vua khôn ngoan nhất Y-sơ-ra-ên',
      ref: '1 Các Vua 3–10; Châm-ngôn',
      clues: [
        'Nữ hoàng xứ Sê-ba lặn lội đường xa đem nhiều vàng và hương liệu đến để thử tài trí bằng những câu hỏi khó.',
        'Đứng ra xây dựng Đền thờ tráng lệ đầu tiên cho Đức Giê-hô-va tại Giê-ru-sa-lem theo bản vẽ vua cha để lại.',
        'Không xin giàu sang hay sống lâu mà chỉ xin tấm lòng khôn sáng để xét đoán, nổi tiếng với vụ phân xử hai người mẹ tranh một đứa trẻ.'
      ]
    },
    {
      id: 'ch13',
      name: 'Ê-li-sê',
      testament: 'Cựu Ước',
      role: 'Tiên tri kế vị Ê-li',
      ref: '2 Các Vua 2–5',
      clues: [
        'Làm phép lạ khiến lưỡi rìu bằng sắt rớt xuống sông Giô-đanh nổi lên trên mặt nước.',
        'Hướng dẫn quan tổng binh Na-a-man xuống tắm bảy lần dưới sông Giô-đanh để được chữa lành bệnh phung.',
        'Cầu xin được nhận phần gấp đôi thần cảm của thầy mình là tiên tri Ê-li và nhặt lấy áo choàng của thầy rơi lại.'
      ]
    },
    {
      id: 'ch14',
      name: 'Ê-xơ-tê',
      testament: 'Cựu Ước',
      role: 'Hoàng hậu giải cứu dân Do Thái',
      ref: 'Sách Ê-xơ-tê 2–8',
      clues: [
        'Tên Do Thái ban đầu của nàng là Ha-đa-sa, được anh họ Mạc-đô-chê nuôi dưỡng từ nhỏ tại kinh đô Su-sơ.',
        'Kêu gọi toàn dân kiêng ăn cầu nguyện ba ngày đêm trước khi liều mạng bước vào sân trong chầu vua A-suê-ru không được gọi.',
        'Vạch trần âm mưu tàn độc của gian thần Ha-man và cứu sống cả dân tộc Do Thái với lời quyết tâm: “Nếu tôi phải chết thì tôi chết”.'
      ]
    },
    {
      id: 'ch15',
      name: 'Gióp',
      testament: 'Cựu Ước',
      role: 'Tấm gương nhịn nhục giữa hoạn nạn',
      ref: 'Sách Gióp 1–42',
      clues: [
        'Ba người bạn là Ê-li-pha, Binh-đát và Xô-pha đến ngồi im lặng với ông bảy ngày bảy đêm rồi tranh luận dài về nỗi khổ.',
        'Bị mất sạch tài sản, đàn con và mắc ung nhọt khắp thân mình trong cùng một thời gian nhưng vẫn giữ trọn lòng kính sợ Chúa.',
        'Tuyên bố câu nổi tiếng: “Đức Giê-hô-va đã ban cho, Đức Giê-hô-va lại cất đi; đáng ngợi khen danh Đức Giê-hô-va!” và sau được ban phước gấp đôi.'
      ]
    },
    {
      id: 'ch16',
      name: 'Ê-sai',
      testament: 'Cựu Ước',
      role: 'Đại tiên tri về Đấng Mê-si',
      ref: 'Ê-sai 6; 53',
      clues: [
        'Một thiên sứ Sê-ra-phim lấy cục than lửa hồng từ bàn thờ chạm vào môi ông để cất đi tội lỗi trước khi sai đi.',
        'Thấy Chúa ngự trên ngôi rất cao sang và đáp lại lời kêu gọi: “Có tôi đây; xin hãy sai tôi!”.',
        'Viết lời tiên tri rất rõ về Đấng Chịu Khổ (chương 53) và Con Trẻ Em-ma-nu-ên sẽ sanh ra cho chúng ta.'
      ]
    },
    {
      id: 'ch17',
      name: 'Giê-rê-mi',
      testament: 'Cựu Ước',
      role: 'Vị tiên tri hay khóc',
      ref: 'Giê-rê-mi 1; 29; Ca-thương',
      clues: [
        'Từng bị ném xuống một cái hầm đầy bùn lầy vì rao truyền lời cảnh báo thẳng thắn cho thành Giê-ru-sa-lem.',
        'Khi Chúa kêu gọi, ông thưa rằng mình chỉ là một con trẻ không biết nói, nhưng Chúa đã biết ông từ trước khi tạo nên trong lòng mẹ.',
        'Được mệnh danh là “vị tiên tri hay khóc”, tác giả sách Ca-thương và câu hứa nổi tiếng: “Ta biết ý tưởng Ta nghĩ đối cùng các ngươi là ý tưởng bình an”.'
      ]
    },
    {
      id: 'ch18',
      name: 'Đa-ni-ên',
      testament: 'Cựu Ước',
      role: 'Tiên tri & quan lớn tại Ba-by-lôn',
      ref: 'Đa-ni-ên 1–6',
      clues: [
        'Giải nghĩa bốn chữ huyền bí “Mê-nê, Mê-nê, Tê-ken, U-pha-sin” do bàn tay hiện ra viết trên vách cung điện vua Bên-xát-sa.',
        'Quyết tâm không làm ô uế mình bằng đồ ăn ngon và rượu vua, chỉ xin ăn rau và uống nước lã suốt mười ngày thử nghiệm.',
        'Vẫn mở cửa sổ hướng về Giê-ru-sa-lem cầu nguyện mỗi ngày ba lần nên bị ném vào hang sư tử, nhưng thiên sứ đã bịt miệng sư tử lại.'
      ]
    },
    {
      id: 'ch19',
      name: 'Giô-na',
      testament: 'Cựu Ước',
      role: 'Tiên tri được sai đến thành Ni-ni-ve',
      ref: 'Sách Giô-na 1–4',
      clues: [
        'Từng buồn bực vì một dây dưa leo mọc lên che nắng chỉ sau một đêm rồi lại bị sâu cắn héo rũ sáng hôm sau.',
        'Lên tàu đi Ta-rê-si để trốn tránh sứ mạng rao giảng sự ăn năn cho thành phố lớn Ni-ni-ve.',
        'Bị ném xuống biển giữa cơn bão dữ, nằm trong bụng cá lớn ba ngày ba đêm rồi cầu nguyện và được nhả lên bờ.'
      ]
    },
    {
      id: 'ch20',
      name: 'Giăng Báp-tít',
      testament: 'Tân Ước',
      role: 'Người dọn đường cho Chúa Giê-xu',
      ref: 'Ma-thi-ơ 3; Giăng 1',
      clues: [
        'Là con trai của thầy tế lễ Xa-cha-ri và bà Ê-li-sa-bét, mặc áo lông lạc đà và ăn châu chấu cùng mật ong rừng.',
        'Tuyên bố với tấm lòng khiêm nhường: “Ngài phải dấy lên, ta phải hạ xuống” và chỉ vào Chúa Giê-xu gọi là “Chiên Con của Đức Chúa Trời”.',
        'Rao giảng phép báp-têm ăn năn tại sông Giô-đanh và chính tay làm phép báp-têm cho Đức Chúa Giê-xu.'
      ]
    },
    {
      id: 'ch21',
      name: 'Ma-ri (Mẹ Chúa Giê-xu)',
      testament: 'Tân Ước',
      role: 'Người nữ được ơn trước mặt Chúa',
      ref: 'Lu-ca 1–2; Giăng 2',
      clues: [
        'Cất lên bài ca ngợi khen “Linh hồn tôi ngợi khen Chúa” khi đến thăm người chị họ Ê-li-sa-bét ở miền núi Giu-đê.',
        'Tại tiệc cưới Ca-na, bà dặn các đầy tớ: “Người bảo chi, hãy vâng theo cả” trước phép lạ hóa nước thành rượu đầu tiên.',
        'Được thiên sứ Gáp-ri-ên báo tin tại Na-xa-rét và đáp: “Tôi đây là tôi tớ Chúa; xin sự ấy xảy ra cho tôi như lời người truyền!”.'
      ]
    },
    {
      id: 'ch22',
      name: 'Phi-e-rơ',
      testament: 'Tân Ước',
      role: 'Sứ đồ nhiệt thành của Chúa Giê-xu',
      ref: 'Ma-thi-ơ 14; 16; Công-vụ 2',
      clues: [
        'Tên cũ là Si-môn, làm nghề đánh cá tại biển Ga-li-lê cùng em trai là Anh-rê trước khi bỏ lưới đi theo Chúa.',
        'Bước xuống thuyền đi trên mặt sóng hướng về phía Chúa Giê-xu nhưng suýt chìm khi nhìn thấy gió lớn và sợ hãi.',
        'Từng chối Chúa ba lần trước khi gà gáy, sau được Chúa phục hồi và giảng bài giảng ngày Lễ Ngũ Tuần khiến 3.000 người tin nhận.'
      ]
    },
    {
      id: 'ch23',
      name: 'Phao-lô',
      testament: 'Tân Ước',
      role: 'Sứ đồ cho dân ngoại',
      ref: 'Công-vụ 9; Phi-líp 4; 2 Ti-mô-thê 4',
      clues: [
        'Xuất thân từ thành Tạt-sơ, học luật dưới chân thầy Ga-ma-li-ên và tự làm nghề may trại để sinh sống khi đi truyền giáo.',
        'Tên cũ là Sau-lơ; trên đường đi Đa-mách bắt bớ Hội Thánh, ông thấy ánh sáng chói lòa từ trời và bị mù mắt ba ngày.',
        'Thực hiện ba hành trình truyền giáo lớn và viết phần lớn các thư tín Tân Ước như Rô-ma, Cô-rinh-tô, Phi-líp, Ê-phê-sô.'
      ]
    },
    {
      id: 'ch24',
      name: 'Ma-thi-ơ',
      testament: 'Tân Ước',
      role: 'Sứ đồ & tác giả sách Phúc Âm thứ nhất',
      ref: 'Ma-thi-ơ 9:9; Lu-ca 5:27',
      clues: [
        'Còn được gọi là Lê-vi, con của A-phê; ngay sau khi theo Chúa, ông mở tiệc lớn tại nhà mời nhiều đồng nghiệp đến gặp Chúa.',
        'Tác phẩm của ông trích dẫn Cựu Ước rất nhiều lần để chứng minh Chúa Giê-xu là Vua Mê-si đã được hứa trước.',
        'Đang ngồi tại sở thâu thuế thì nghe Chúa Giê-xu phán “Hãy theo Ta”, liền bỏ mọi sự đứng dậy đi theo Ngài.'
      ]
    },
    {
      id: 'ch25',
      name: 'Lu-ca',
      testament: 'Tân Ước',
      role: 'Thầy thuốc & sử gia của Hội Thánh đầu tiên',
      ref: 'Cô-lô-se 4:14; Lu-ca 1:1–4; Công-vụ 1',
      clues: [
        'Là người bạn đồng hành trung tín, ở lại bên sứ đồ Phao-lô cho đến những ngày cuối cùng trong tù tại Rô-ma.',
        'Được sứ đồ Phao-lô gọi trìu mến là “thầy thuốc yêu dấu”, người ngoại duy nhất góp bút viết Kinh Thánh Tân Ước.',
        'Tác giả của hai cuốn sách nối tiếp nhau gửi cho ông Thê-ô-phi-lơ: Tin Lành thứ ba và sách Công-vụ các Sứ đồ.'
      ]
    },
    {
      id: 'ch26',
      name: 'Giăng (Sứ đồ)',
      testament: 'Tân Ước',
      role: 'Môn đồ Chúa yêu',
      ref: 'Giăng 13; 21; Khải-huyền 1',
      clues: [
        'Cùng anh trai là Gia-cơ được Chúa Giê-xu đặt biệt danh là “Bô-a-nẹt”, nghĩa là con trai của sấm sét.',
        'Đứng dưới chân thập tự giá và được Chúa Giê-xu trao phó chăm sóc bà Ma-ri như mẹ ruột mình.',
        'Tự xưng là “môn đồ Chúa yêu”, viết sách Tin Lành Giăng, ba thư tín và nhận khải tượng viết sách Khải-huyền tại đảo Bát-mô.'
      ]
    },
    {
      id: 'ch27',
      name: 'Ê-tiên',
      testament: 'Tân Ước',
      role: 'Người tuẫn đạo đầu tiên của Hội Thánh',
      ref: 'Công-vụ 6–7',
      clues: [
        'Là một trong bảy chấp sự đầu tiên đầy dẫy Đức Thánh Linh và sự khôn ngoan được chọn để lo việc phân phát bàn ăn.',
        'Khi đứng trước Tòa Công luận biện hộ cho đức tin, mọi người thấy mặt ông sáng rực như mặt thiên sứ.',
        'Là tín đồ tuẫn đạo đầu tiên bị ném đá đến chết, nhưng vẫn quỳ xuống cầu nguyện xin Chúa đừng đổ tội ấy cho họ.'
      ]
    },
    {
      id: 'ch28',
      name: 'Xa-chê',
      testament: 'Tân Ước',
      role: 'Người trưởng thâu thuế tại Giê-ri-cô',
      ref: 'Lu-ca 19:1–10',
      clues: [
        'Sau cuộc gặp gỡ đổi đời, ông hứa đem phân nửa gia tài cho kẻ nghèo và đền gấp tư nếu từng làm thiệt hại ai.',
        'Là người giàu có đứng đầu những kẻ thâu thuế ở thành Giê-ri-cô nhưng có vóc dáng rất thấp bé.',
        'Chạy trước trèo lên cây sung để nhìn thấy Chúa Giê-xu đi qua, và được Chúa gọi đích danh xuống để vào nhà ông ở trọ.'
      ]
    },
    {
      id: 'ch29',
      name: 'Ti-mô-thê',
      testament: 'Tân Ước',
      role: 'Mục sư trẻ, con thật trong đức tin của Phao-lô',
      ref: 'Công-vụ 16; 1 & 2 Ti-mô-thê',
      clues: [
        'Được nuôi dưỡng đức tin chân thành từ thuở thơ ấu nhờ bà ngoại Lô-ít và mẹ là Ơ-nít.',
        'Sứ đồ Phao-lô từng dặn ông dùng một chút rượu vì hay đau dạ dày và nhắc nhở giữ gìn ân tứ Chúa ban.',
        'Là người học trò trẻ được Phao-lô gửi hai lá thư mục vụ kèm câu khích lệ nổi tiếng: “Chớ để người ta khinh con vì trẻ tuổi”.'
      ]
    },
    {
      id: 'ch30',
      name: 'Ni-cô-đem',
      testament: 'Tân Ước',
      role: 'Người Pha-ri-si & thành viên Tòa Công luận',
      ref: 'Giăng 3; 7:50; 19:39',
      clues: [
        'Cùng với Giô-sép người A-ri-ma-thê đem khoảng một trăm cân mộc dược và trầm hương đến liệm xác Chúa Giê-xu.',
        'Là giáo sư lớn của dân Y-sơ-ra-ên nhưng từng thắc mắc: “Người đã già rồi làm sao sanh lại được?”.',
        'Ban đêm lén đến gặp Chúa Giê-xu và được nghe trực tiếp lời dạy nổi tiếng về “sanh lại” cùng câu Giăng 3:16.'
      ]
    },
    {
      id: 'ch31',
      name: 'Y-sác',
      testament: 'Cựu Ước',
      role: 'Con trai của lời hứa',
      ref: 'Sáng-thế Ký 21–26',
      clues: [
        'Kiên nhẫn đào lại nhiều cái giếng bị quân Phi-li-tin lấp và tránh tranh chấp cho đến khi gặp giếng Rê-hô-bốt rộng rãi.',
        'Đầy tớ của cha ông đi xa đến Mê-sô-bô-ta-mi cầu nguyện bên giếng nước để tìm vợ cho ông là bà Rê-bê-ca.',
        'Tên ông có nghĩa là “tiếng cười”, được sanh ra khi cha mẹ đã rất cao tuổi và từng cùng cha vác củi lên núi Mô-ri-a.'
      ]
    },
    {
      id: 'ch32',
      name: 'Gia-cốp',
      testament: 'Cựu Ước',
      role: 'Tổ phụ của 12 chi phái Y-sơ-ra-ên',
      ref: 'Sáng-thế Ký 27–32',
      clues: [
        'Làm việc cần mẫn suốt mười bốn năm cho cậu La-ban để cưới được người mình yêu là Ra-chên.',
        'Nằm gối đầu trên hòn đá tại Bê-tên và chiêm bao thấy cái thang bắc từ đất đến trời có thiên sứ lên xuống.',
        'Vật lộn với Thiên Sứ suốt đêm bên khe Gia-bốc cho đến hừng đông rồi được đổi tên thành Y-sơ-ra-ên.'
      ]
    },
    {
      id: 'ch33',
      name: 'A-rôn',
      testament: 'Cựu Ước',
      role: 'Thầy tế lễ thượng phẩm đầu tiên',
      ref: 'Xuất Ê-díp-tô Ký 4; 28; Dân-số Ký 17',
      clues: [
        'Cây gậy có khắc tên ông đặt trong Đền tạm qua một đêm đã nứt chồi, trổ hoa và kết trái hạnh nhân chín.',
        'Cùng với Hu-rơ đỡ hai cánh tay của Môi-se giơ cao trên đỉnh đồi để dân Y-sơ-ra-ên chiến thắng quân A-ma-léc.',
        'Là anh ruột có tài ăn nói của Môi-se và trở thành thầy tế lễ thượng phẩm đầu tiên của dân Y-sơ-ra-ên.'
      ]
    },
    {
      id: 'ch34',
      name: 'Ca-lép',
      testament: 'Cựu Ước',
      role: 'Chiến sĩ già dặn đầy đức tin',
      ref: 'Dân-số Ký 13–14; Giô-suê 14',
      clues: [
        'Dù đã 85 tuổi, ông vẫn mạnh mẽ nói rằng sức lực mình còn y nguyên như ngày 40 tuổi để ra trận.',
        'Cầu xin Giô-suê ban cho mình vùng núi Hếp-rôn nơi có những người khổng lồ A-nác để chinh phục.',
        'Cùng với Giô-suê là hai thám tử duy nhất trọn lòng theo Đức Giê-hô-va và được phép bước vào Đất Hứa.'
      ]
    },
    {
      id: 'ch35',
      name: 'Đê-bô-ra',
      testament: 'Cựu Ước',
      role: 'Nữ tiên tri & quan xét của Y-sơ-ra-ên',
      ref: 'Các Quan Xét 4–5',
      clues: [
        'Thường ngồi dưới gốc cây chà là giữa Ra-ma và Bê-tên để xét xử công bình cho dân sự tìm đến.',
        'Sáng tác một trong những bài ca chiến thắng cổ xưa và hùng tráng nhất trong Kinh Thánh.',
        'Là nữ quan xét duy nhất của Y-sơ-ra-ên, cùng tướng Ba-rác dẫn dân đánh bại 900 cỗ xe sắt của Si-sê-ra.'
      ]
    },
    {
      id: 'ch36',
      name: 'Na-ô-mi',
      testament: 'Cựu Ước',
      role: 'Người mẹ chồng đầy lòng nhân hậu',
      ref: 'Sách Ru-tơ 1–4',
      clues: [
        'Khi trở về quê cũ Bết-lê-hem sau chuỗi ngày mất mát, bà bảo mọi người đừng gọi tên cũ mà hãy gọi bà là Ma-ra (cay đắng).',
        'Khuyên nhủ hai nàng dâu trẻ trở về nhà cha mẹ ruột để tìm hạnh phúc mới sau khi chồng và hai con trai bà qua đời.',
        'Được nàng dâu người Mô-áp là Ru-tơ hết lòng gắn bó chăm sóc và sau này ẵm cháu nội Ô-bết trong niềm vui lớn.'
      ]
    },
    {
      id: 'ch37',
      name: 'Giô-na-than',
      testament: 'Cựu Ước',
      role: 'Hoàng tử trung nghĩa & bạn tri kỷ của Đa-vít',
      ref: '1 Sa-mu-ên 14; 18; 20',
      clues: [
        'Chỉ cùng một người vác binh khí trèo vách đá đánh tan đồn quân Phi-li-tin với đức tin: “Không chi ngăn trở Chúa giải cứu bằng nhiều hay ít người”.',
        'Bắn ba mũi tên bên hòn đá Ê-xên làm mật hiệu báo tin nguy hiểm giúp bạn thân kịp chạy trốn khỏi vua cha.',
        'Là con trai trưởng của vua Sau-lơ, cởi áo choàng và gươm mình trao cho Đa-vít kết giao tình bạn mẫu mực nhất Kinh Thánh.'
      ]
    },
    {
      id: 'ch38',
      name: 'Nê-hê-mi',
      testament: 'Cựu Ước',
      role: 'Quan tổng đốc xây lại tường thành',
      ref: 'Sách Nê-hê-mi 1–6',
      clues: [
        'Giữ chức quan tửu chánh hầu rượu trước mặt vua Ạt-ta-xét-xe tại cung điện Su-sơ.',
        'Bố trí dân sự vừa một tay cầm bay xây tường, vừa một tay cầm giáo phòng thủ trước sự phá rối của San-ba-lát.',
        'Kêu gọi dân sự đồng lòng xây dựng lại trọn vẹn tường thành Giê-ru-sa-lem hoang tàn chỉ trong đúng 52 ngày.'
      ]
    },
    {
      id: 'ch39',
      name: 'E-xơ-ra',
      testament: 'Cựu Ước',
      role: 'Thầy thông giáo & thầy tế lễ thông thạo Luật pháp',
      ref: 'Sách E-xơ-ra 7; Nê-hê-mi 8',
      clues: [
        'Định chí tra xét luật pháp của Đức Giê-hô-va, làm theo và dạy các luật lệ ấy cho dân Y-sơ-ra-ên.',
        'Đứng trên bục gỗ đọc rõ ràng sách Luật pháp từ sáng sớm đến trưa khiến toàn dân cảm động rơi lệ ăn năn.',
        'Dẫn đoàn người lưu đày đợt hai từ Ba-by-lôn trở về Giê-ru-sa-lem để phục hưng đời sống thờ phượng.'
      ]
    },
    {
      id: 'ch40',
      name: 'Ha-ba-cúc',
      testament: 'Cựu Ước',
      role: 'Tiên tri của niềm vui giữa thử thách',
      ref: 'Sách Ha-ba-cúc 1–3',
      clues: [
        'Từng đứng trên chòi canh để lắng nghe xem Đức Giê-hô-va sẽ đáp lời thắc mắc của mình về sự bất công ra sao.',
        'Viết câu nền tảng được Tân Ước trích dẫn nhiều lần: “Người công bình sẽ sống bởi đức tin mình”.',
        'Cất lên bài ca đức tin tuyệt đẹp: “Dầu cây vả sẽ không nứt lộc nữa… tôi cũng sẽ vui mừng trong Đức Giê-hô-va”.'
      ]
    },
    {
      id: 'ch41',
      name: 'Ê-xê-chi-ên',
      testament: 'Cựu Ước',
      role: 'Tiên tri của những khải tượng kỳ diệu',
      ref: 'Ê-xê-chi-ên 1; 37',
      clues: [
        'Nhận lời kêu gọi bên bờ sông Kê-ba tại xứ lưu đày Ba-by-lôn với khải tượng bốn sinh vật và bánh xe đầy mắt.',
        'Được Chúa ví như “người canh giữ cho nhà Y-sơ-ra-ên” có trách nhiệm thổi kèn cảnh báo dân sự.',
        'Thấy khải tượng trũng đầy xương khô bỗng gắn gân, bọc thịt và sống lại thành một đạo quân rất lớn khi ông nói tiên tri.'
      ]
    },
    {
      id: 'ch42',
      name: 'Ma-thê',
      testament: 'Tân Ước',
      role: 'Người chị hiếu khách tại Bê-tha-ni',
      ref: 'Lu-ca 10:38–42; Giăng 11',
      clues: [
        'Khi em trai qua đời được bốn ngày, bà chạy ra đón Chúa Giê-xu và xưng nhận đức tin mạnh mẽ: “Chúa là Đấng Christ, Con Đức Chúa Trời”.',
        'Rước Chúa Giê-xu vào nhà mình tại làng Bê-tha-ni và bận rộn lo lắng chuẩn bị nhiều món ăn đãi khách.',
        'Được Chúa dịu dàng nhắc nhở rằng em gái Ma-ri ngồi nghe lời Chúa đã chọn “phần tốt, sẽ không có ai cất lấy được”.'
      ]
    },
    {
      id: 'ch43',
      name: 'Ma-ri Ma-đơ-len',
      testament: 'Tân Ước',
      role: 'Nữ môn đồ trung tín chứng kiến Phục Sinh',
      ref: 'Lu-ca 8:2; Giăng 20:1–18',
      clues: [
        'Từng được Chúa Giê-xu giải cứu khỏi bảy quỷ dữ và từ đó hết lòng đi theo giúp đỡ đoàn môn đồ.',
        'Sáng sớm ngày thứ nhất trong tuần lễ đến mộ Chúa khi trời còn tối và đứng khóc ngoài cửa mộ trống.',
        'Là người đầu tiên gặp Chúa Giê-xu phục sinh, nhận ra Ngài ngay khi Ngài gọi tên mình và chạy đi báo tin cho các sứ đồ.'
      ]
    },
    {
      id: 'ch44',
      name: 'La-xa-rơ',
      testament: 'Tân Ước',
      role: 'Người bạn thân của Chúa tại Bê-tha-ni',
      ref: 'Giăng 11–12',
      clues: [
        'Trong bữa tiệc tại Bê-tha-ni, nhiều người kéo đến không chỉ để gặp Chúa Giê-xu mà còn để tận mắt xem ông ngồi đồng bàn.',
        'Trước mộ phần của ông, Kinh Thánh ghi lại câu ngắn nhất nhưng cảm động nhất: “Đức Chúa Giê-xu khóc”.',
        'Đã nằm trong mộ đá bốn ngày nhưng bước ra sống lại khi nghe tiếng Chúa Giê-xu kêu lớn: “Hãy ra!”.'
      ]
    },
    {
      id: 'ch45',
      name: 'Thô-ma',
      testament: 'Tân Ước',
      role: 'Sứ đồ thẳng thắn tìm kiếm bằng chứng',
      ref: 'Giăng 11:16; 14:5; 20:24–29',
      clues: [
        'Còn được gọi là Đi-đim (nghĩa là sanh đôi), từng can đảm nói với các môn đồ khác: “Chúng ta cũng hãy đi để chết với Ngài”.',
        'Hỏi Chúa câu khiến Chúa phán lời nổi tiếng: “Ta là đường đi, lẽ thật, và sự sống”.',
        'Từng đòi phải thấy dấu đinh nơi tay Chúa mới tin, nhưng khi gặp Chúa phục sinh liền quỳ xuống xưng nhận: “Lạy Chúa tôi và Đức Chúa Trời tôi!”.'
      ]
    },
    {
      id: 'ch46',
      name: 'Ba-na-ba',
      testament: 'Tân Ước',
      role: '“Con trai của sự yên ủi”',
      ref: 'Công-vụ 4:36; 9:27; 13:2',
      clues: [
        'Tên thật là Giô-sép, người Lê-vi quê ở đảo Chíp-rơ; ông bán thửa ruộng mình có đem tiền đặt dưới chân các sứ đồ.',
        'Là người duy nhất dám đứng ra bảo lãnh và giới thiệu Sau-lơ (Phao-lô) mới tin Chúa với các sứ đồ đang e ngại tại Giê-ru-sa-lem.',
        'Được các sứ đồ đặt tên nghĩa là “Con trai của sự yên ủi”, cùng Phao-lô đi hành trình truyền giáo thứ nhất và nâng đỡ Mác.'
      ]
    },
    {
      id: 'ch47',
      name: 'Phi-líp (Người truyền giảng)',
      testament: 'Tân Ước',
      role: 'Chấp sự & nhà truyền giảng đầy Thánh Linh',
      ref: 'Công-vụ 6:5; 8:5–40',
      clues: [
        'Có bốn người con gái chưa chồng đều có ơn nói tiên tri tại thành Sê-sa-rê.',
        'Xuống thành Sa-ma-ri giảng Tin Lành, làm nhiều phép lạ khiến cả thành tràn ngập niềm vui lớn.',
        'Được thiên sứ dẫn ra đường đồng vắng đi Ga-xa, giải nghĩa sách Ê-sai 53 và làm báp-têm ngay cho quan thái giám Ê-thi-ô-bi.'
      ]
    },
    {
      id: 'ch48',
      name: 'Si-la',
      testament: 'Tân Ước',
      role: 'Bạn đồng lao kiên trung của Phao-lô',
      ref: 'Công-vụ 15–16',
      clues: [
        'Là một trong hai người có uy tín được Hội Thánh Giê-ru-sa-lem cử đem bức thư nghị quyết đến An-ti-ốt.',
        'Đồng hành với sứ đồ Phao-lô trong hành trình truyền giáo thứ hai sang tận vùng Ma-xê-đoan (Châu Âu).',
        'Bị đánh đòn và cùm chân trong ngục tối tại Phi-líp nhưng nửa đêm vẫn cùng Phao-lô cầu nguyện, hát ngợi khen Chúa làm rung chuyển cả nhà tù.'
      ]
    },
    {
      id: 'ch49',
      name: 'A-bô-lô',
      testament: 'Tân Ước',
      role: 'Người giảng đạo hùng biện & thông thạo Kinh Thánh',
      ref: 'Công-vụ 18:24–28; 1 Cô-rinh-tô 3:6',
      clues: [
        'Sinh tại thành A-léc-xan-đơ-ri, có tài ăn nói lưu loát và rất thông thạo Kinh Thánh Cựu Ước.',
        'Khiêm nhường lắng nghe vợ chồng A-qui-la và Bê-rít-sin giải thích cặn kẽ hơn về đạo Đức Chúa Trời tại Ê-phê-sô.',
        'Được sứ đồ Phao-lô nhắc đến trong câu nổi tiếng: “Tôi đã trồng, người này đã tưới, nhưng Đức Chúa Trời đã làm cho lớn lên”.'
      ]
    },
    {
      id: 'ch50',
      name: 'An-ne',
      testament: 'Cựu Ước',
      role: 'Người mẹ cầu nguyện bằng cả tấm lòng',
      ref: '1 Sa-mu-ên 1–2',
      clues: [
        'Cầu nguyện thầm trong đền tạm Si-lô, chỉ mấp máy môi không ra tiếng khiến thầy tế lễ Hê-li lúc đầu tưởng bà say rượu.',
        'Khấn hứa rằng nếu Đức Chúa Trời ban cho một con trai, bà sẽ dâng trọn đời con ấy hầu việc Chúa.',
        'Là mẹ của tiên tri Sa-mu-ên và tác giả bài ca ngợi khen tuyệt đẹp về quyền năng công bình của Đức Chúa Trời.'
      ]
    },
    {
      id: 'ch51',
      name: 'Hê-nóc',
      testament: 'Cựu Ước',
      role: 'Người đồng đi với Đức Chúa Trời',
      ref: 'Sáng-thế Ký 5:21–24; Hê-bơ-rơ 11:5',
      clues: [
        'Sanh con trai là Mê-tu-sê-la năm 65 tuổi và là đời thứ bảy kể từ A-đam được sách Giu-đe trích lời tiên tri.',
        'Sách Hê-bơ-rơ 11 làm chứng rằng trước khi được cất đi, ông đã được chứng nhận là ở đẹp lòng Đức Chúa Trời.',
        'Đồng đi với Đức Chúa Trời suốt 300 năm rồi chẳng còn thấy nữa vì Đức Chúa Trời tiếp rước ông đi không nếm sự chết.'
      ]
    },
    {
      id: 'ch52',
      name: 'Mên-chi-xê-đéc',
      testament: 'Cựu Ước',
      role: 'Vua Sa-lem & Thầy tế lễ của Đấng Chí Cao',
      ref: 'Sáng-thế Ký 14:18–20; Thi-thiên 110:4; Hê-bơ-rơ 7',
      clues: [
        'Sách Hê-bơ-rơ nhắc rằng ông không có cha, không có mẹ, không gia phả, trở thành hình bóng chức tế lễ đời đời của Đấng Christ.',
        'Đem bánh và rượu ra đón tiếp Áp-ram sau chiến thắng đánh bại Kê-đô-la-ô-me và chúc phước cho tổ phụ.',
        'Là vua thành Sa-lem (nghĩa là Vua Bình An) kiêm thầy tế lễ của Đức Chúa Trời Chí Cao, người nhận một phần mười từ Áp-ra-ham.'
      ]
    },
    {
      id: 'ch53',
      name: 'Bết-sa-lê-ên',
      testament: 'Cựu Ước',
      role: 'Nghệ nhân trưởng xây dựng Đền tạm',
      ref: 'Xuất Ê-díp-tô Ký 31:1–6; 35:30',
      clues: [
        'Thuộc chi phái Giu-đa, con của U-ri, cháu của Hu-rơ; được Kinh Thánh ghi nhận là người đầu tiên được “đầy dẫy Thần Đức Chúa Trời” về tài khéo.',
        'Cùng với Ô-hô-li-áp được Môi-se giao trọng trách chế tác đồ vàng, bạc, đồng, chạm ngọc và dệt màn thêu.',
        'Là tổng công trình sư thực hiện Hòm Giao Ước, chân đèn vàng và toàn bộ Đền tạm trong đồng vắng.'
      ]
    },
    {
      id: 'ch54',
      name: 'Mi-ri-am',
      testament: 'Cựu Ước',
      role: 'Nữ tiên tri & chị gái của Môi-se',
      ref: 'Xuất Ê-díp-tô Ký 2; 15:20; Dân-số Ký 12',
      clues: [
        'Từng bị bệnh phung trắng như tuyết suốt bảy ngày ngoài trại quân vì nói nghịch anh em mình, rồi được chữa lành nhờ lời cầu thay.',
        'Đứng trông chừng chiếc rương sậy trôi trên sông Nin và nhanh trí gọi chính mẹ ruột đến làm vú nuôi cho em trai mình.',
        'Cầm trống cơm dẫn đầu các phụ nữ Y-sơ-ra-ên múa hát ngợi khen Đức Giê-hô-va ngay sau khi vượt qua Biển Đỏ.'
      ]
    },
    {
      id: 'ch55',
      name: 'Ra-háp',
      testament: 'Cựu Ước',
      role: 'Người nữ ngoại bang đầy đức tin tại Giê-ri-cô',
      ref: 'Giô-suê 2; 6:22–25; Hê-bơ-rơ 11:31',
      clues: [
        'Lấy những bó gai phơi trên mái nhà để che giấu hai người khách bí mật khỏi lính tuần tra của vua thành mình.',
        'Được cả sách Hê-bơ-rơ 11 lẫn sách Gia-cơ 2 khen ngợi là tấm gương đức tin đi đôi với việc làm, và có tên trong gia phả Chúa Giê-xu.',
        'Buộc sợi dây màu điều ngoài cửa sổ nhà trên tường thành Giê-ri-cô để cả gia đình được cứu sống khi thành sụp đổ.'
      ]
    },
    {
      id: 'ch56',
      name: 'A-bi-ga-in',
      testament: 'Cựu Ước',
      role: 'Người phụ nữ khôn ngoan ngăn cơn thịnh nộ',
      ref: '1 Sa-mu-ên 25',
      clues: [
        'Vội vàng chuẩn bị 200 ổ bánh, hai bầu rượu, năm con chiên và trăm chùm nho khô chở trên lừa đi chặn đường 400 quân sĩ đang nổi giận.',
        'Chồng cũ của bà là Na-banh (nghĩa là kẻ ngu dại) rất giàu có ở Cạt-mên nhưng keo kiệt và xúc phạm sứ giả của Đa-vít.',
        'Nhờ lời nói khôn khéo, khiêm nhường mà ngăn được Đa-vít khỏi tội đổ máu vô cớ, sau khi góa bụa đã trở thành vợ của Đa-vít.'
      ]
    },
    {
      id: 'ch57',
      name: 'Mê-phi-bô-sết',
      testament: 'Cựu Ước',
      role: 'Cháu nội vua Sau-lơ nhận ân điển lạ lùng',
      ref: '2 Sa-mu-ên 4:4; 9:1–13',
      clues: [
        'Năm lên năm tuổi, khi vú nuôi nghe tin dữ vội ẵm chạy trốn thì lỡ làm rơi khiến ông bị què cả hai chân suốt đời.',
        'Sống ẩn dật trong cảnh nghèo khó tại nhà Ma-khi ở Lô-đê-ba cho đến khi được vua sai người tìm về kinh đô.',
        'Là con trai của Giô-na-than, được vua Đa-vít trả lại toàn bộ ruộng đất và cho ngồi ăn đồng bàn với vua trọn đời.'
      ]
    },
    {
      id: 'ch58',
      name: 'Na-than',
      testament: 'Cựu Ước',
      role: 'Tiên tri thẳng thắn trước ngai vua',
      ref: '2 Sa-mu-ên 7; 12:1–14; 1 Các Vua 1',
      clues: [
        'Là người truyền đạt Giao ước Đa-vít về ngôi nước còn đến đời đời và sau này giúp Sa-lô-môn lên ngôi đúng ý vua cha.',
        'Kể câu chuyện ngụ ngôn về một phú hộ có đầy bầy chiên bò nhưng lại cướp con chiên con duy nhất của người hàng xóm nghèo.',
        'Can đảm chỉ thẳng vào mặt vua Đa-vít sau tội lỗi với Bát-sê-ba và tuyên bố: “Vua chính là người đó!”.'
      ]
    },
    {
      id: 'ch59',
      name: 'Na-a-man',
      testament: 'Cựu Ước',
      role: 'Quan tổng binh xứ Sy-ri được chữa lành',
      ref: '2 Các Vua 5:1–19',
      clues: [
        'Ban đầu nổi giận bỏ về vì chê dòng sông xứ Y-sơ-ra-ên không sạch bằng sông A-ba-na và Phác-ba ở quê hương Đa-mách của mình.',
        'Biết đến Đức Chúa Trời nhờ lời mách bảo chân thành của một bé gái người Y-sơ-ra-ên bị bắt làm tôi tớ cho vợ ông.',
        'Vâng lời tiên tri Ê-li-sê xuống nhúng mình bảy lần dưới sông Giô-đanh và da thịt mắc bệnh phung liền sạch mịn như trẻ thơ.'
      ]
    },
    {
      id: 'ch60',
      name: 'Ê-xê-chia',
      testament: 'Cựu Ước',
      role: 'Vị vua Giu-đa cầu nguyện xoay chuyển thời thế',
      ref: '2 Các Vua 18–20; Ê-sai 36–39',
      clues: [
        'Đập bể con rắn đồng Nê-hu-sơ-tan có từ thời Môi-se vì dân sự đã sa vào tội đốt hương thờ lạy nó.',
        'Trải bức thư hăm dọa của vua A-si-ri San-chê-ríp ra trước mặt Đức Giê-hô-va trong Đền thờ và thấy thiên sứ đánh hạ 185.000 quân thù.',
        'Khi lâm bệnh gần chết, ông quay mặt vào vách khóc lóc cầu nguyện nên được Chúa thêm cho 15 năm tuổi thọ cùng dấu lạ bóng mặt trời lùi 10 độ.'
      ]
    },
    {
      id: 'ch61',
      name: 'Giô-si-a',
      testament: 'Cựu Ước',
      role: 'Vị vua thiếu niên cải cách vĩ đại',
      ref: '2 Các Vua 22–23; 2 Sử-ký 34',
      clues: [
        'Lên ngôi vua Giu-đa khi mới 8 tuổi và đến năm 16 tuổi đã hết lòng tìm kiếm Đức Chúa Trời của tổ phụ Đa-vít.',
        'Trong lúc sửa sang Đền thờ, thầy tế lễ Hinh-kia tìm lại được quyển sách Luật pháp thất lạc đem đọc trước mặt ông khiến ông xé áo ăn năn.',
        'Thực hiện cuộc cải cách xóa bỏ thần tượng triệt để nhất và tổ chức Lễ Vượt Qua long trọng chưa từng có từ thời các quan xét.'
      ]
    },
    {
      id: 'ch62',
      name: 'Ba-ru-ch',
      testament: 'Cựu Ước',
      role: 'Thư ký trung tín của tiên tri Giê-rê-mi',
      ref: 'Giê-rê-mi 36; 45',
      clues: [
        'Được Đức Giê-hô-va phán lời an ủi riêng khi ông mệt mỏi than thở: “Ngươi há tìm sự lớn cho mình sao? Chớ tìm làm chi!”.',
        'Đọc lớn cuộn sách lời tiên tri tại hành lang Đền thờ trước mặt dân chúng rồi bị vua Giê-hô-gia-kim dùng dao cắt đốt từng cột chữ.',
        'Là người thư ký trung thành chép lại lời tiên tri từ miệng Giê-rê-mi — kể cả chép lại cuộn sách thứ hai sau khi cuộn đầu bị thiêu hủy.'
      ]
    },
    {
      id: 'ch63',
      name: 'Ô-sê',
      testament: 'Cựu Ước',
      role: 'Tiên tri của tình yêu trung tín không bỏ cuộc',
      ref: 'Sách Ô-sê 1–3; 6:6',
      clues: [
        'Đặt tên các con mình là Gít-rê-ên, Lô-ru-ha-ma và Lô-am-mi như những dấu hiệu tiên tri cho vương quốc Bắc Y-sơ-ra-ên.',
        'Ghi lại lời Chúa phán mà Chúa Giê-xu sau này nhắc lại hai lần: “Ta muốn sự nhân từ, chớ không muốn của lễ”.',
        'Vâng lệnh Chúa cưới Gô-me và thậm chí bỏ 15 miếng bạc cùng lúa mạch để chuộc vợ mình trở về, làm hình ảnh tình yêu Đức Chúa Trời.'
      ]
    },
    {
      id: 'ch64',
      name: 'A-mốt',
      testament: 'Cựu Ước',
      role: 'Người chăn chiên rao giảng công lý',
      ref: 'Sách A-mốt 1:1; 5:24; 7:14',
      clues: [
        'Thẳng thắn đáp lại thầy tế lễ A-ma-xia: “Ta chẳng phải là tiên tri, cũng chẳng phải con tiên tri; ta vốn là kẻ chăn chiên và kẻ hái trái sung”.',
        'Xuất thân từ làng Thê-cô-a xứ Giu-đa nhưng được sai lên Bắc Y-sơ-ra-ên cảnh báo cơn đói khát không phải đói bánh mà là đói nghe lời Chúa.',
        'Tác giả câu Kinh Thánh bất hủ về công bình: “Hãy làm cho sự chánh trực chảy ra như nước, và sự công bình như sông lớn chẳng hề cạn!”.'
      ]
    },
    {
      id: 'ch65',
      name: 'Mi-chê',
      testament: 'Cựu Ước',
      role: 'Tiên tri báo trước nơi giáng sinh của Đấng Christ',
      ref: 'Mi-chê 5:2; 6:8',
      clues: [
        'Quê ở Mô-rê-sết, sống đồng thời với đại tiên tri Ê-sai dưới triều các vua Giô-tham, A-cha và Ê-xê-chia.',
        'Tóm gọn điều Chúa đòi hỏi nơi con người chỉ trong ba ý: “làm sự công bình, ưa sự nhân từ, và bước đi cách khiêm nhường với Đức Chúa Trời”.',
        'Nói tiên tri chính xác trước 700 năm rằng Đấng Cai Trị Y-sơ-ra-ên sẽ ra từ thành nhỏ Bết-lê-hem Ép-ra-ta.'
      ]
    },
    {
      id: 'ch66',
      name: 'Ma-la-chi',
      testament: 'Cựu Ước',
      role: 'Vị tiên tri cuối cùng của Cựu Ước',
      ref: 'Ma-la-chi 3:10; 4:2–6',
      clues: [
        'Ghi lại cuộc đối thoại thẳng thắn với dân sự về việc dâng sinh tế què quặt và lời hứa “Mặt trời công bình sẽ mọc lên, trong cánh có sự chữa lành”.',
        'Khép lại phần Cựu Ước bằng lời tiên tri Chúa sẽ sai tiên tri Ê-li đến để làm lòng cha trở lại cùng con cái.',
        'Tác giả sách cuối cùng của Cựu Ước với lời thách thức nổi tiếng: “Hãy đem hết thảy phần mười vào kho… và lấy điều nầy mà thử Ta”.'
      ]
    },
    {
      id: 'ch67',
      name: 'Sa-ra',
      testament: 'Cựu Ước',
      role: 'Mẹ của các dân tộc',
      ref: 'Sáng-thế Ký 17–21; Hê-bơ-rơ 11:11',
      clues: [
        'Tên cũ là Sa-rai; được sứ đồ Phi-e-rơ nêu gương về vẻ đẹp dịu dàng, yên lặng bên trong của người phụ nữ kính sợ Chúa.',
        'Từng đứng sau cửa trại cười thầm khi nghe ba vị khách lạ báo tin mình sẽ sanh con trai ở tuổi 90.',
        'Là vợ của tổ phụ Áp-ra-ham và mẹ ruột của Y-sác, người phụ nữ duy nhất trong Kinh Thánh được ghi rõ tuổi thọ lúc qua đời (127 tuổi).'
      ]
    },
    {
      id: 'ch68',
      name: 'Bô-ô',
      testament: 'Cựu Ước',
      role: 'Người chuộc sản nghiệp nhân hậu tại Bết-lê-hem',
      ref: 'Sách Ru-tơ 2–4',
      clues: [
        'Ra lệnh cho các đầy tớ gặt lúa cố ý rút bỏ thêm những gié lúa trên đồng để một cô gái ngoại bang mót được nhiều mà không bị xấu hổ.',
        'Ngồi tại cổng thành Bết-lê-hem cùng mười trưởng lão làm thủ tục trao chiếc giày để chuộc sản nghiệp cách công minh.',
        'Là người họ hàng giàu lòng nhân từ đã cưới nàng Ru-tơ và trở thành ông cố của vua Đa-vít.'
      ]
    },
    {
      id: 'ch69',
      name: 'Sau-lơ (Vua)',
      testament: 'Cựu Ước',
      role: 'Vị vua đầu tiên của Y-sơ-ra-ên',
      ref: '1 Sa-mu-ên 9–15; 31',
      clues: [
        'Thuộc chi phái Bên-gia-min, có vóc dáng cao lớn hơn mọi người từ vai trở lên; lúc đầu đi tìm đàn lừa cái thất lạc của cha rồi gặp tiên tri.',
        'Nghe lời quở trách nghiêm khắc từ Sa-mu-ên: “Sự vâng lời tốt hơn của tế lễ, sự nghe theo tốt hơn mỡ chiên đực”.',
        'Là vị vua đầu tiên của Y-sơ-ra-ên nhưng sau đánh mất sự vâng phục, ghen ghét truy đuổi Đa-vít và tử trận trên núi Ghinh-bô-a.'
      ]
    },
    {
      id: 'ch70',
      name: 'Anh-rê',
      testament: 'Tân Ước',
      role: 'Sứ đồ đầu tiên đưa người khác đến với Chúa',
      ref: 'Giăng 1:40–42; 6:8–9; 12:22',
      clues: [
        'Vốn là môn đồ của Giăng Báp-tít trước khi đi theo Chúa Giê-xu, và sau này là người dẫn mấy người Hy Lạp đến gặp Chúa.',
        'Trong phép lạ hóa bánh cho năm ngàn người, chính ông là người tìm ra cậu bé có năm cái bánh mạch nha và hai con cá.',
        'Là em ruột của Si-môn Phi-e-rơ và người đầu tiên chạy đi tìm anh mình báo tin: “Chúng tôi đã gặp Đấng Mê-si!”.'
      ]
    },
    {
      id: 'ch71',
      name: 'Mác (Giăng Mác)',
      testament: 'Tân Ước',
      role: 'Tác giả sách Tin Lành ngắn gọn & năng động nhất',
      ref: 'Công-vụ 12:12; 15:37–39; 2 Ti-mô-thê 4:11',
      clues: [
        'Nhà mẹ ông là bà Ma-ri tại Giê-ru-sa-lem là nơi Hội Thánh nhóm cầu nguyện cho Phi-e-rơ được thiên sứ giải cứu khỏi tù.',
        'Từng bỏ dở hành trình truyền giáo thứ nhất tại Băm-phi-li khiến Phao-lô không hài lòng, nhưng được anh họ Ba-na-ba nâng đỡ phục hồi.',
        'Về sau được Phao-lô khen “rất có ích cho chức vụ ta”, được Phi-e-rơ gọi là con, và là tác giả sách Phúc Âm thứ hai.'
      ]
    },
    {
      id: 'ch72',
      name: 'Gia-cơ (Em Chúa)',
      testament: 'Tân Ước',
      role: 'Trụ cột Hội Thánh Giê-ru-sa-lem & tác giả thư Gia-cơ',
      ref: 'Công-vụ 15:13; Ga-la-ti 1:19; 2:9; Gia-cơ 2:17',
      clues: [
        'Ban đầu không tin khi Chúa Giê-xu còn thi hành chức vụ, nhưng biến đổi hoàn toàn sau khi Đấng Phục Sinh hiện ra riêng cho ông (1 Cô-rinh-tô 15:7).',
        'Chủ tọa Công đồng Giê-ru-sa-lem đầu tiên trong Công-vụ 15 để mở rộng vòng tay đón nhận tín đồ dân ngoại.',
        'Tự xưng khiêm nhường là “tôi tớ của Đức Chúa Trời và của Đức Chúa Giê-xu Christ” và viết câu nổi tiếng: “Đức tin không có việc làm là đức tin chết”.'
      ]
    },
    {
      id: 'ch73',
      name: 'Cọt-nây',
      testament: 'Tân Ước',
      role: 'Đội trưởng La Mã đầu tiên tiếp nhận Tin Lành',
      ref: 'Công-vụ 10:1–48',
      clues: [
        'Thuộc cơ binh Y-ta-li đóng tại thành Sê-sa-rê; lời cầu nguyện và việc bố thí của ông thấu lên trước mặt Đức Chúa Trời.',
        'Khoảng ba giờ chiều thấy thiên sứ hiện ra bảo sai người sang Giốp-bê mời một vị khách đang ở nhà thợ thuộc da Si-môn.',
        'Là người ngoại bang đầu tiên cùng cả gia đình được đầy dẫy Đức Thánh Linh và nhận báp-têm qua sứ điệp của sứ đồ Phi-e-rơ.'
      ]
    },
    {
      id: 'ch74',
      name: 'Ly-đi',
      testament: 'Tân Ước',
      role: 'Nữ tín đồ đầu tiên tại Châu Âu',
      ref: 'Công-vụ 16:14–15, 40',
      clues: [
        'Quê ở thành Thi-a-ti-rơ, chuyên buôn bán hàng vải điều tía quý giá và hay ra bờ sông cầu nguyện vào ngày Sa-bát.',
        'Chúa mở lòng bà để chăm chú lắng nghe lời giảng của Phao-lô rồi cả nhà bà lập tức chịu phép báp-têm.',
        'Là người tin Chúa đầu tiên được ghi nhận tại thành Phi-líp (Châu Âu) và mở rộng nhà mình đón tiếp đoàn truyền giáo.'
      ]
    },
    {
      id: 'ch75',
      name: 'A-qui-la',
      testament: 'Tân Ước',
      role: 'Người thợ may trại & giáo sư Kinh Thánh tận tụy',
      ref: 'Công-vụ 18:2–3, 26; Rô-ma 16:3–4',
      clues: [
        'Người Do Thái sanh tại xứ Bông, phải rời thành Rô-ma sang Cô-rinh-tô sau sắc lệnh của hoàng đế Cơ-lốt.',
        'Cùng vợ liều sự sống mình để cứu sứ đồ Phao-lô và mở Hội Thánh nhóm lại ngay trong chính ngôi nhà của hai vợ chồng.',
        'Cùng nghề may trại với Phao-lô và cùng vợ là Bê-rít-sin hướng dẫn thêm cho nhà giảng đạo A-bô-lô tại Ê-phê-sô.'
      ]
    },
    {
      id: 'ch76',
      name: 'Ô-nê-sim',
      testament: 'Tân Ước',
      role: 'Người nô lệ trốn chạy trở thành anh em yêu dấu',
      ref: 'Sách Phi-lê-môn 1:10–18; Cô-lô-se 4:9',
      clues: [
        'Tên của ông trong tiếng Hy Lạp có nghĩa là “có ích”; trước kia ông từng vô ích nhưng sau khi tin Chúa lại trở nên rất hữu ích.',
        'Trốn khỏi nhà chủ tại Cô-lô-se đến tận Rô-ma, tình cờ gặp sứ đồ Phao-lô đang bị giam và tin nhận Đấng Christ.',
        'Là nhân vật trung tâm trong bức thư ngắn gửi ông Phi-lê-môn, được Phao-lô xin tiếp nhận lại không còn như nô lệ mà như anh em yêu dấu.'
      ]
    },
    {
      id: 'ch77',
      name: 'Ti-tơ',
      testament: 'Tân Ước',
      role: 'Người đồng lao bản lĩnh tại đảo Cơ-rết',
      ref: '2 Cô-rinh-tô 7:6; Ga-la-ti 2:3; Ti-tơ 1:5',
      clues: [
        'Là người Hy Lạp đi cùng Phao-lô lên Giê-ru-sa-lem nhưng không bị ép chịu phép cắt bì, khẳng định tự do trong ân điển.',
        'Đem tin vui về sự ăn năn của Hội Thánh Cô-rinh-tô đến an ủi tấm lòng đang lo âu của sứ đồ Phao-lô.',
        'Được Phao-lô để lại trên đảo Cơ-rết để sắp đặt công việc Hội Thánh, lập các trưởng lão và nhận một lá thư mục vụ mang tên mình.'
      ]
    },
    {
      id: 'ch78',
      name: 'Ga-ma-li-ên',
      testament: 'Tân Ước',
      role: 'Giáo sư luật pháp uyên bác được cả dân tôn trọng',
      ref: 'Công-vụ 5:34–39; 22:3',
      clues: [
        'Nhắc lại câu chuyện thất bại của Thêu-đa và Giu-đa người Ga-li-lê trước Tòa Công luận để khuyên đừng hành động nóng vội.',
        'Phát biểu câu khôn ngoan nổi tiếng: “Nếu mưu ấy bởi loài người sẽ tự hủy đi; còn nếu bởi Đức Chúa Trời, các ngươi không phá nổi đâu”.',
        'Là bậc thầy Pha-ri-si danh tiếng tại Giê-ru-sa-lem, người đã trực tiếp dạy luật pháp cho Sau-lơ thành Tạt-sơ (sứ đồ Phao-lô).'
      ]
    },
    {
      id: 'ch79',
      name: 'Si-mê-ôn (Cụ già)',
      testament: 'Tân Ước',
      role: 'Người công bình mong đợi sự an ủi của Y-sơ-ra-ên',
      ref: 'Lu-ca 2:25–35',
      clues: [
        'Tiên tri với bà Ma-ri rằng một lưỡi gươm sẽ đâm thấu qua lòng bà để tư tưởng trong lòng nhiều người được bày tỏ.',
        'Được Đức Thánh Linh tỏ trước rằng ông sẽ không chết trước khi tận mắt nhìn thấy Đấng Christ của Chúa.',
        'Bước vào Đền thờ đúng lúc Hài Nhi Giê-xu được dâng lên, ẵm Ngài trên tay và cầu nguyện: “Lạy Chúa, bây giờ xin cho tôi tớ Chúa được qua đời bình an”.'
      ]
    },
    {
      id: 'ch80',
      name: 'Ba-ti-mê',
      testament: 'Tân Ước',
      role: 'Người mù đầy đức tin bên đường thành Giê-ri-cô',
      ref: 'Mác 10:46–52',
      clues: [
        'Con trai của Ti-mê; dù đám đông quở trách bảo im đi, ông vẫn càng kêu lớn tiếng hơn: “Hỡi con vua Đa-vít, xin thương xót tôi cùng!”.',
        'Vừa nghe tin Chúa Giê-xu gọi mình, ông liền liệng áo choàng lại, nhảy đứng dậy chạy đến trước mặt Ngài.',
        'Ngồi ăn xin bên vệ đường ra khỏi thành Giê-ri-cô, được Chúa hỏi muốn điều gì liền đáp “Xin cho tôi được sáng mắt” và được chữa lành ngay lập tức.'
      ]
    }
  ];

  LGK.bibleCharacters = {
    LIST: BIBLE_CHARACTERS
  };
})(window);
